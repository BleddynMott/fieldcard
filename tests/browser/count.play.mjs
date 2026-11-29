// G-08: Count, played by drag and tap from Ready to Next on three cards: one keeps, one switches,
// one agrees with the crowd (since G-19 ruling 170 it still meets the crowd: "The crowd says 11
// too.", and Switch offers the next most said); and once more on the first card keeping
// a far number. Count offers no lever (G-18 ruling 163: the one lever is on Sort), so the answer
// goes straight to the reveal and Count pays its 0-to-100 score as it is: the far number pays
// what it scored, where a bank paid 0. The result handed to the app is recomputed here in Node from its `play` record with the rules
// themselves (loaded through Vite, never through the screen), so the screen cannot have made up
// a score. The truth is the signed game's target, computed here too.
import { deepStrictEqual } from 'node:assert';
import { expect, launch } from './cdp.mjs';
import { focusIsWhite, heard, noLever, openingSays, paidSays, railOf, readyInPlace, rulesServer } from './same.mjs';

const vite = await rulesServer('count');
const load = (f) => vite.ssrLoadModule(f);
const { generateCount } = await load('/src/lib/events/count.ts');
const { countParams } = await load('/src/lib/config.ts');
const { fieldsFor } = await load('/src/lib/rules/fields.ts');
const { values } = await load('/src/lib/rules/field.ts');
const { countScore } = await load('/src/lib/rules/for-events.ts');
const { doubles, PLAIN_CAPTION, stepResult } = await load('/src/lib/rules/for-day.ts');
expect(!doubles('count'), 'Count to offer no lever by the rules (G-20 ruling 178: it is on Pair)');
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

async function play(b, card, blind, meet, sure) {
  const game = generateCount(card);
  const truth = game.target;
  const answers = values(fieldsFor(card).count.answers);
  const crowd = countPeak(answers);
  // 'crowd': say what the crowd says, whatever today's field makes that (it moved with G-20 B and C)
  if (blind === 'crowd') blind = crowd;
  // what Switch offers, worked out here from the answers: the crowd's, or the next most said
  const offer = crowd !== blind ? crowd : countPeak(answers.filter((a) => a !== blind));
  // the branch this play is here for: fails if the day's field ever moves from under it
  expect((crowd === blind) === sure.agreed, `card ${card}: saying ${blind} against the crowd's ${crowd} to ${sure.agreed ? 'agree' : 'differ'}`);
  expect(truth === fieldsFor(card).count.truth, `card ${card}: the field's truth to be the game's target`);

  await b.goto(`${process.env.BASE}/?card=${card}&at=count`);
  await state(b, 'ready');
  await readyInPlace(b, 'Count', 'Count the lit ones. They cross once.');
  await openingSays(b, 'Count', 'COUNT', 2); // G-18 FL1
  expect(Number(await data(b, 'max')) === MAX, 'the rail to run to guessMax');
  expect(Number(await data(b, 'figures')) === game.figures.length, 'the screen to run the signed game');

  await b.press('ready');
  await state(b, 'watch');
  await b.waitFor('document.querySelectorAll("[data-figure=lit]").length > 0', 5000, 'a lit figure on the boards');
  await b.press('lock');
  expect((await data(b, 'state')) === 'watch', 'Lock in to wait until the troupe has crossed');
  await heard(b, 'Count', ['tick'], () => slide(b, blind)); // the flap ticks as the lamp slides (G-19 part D)
  expect(Number(await data(b, 'value')) === blind, `the lamp to be dragged to ${blind}, got ${await data(b, 'value')}`);
  const flap = () => b.eval('[...document.querySelectorAll(".flap-turn text:last-child")].map((t) => t.textContent).join("").trim()');
  expect((await flap()) === String(blind), `the flap number to show ${blind}, got ${await flap()}`);
  expect((await b.text()).includes(`Lock in ${blind}`), 'the button to name the number');
  await state(b, 'answer');
  if (sure.focus) await focusIsWhite(b, 'Count', '[data-rail]', '[data-focus-ring]');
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
  {
    // keep or switch every day (G-19 ruling 170)
    await state(b, 'meet');
    const t = await b.text();
    if (agreed) expect(t.includes(`The crowd says ${blind} too.`) && t.includes(`Next most said: ${offer}.`), `card ${card}: keep or switch to say the crowd agrees and name the next most said`);
    else expect(t.includes(`The crowd says ${crowd}.`) && t.includes(`You said ${blind}.`), 'keep or switch to name both numbers');
    expect(t.includes(`Keep ${blind}`) && t.includes(`Switch to ${offer}`), 'the two buttons');
    expect(Number(await data(b, 'offer')) === offer, 'the offer on the page to be the one worked out here');
    if (meet === 'keep') await b.press('a');
    else {
      // a double tap on Switch: its second tap lands where Next is drawn, and must not skip the
      // reveal now that the reveal follows Switch at once (review of 3b8cfc7, finding 1)
      await b.tapStage(284, 635);
      await b.sleep(80);
      await b.tapStage(284, 635);
      await b.sleep(300);
      expect((await b.eval('document.querySelector("[data-screen]").dataset.screen')) === 'count', 'a double tap on Switch to leave the reveal up, not press Next');
    }
  }
  const final = meet === 'keep' ? blind : offer;
  // no lever: the reveal is the very next thing shown
  await state(b, 'reveal', 4000);
  expect(((await railOf(b)) ?? '').split(' ')[1] === 'at', 'the footlights on the reveal too, Count marked (G-18 FL1)');
  await noLever(b, 'Count');
  const stored = JSON.parse(await data(b, 'result'));
  // recomputed from the play record, with the rules and nothing of the screen's
  const p = stored.play;
  deepStrictEqual(p, { blind, crowd, offer, final, kept: meet === 'keep', choice: null, truth });
  const base = countScore(p.final, truth, answers);
  if (sure.over !== null) expect(base >= 50 === sure.over, `card ${card}: a base of ${base} to be ${sure.over ? '50 or more' : 'under 50'}`);
  const points = base; // with no lever the step pays its score as it is, under 50 or not
  const hunch = meetHunch(p.blind, p.offer, p.kept ? 'keep' : 'switch', truth, numberDistance) + 0;
  const want = stepResult('count', points, { extraHunch: hunch, play: p });
  expect(stored.dares === undefined, 'no dare stored: none was offered');
  deepStrictEqual(stored, JSON.parse(JSON.stringify(want)));
  expect(Number(await data(b, 'points')) === points && Number(await data(b, 'hunch')) === hunch, 'the reveal to show the stored points and Hunch');

  const t = await b.text();
  expect(t.includes(`It was ${truth}.`), 'the reveal to say the truth');
  if (meet === 'switch') expect(t.includes(`You switched to ${offer}.`) && !t.includes('You and the crowd said'), `card ${card}: the fact line to say you switched to ${offer}`);
  else if (agreed) expect(t.includes(`You and the crowd said ${blind}`), `card ${card}: the fact line to say you and the crowd said ${blind}`);
  // what the big number reads is what the step paid into Hands, its score as it is, captioned
  // OF 100 as Repeat's is; keep or switch's Hunch has its own line
  expect(stored.hands === points && stored.hunch === hunch, 'Count to pay its score into Hands and keep or switch into Hunch');
  await paidSays(b, 'Count', { paid: stored.hands, caption: PLAIN_CAPTION, choice: null, right: true, hunch });
  expect(Number(await data(b, 'base')) === base, 'the base on the page to be the rules\' base');
  await b.press('next');
  await b.waitFor('document.querySelector("[data-screen]").dataset.screen === "repeat"', 4000, 'Next to reach Repeat');
  return `${card}: said ${blind}, crowd ${crowd}${agreed ? ` too, offered ${offer}` : ''}, ${meet}, truth ${truth}, hands ${stored.hands}, hunch ${stored.hunch}`;
}

const b = await launch();
try {
  const lines = [];
  // cards 43 and 44: a number that differs from the crowd's; card 45: the crowd's own number
  // G-23 ruling 237 moved the numbers: card 43's truth is 23 (crowd 19), card 44's 18 (crowd 17)
  lines.push(await play(b, 43, 23, 'keep', { agreed: false, over: true, focus: true }));
  lines.push(await play(b, 44, 13, 'switch', { agreed: false, over: true }));
  lines.push(await play(b, 45, 'crowd', 'switch', { agreed: true, over: null }));
  lines.push(await play(b, 45, 'crowd', 'keep', { agreed: true, over: null }));
  lines.push(await play(b, 43, 9, 'keep', { agreed: false, over: false }));
  expect(b.errors.length === 0, 'no page errors, got: ' + b.errors.join('; '));
  console.log('count: no lever; five plays on three cards from Ready to Next (kept, switched, agreed and switched to the next most said, agreed and kept, kept under 50), every one meeting the crowd, each paying its score as it is; results and captions equal the rules (' + lines.join(' | ') + ')');
} finally {
  await b.close();
  await vite.close();
}
