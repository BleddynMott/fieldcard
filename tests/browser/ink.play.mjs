// G-20 F: INK played by finger from Ready to Next on three cards. Since G-24 (his picks X1, 7a,
// D3, G1, 7c) it opens on the card over the closed curtains, and every card asks G3 (how many of
// the test 100 got all twelve right, a dial); the reveal says your taps, then your guess against
// the truth. G1 and G2 stay in the rules and are tested in tests/ink.test.ts. P1: the day's twelve words,
// one tap a lamp, the next word on as the finger lands; one word answered wrong on purpose. The
// stored result is recomputed here in Node from its play record: the Hands by hand from the
// simulated field, the Hunch by the rules' guess score, and the whole by inkOutcome. The reveal is
// on the guess's own picture; since G-23 the result is one number (ruling 241: how many in 100 of
// the crowd the play plus the guess beats), captioned IN 100 (D4), and no SIMULATED CROWD.
import { expect, launch } from './cdp.mjs';
import { heard, openingSays, resultSays, rulesServer, tagBehind } from './same.mjs';

const vite = await rulesServer('ink');
const load = (p) => vite.ssrLoadModule(p);
const I = await load('/src/lib/rules/for-ink.ts');
const D = await load('/src/lib/rules/for-day.ts');
let b;
const out = (name) => b.eval(`document.querySelector('output[data-ink-state]').dataset.${name}`);
const state = (s, what) => b.waitFor(`document.querySelector("output[data-ink-state]")?.dataset.inkState === "${s}"`, 5000, what);
const onDial = (v, cy = 452, r = 146) => {
  const a = Math.PI * (1 - v / 100);
  return [195 + r * Math.cos(a), cy - r * Math.sin(a)];
};

async function play(card, wrongAt, guess, runOut = -1, byKey = false) {
  const day = I.inkCard(card);
  const form = I.inkForm(card);
  expect(form === guess.form, `card ${card} to ask ${guess.form}, the rules say ${form}`);
  await b.goto(`${process.env.BASE}/?card=${card}&at=ink`);
  await state('ready', 'INK to open on Ready');
  await openingSays(b, 'INK', 'INK', 7); // the last game since G-24 (ruling 260)
  await tagBehind(b, 'INK', 'INK');
  // G-24 X1 and 7a: the card over the closed curtains: his line, the example's lamp lit
  const lines = await b.eval('[...document.querySelectorAll("[data-line]")].map((t) => t.textContent)');
  expect(JSON.stringify(lines) === JSON.stringify(['Tap the colour you see,', 'not the word.']), 'the card\'s line (G-24 7a), got ' + JSON.stringify(lines));
  expect((await b.eval('!!document.querySelector("[data-curtain=closed] [data-example]")')), 'the example on the card');
  // the curtains take every touch: what is under a finger where the lamps are is the curtain card's
  // (review 1), and a tap there does nothing (his notes: people tapped the lamps)
  const [lx, ly] = await b.stagePoint(150, 538);
  expect(await b.eval(`!!document.elementFromPoint(${lx}, ${ly})?.closest('[data-curtain]')`), 'the curtains to be what a finger meets');
  await b.tapAt(lx, ly);
  await b.sleep(200);
  expect((await out('inkState')) === 'ready' && (await out('taps')) === '[]', 'a tap on the closed curtains to do nothing');
  // no word of the day before Ready: the board shows an example, never the day's first word
  const ex = I.inkExample(day);
  const shownEx = await b.eval('(() => { const g = document.querySelector("g[data-paint]"); return [g.dataset.word, Number(g.dataset.paint)]; })()');
  expect(shownEx[0] === I.INK_NAMES[ex.word] && shownEx[1] === ex.ink && !(ex.word === day.words[0].word && ex.ink === day.words[0].ink), `the opening to show the example, not the day's first word, got ${shownEx}`);
  expect((await b.eval('document.querySelectorAll("[data-btn^=ink-]").length')) === 0, 'no lamp to tap before Ready');
  const readyByKey = () => b.eval('(() => { const r = document.querySelector("[data-btn=ready]"); r.focus(); r.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })); return true; })()');
  await heard(b, 'INK', ['press', 'curtain'], () => (byKey ? readyByKey() : b.press('ready')));
  // from a keyboard, the first lamp takes the focus (review 1)
  if (byKey) await b.waitFor('document.activeElement?.dataset?.btn === "ink-0"', 2000, 'a keyboard\'s focus on the first lamp');
  // ruling 272: once the curtains are open there is nothing to read (G-24 B1's "Colour, not word." is gone)
  await b.waitFor('document.querySelector("output[data-ink-state]")?.dataset.word === "0"', 4000, 'word 1');
  expect((await b.eval('document.querySelectorAll("[data-line]").length')) === 0 && !(await b.text()).includes('Colour, not word.'), 'no line to read while you play (ruling 272)');
  for (let k = 0; k < day.words.length; k++) {
    await b.waitFor(`document.querySelector("output[data-ink-state]").dataset.word === "${k}"`, 4000, `word ${k + 1}`);
    const w = day.words[k];
    const shown = await b.eval('(() => { const g = document.querySelector("g[data-paint]"); return [g.dataset.word, Number(g.dataset.paint)]; })()');
    expect(shown[0] === I.INK_NAMES[w.word] && shown[1] === w.ink, `word ${k + 1} to be ${I.INK_NAMES[w.word]} in ink ${w.ink}, got ${shown}`);
    if (k === runOut) {
      // left to run out (ruling 191): the next word comes on by itself after the day's wordMs
      await b.waitFor(`document.querySelector("output[data-ink-state]").dataset.word === "${k + 1}"`, day.wordMs + 3000, `word ${k + 1} to run out`);
      continue;
    }
    const tap = k === wrongAt ? w.word === w.ink ? (w.ink + 1) % 4 : w.word : w.ink; // the wrong one: the word, not the ink
    if (k === 0 && byKey) {
      // from a keyboard: the focus is on lamp 1; it moves to the lamp of the ink, and Enter answers (review 2)
      await heard(b, 'INK', ['right'], () => b.eval(`(() => { const l = document.querySelector('[data-btn=ink-${w.ink}]'); l.focus(); l.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); return true; })()`));
    } else if (k === 0 || k === wrongAt) await heard(b, 'INK', [tap === w.ink ? 'right' : 'wrong'], () => b.press(`ink-${tap}`)); // the answer is known at once, on the tap itself (G-21 W3)
    else await b.press(`ink-${tap}`);
  }
  await state('guess', 'the guess after the twelfth word');
  // a screen reader hears the question with the test 100 in it, as the screen shows it (review 2)
  const asked = await b.eval('[document.querySelector("svg.stage")?.getAttribute("aria-label") ?? document.querySelector("[aria-label^=\'INK:\']")?.getAttribute("aria-label"), document.querySelector("[data-dial=needle]")?.getAttribute("aria-label")]');
  expect(asked.every((l) => typeof l === 'string' && l.includes('the test 100')), 'the guess\'s labels to name the test 100, got ' + JSON.stringify(asked));
  expect((await out('result')) === '', 'nothing stored before the guess');
  if (guess.form === 'draw') {
    const pts = [];
    for (const [x, y] of [[40, 300], [100, 420], [160, 520], [220, 470], [280, 360], [350, 290]]) pts.push(await b.stagePoint(x, y));
    await heard(b, 'INK, G2', ['tick'], () => b.drag(pts));
    await b.press('done');
  } else {
    // Lock in waits for the needle to be pushed
    await b.press('lock');
    expect((await out('inkState')) === 'guess', 'Lock in to wait for a push');
    const path = [];
    for (let v = 50; v !== guess.dial; v += Math.sign(guess.dial - v)) path.push(await b.stagePoint(...onDial(v)));
    path.push(await b.stagePoint(...onDial(guess.dial)));
    await heard(b, 'INK, the dial', ['clock'], () => b.drag(path, 4)); // the needle ticks its clockwork (G-21 N6)
    await b.press('lock');
  }
  await state('reveal', "INK's reveal");
  const stored = JSON.parse(await out('result'));
  const p = stored.play;
  // the play record: one tap a word, in order, each time from the word showing to the tap
  expect(p.taps.length === 12 && p.taps.every((t, i) => Number.isInteger(t.ms) && t.ms >= 0 && (i === runOut ? t.ink === null && t.ms === day.wordMs : t.ms < day.wordMs)), 'twelve taps, each in time but the one left to run out, got ' + JSON.stringify(p.taps));
  const wrongs = runOut >= 0 ? 2 : 1;
  expect(p.taps.filter((t, i) => t.ink !== day.words[i].ink).length === wrongs, `${wrongs} wrong, as played`);
  // Hands by hand: time per right answer, a wrong answer costing wrongMs, against the field
  const P = I.inkParams();
  const total = p.taps.reduce((t, x, i) => t + Math.min(x.ms, day.wordMs) + (x.ink === day.words[i].ink ? 0 : P.wrongMs), 0);
  const per = total / (12 - wrongs);
  let beat = 0;
  for (const o of I.inkField(card).tallies) beat += o.perRightMs === null || o.perRightMs > per ? 1 : o.perRightMs === per ? 0.5 : 0;
  const hands = Math.round((beat / 400) * 100);
  const g = I.inkGuessScore(card, p.guess);
  if (guess.form !== 'draw') {
    // Hunch by hand: 100 less a point of the dial off
    const span = guess.form === 'slower' ? P.slowerMax : 100;
    expect(g.hunch === Math.max(0, Math.round(100 - (Math.abs(p.guess.value - g.truth) * 100) / span)), `the Hunch by hand, got ${g.hunch}`);
  }
  // G-23 ruling 241: the number is placeOf the play plus the guess, all in Hands, no Hunch
  const want = D.stepResult('ink', D.placeOf(card, 'ink', hands + g.hunch), { play: p });
  expect(JSON.stringify(stored) === JSON.stringify(want), `the stored result to be the rules', ${JSON.stringify({ ...want, play: undefined })}, got ${JSON.stringify({ ...stored, play: undefined })}`);
  expect(JSON.stringify(I.inkOutcome(card, p.taps, p.guess).result) === JSON.stringify(stored), 'inkOutcome on the play to give the same');

  // the reveal: on the guess's own picture, everyone's answer, your guess, your own number
  const text = await b.text();
  if (guess.form === 'slower') {
    expect(text.includes(`Everyone was ${g.truth}% | slower on a clash.`), `the title to give everyone's ${g.truth}%`);
    expect((await b.eval('document.querySelector("[data-crowd]")?.dataset.crowd')) === String((g.truth * 100) / P.slowerMax), 'the crowd\'s needle at their answer');
    expect(!text.includes('You said'), 'no line under the title (G-23 B20): your guess is on the dial');
  } else if (guess.form === 'all') {
    // G-24 7c: your taps, then your guess against the truth
    expect(text.includes(`${12 - wrongs} of 12 right. | Said ${p.guess.value}, was ${g.truth}.`), `the title to give ${12 - wrongs} right and ${p.guess.value} against ${g.truth}`);
    expect((await b.eval('document.querySelector("[data-crowd]")?.dataset.crowd')) === String(g.truth), 'the crowd\'s needle at their answer');
    expect(!text.includes('You said'), 'no line under the title (G-23 B20): your guess is on the dial');
  } else {
    expect((await b.eval('document.querySelector("[data-you-column]")')) !== null, 'your own column marked YOU');
    const fact = I.inkDrawFact(g.truth);
    expect(text.includes(`${fact[0]} | ${fact[1]}`), `the title to be the pile's fact, "${fact.join(' ')}"`);
    expect((await b.eval('document.querySelector("[data-line=everyone]")')) !== null, "everyone's drawing on the reveal");
  }
  await resultSays(b, 'INK', { points: stored.hands + stored.hunch });
  expect(!text.includes('SIMULATED CROWD') && !(await b.eval('!!document.querySelector("[data-sim]")')), 'no SIMULATED CROWD on the reveal (G-23 ruling 246)');
  expect(!(await b.eval('!!document.querySelector("[data-ink-split]")')) && !text.includes('HUNCH'), 'no Hands and Hunch line (G-23 B20)');
  await b.press('next');
  await b.waitFor('document.querySelector("[data-screen]").dataset.screen === "scorecard"', 4000, 'Next to reach the scorecard (INK is last since G-24)');
  return `card ${card} ${guess.form}: play ${hands} + guess ${g.hunch}, paid ${stored.hands} (truth ${Array.isArray(g.truth) ? 'a pile' : g.truth})`;
}

try {
  b = await launch();
  const lines = [];
  lines.push(await play(43, 2, { form: 'all', dial: 30 }));
  lines.push(await play(44, 5, { form: 'all', dial: 70 }, -1, true));
  lines.push(await play(45, 0, { form: 'all', dial: 60 }, 4));
  expect(b.errors.length === 0, 'no page errors, got: ' + b.errors.join('; '));
  console.log('ink: the card over the curtains, Ready, the twelve words and the one guess on three cards (card 44 opened and its first word answered by keyboard), each stored result recomputed in Node (' + lines.join(' | ') + ')');
} finally {
  await b?.close();
  await vite.close();
}
