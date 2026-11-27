// G-08: Count, played by drag and tap from Ready to Next on three cards: one keeps and banks,
// one switches and doubles, one agrees with the crowd (keep or switch is skipped); and once more
// on the first card keeping a far number and losing a double. The result handed to the app is recomputed here in Node from its `play` record with the rules
// themselves (loaded through Vite, never through the screen), so the screen cannot have made up
// a score. The truth is the signed game's target, computed here too.
import { deepStrictEqual } from 'node:assert';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer } from 'vite';
import { expect, launch } from './cdp.mjs';

const cache = mkdtempSync(join(tmpdir(), 'fieldcard-count-'));
const vite = await createServer({ server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', logLevel: 'silent', cacheDir: cache, optimizeDeps: { noDiscovery: true, include: [] } });
const load = (f) => vite.ssrLoadModule(f);
const { generateCount } = await load('/src/lib/events/count.ts');
const { countParams } = await load('/src/lib/config.ts');
const { fieldsFor } = await load('/src/lib/rules/fields.ts');
const { values } = await load('/src/lib/rules/field.ts');
const { countScore } = await load('/src/lib/rules/for-events.ts');
const { dared, rightFor, stepResult } = await load('/src/lib/rules/for-day.ts');
const { countPeak, meetHunch, numberDistance } = await load('/src/lib/rules/read.ts');

const MAX = countParams().guessMax;
// where a number's bulb is on the arc rail, in the 390 by 720 drawing (ArcRail.svelte)
const bulb = (k) => {
  const a = ((-46 + (92 * k) / MAX) * Math.PI) / 180;
  return [195 + 236 * Math.sin(a), 700 - 236 * Math.cos(a)];
};
const data = (b, key) => b.eval(`document.querySelector('[data-count]')?.dataset.${key} ?? null`);
const state = (b, s, ms = 8000) => b.waitFor(`document.querySelector('[data-count]')?.dataset.state === ${JSON.stringify(s)}`, ms, 'Count to be at ' + s);

/** Drags the lamp along the rail, bulb by bulb, from where it is to a number. */
async function slide(b, to) {
  const from = Number(await data(b, 'value'));
  const pts = [];
  for (let k = from; k !== to + Math.sign(to - from); k += Math.sign(to - from)) pts.push(await b.stagePoint(...bulb(k)));
  await b.drag(pts, 8);
}

async function play(b, card, blind, meet, choice, sure) {
  const game = generateCount(card);
  const truth = game.target;
  const answers = values(fieldsFor(card).count.answers);
  const crowd = countPeak(answers);
  // the branch this play is here for: fails if the day's field ever moves from under it
  expect((crowd === blind) === sure.agreed, `card ${card}: saying ${blind} against the crowd's ${crowd} to ${sure.agreed ? 'agree' : 'differ'}`);
  expect(truth === fieldsFor(card).count.truth, `card ${card}: the field's truth to be the game's target`);

  await b.goto(`${process.env.BASE}/?card=${card}&at=count`);
  await state(b, 'ready');
  expect((await b.text()).includes('They cross once.'), 'the play screen to say what to do');
  expect(Number(await data(b, 'max')) === MAX, 'the rail to run to guessMax');
  expect(Number(await data(b, 'figures')) === game.figures.length, 'the screen to run the signed game');

  await b.press('ready');
  await state(b, 'watch');
  await b.waitFor('document.querySelectorAll("[data-figure=lit]").length > 0', 5000, 'a lit figure on the boards');
  await b.press('lock');
  expect((await data(b, 'state')) === 'watch', 'Lock in to wait until the troupe has crossed');
  await slide(b, blind);
  expect(Number(await data(b, 'value')) === blind, `the lamp to be dragged to ${blind}, got ${await data(b, 'value')}`);
  const flap = () => b.eval('[...document.querySelectorAll(".flap-turn text:last-child")].map((t) => t.textContent).join("").trim()');
  expect((await flap()) === String(blind), `the flap number to show ${blind}, got ${await flap()}`);
  expect((await b.text()).includes(`Lock in ${blind}`), 'the button to name the number');
  await state(b, 'answer');
  // a tap on the rail beside the lamp is one step that way; so is an arrow key
  if (blind + 6 <= MAX && blind >= 6) {
    await b.tapStage(...bulb(blind + 6));
    expect(Number(await data(b, 'value')) === blind + 1, 'a tap to the right to be one more');
    await b.tapStage(...bulb(blind - 6));
    expect(Number(await data(b, 'value')) === blind, 'a tap to the left to be one fewer');
    const key = (k) => b.eval(`(() => { const r = document.querySelector('[data-rail]'); r.focus(); r.dispatchEvent(new KeyboardEvent('keydown', { key: ${JSON.stringify(k)}, bubbles: true })); return true; })()`);
    await key('ArrowLeft');
    expect(Number(await data(b, 'value')) === blind - 1 && (await flap()) === String(blind - 1), 'the left arrow to be one fewer');
    await key('ArrowRight');
    expect(Number(await data(b, 'value')) === blind, 'the right arrow to be one more');
  }
  await b.press('lock');

  const agreed = crowd === blind;
  if (!agreed) {
    await state(b, 'meet');
    const t = await b.text();
    expect(t.includes(`The crowd says ${crowd}.`) && t.includes(`You said ${blind}.`), 'keep or switch to name both numbers');
    expect(t.includes(`Keep ${blind}`) && t.includes(`Switch to ${crowd}`), 'the two buttons');
    await b.press(meet === 'keep' ? 'a' : 'b');
  }
  const final = agreed || meet === 'keep' ? blind : crowd;
  await state(b, 'dare');
  const lever = await b.text();
  expect(lever.includes(`Sure about ${final}?`), 'the lever to ask about your final number');
  expect(lever.includes('Right is closer than half the crowd.'), 'the lever to say what right means');
  if (choice === 'bank') await b.press('bank');
  else {
    const from = await b.stagePoint(195, 474);
    const to = await b.stagePoint(287, 566);
    await b.drag([from, [(from[0] + to[0]) / 2, from[1] + 20], to]);
  }

  await state(b, 'reveal');
  const stored = JSON.parse(await data(b, 'result'));
  // recomputed from the play record, with the rules and nothing of the screen's
  const p = stored.play;
  deepStrictEqual(p, { blind, crowd, final, kept: agreed || meet === 'keep', choice, truth });
  const base = countScore(p.final, truth, answers);
  const right = rightFor('count', { exact: p.final === truth, base });
  expect(right === sure.right, `card ${card}: a base of ${base} to be ${sure.right ? 'right' : 'wrong'}`);
  const points = dared(base, right, p.choice) + 0;
  const hunch = meetHunch(p.blind, p.crowd, p.kept ? 'keep' : 'switch', truth, numberDistance);
  const want = stepResult('count', points, { extraHunch: hunch, dares: { taken: p.choice === 'double' ? 1 : 0, offered: 1, cameOff: p.choice === 'double' && right ? 1 : 0 }, play: p });
  deepStrictEqual(stored, JSON.parse(JSON.stringify(want)));
  expect(Number(await data(b, 'points')) === points && Number(await data(b, 'hunch')) === hunch, 'the reveal to show the stored points and Hunch');

  const t = await b.text();
  expect(t.includes(`It was ${truth}.`), 'the reveal to say the truth');
  expect(t.includes('SIMULATED CROWD'), 'the reveal to say SIMULATED CROWD');
  expect(t.includes(`${right ? 'RIGHT' : 'WRONG'} · ${choice === 'bank' ? 'BANKED' : 'DOUBLED'}`), 'the score to have its caption');
  // what the big number reads: banked and right the base, banked and wrong 0, doubled and right
  // twice it, doubled and wrong minus it, in the loss colour
  const shown = choice === 'bank' ? (right ? `${base}` : '0') : right ? `+${2 * base}` : base === 0 ? '0' : `−${base}`;
  expect((await b.eval('document.querySelector("[data-score]").dataset.score')) === shown, `the big number to read ${shown}`);
  expect((await data(b, 'lost')) === String(points < 0), 'the loss colour on a loss and only then');
  expect((await b.eval('getComputedStyle(document.querySelector("[data-score]")).fill')) === (await b.eval(`(() => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'text'); e.style.fill = 'var(--${points < 0 ? 'lose' : 'you'})'; document.querySelector('svg.stage').append(e); const f = getComputedStyle(e).fill; e.remove(); return f; })()`)), 'the big number to be in the right paint');
  expect(t.includes('HUNCH') === (hunch !== 0), 'Hunch to be said when it is not 0, and only then');
  if (hunch !== 0) expect(t.includes(`HUNCH ${hunch > 0 ? '+' : '−'}${Math.abs(hunch)}`), 'the Hunch to be shown with its number');
  await b.press('next');
  await b.waitFor('document.querySelector("[data-screen]").dataset.screen === "repeat"', 4000, 'Next to reach Repeat');
  return `${card}: said ${blind}, crowd ${crowd}, ${agreed ? 'agreed' : meet}, ${choice}, truth ${truth}, hands ${stored.hands}, hunch ${stored.hunch}`;
}

const b = await launch();
try {
  const lines = [];
  // card 43: truth 14, crowd 12. Card 44: truth 10, crowd 9. Card 45: truth 12, crowd 11.
  lines.push(await play(b, 43, 14, 'keep', 'bank', { agreed: false, right: true }));
  lines.push(await play(b, 44, 13, 'switch', 'double', { agreed: false, right: true }));
  lines.push(await play(b, 45, 11, 'keep', 'double', { agreed: true, right: true }));
  lines.push(await play(b, 43, 9, 'keep', 'double', { agreed: false, right: false }));
  expect(b.errors.length === 0, 'no page errors, got: ' + b.errors.join('; '));
  console.log('count: four plays on three cards from Ready to Next, results equal the rules (' + lines.join(' | ') + ')');
} finally {
  await b.close();
  await vite.close();
  rmSync(cache, { recursive: true, force: true });
}
