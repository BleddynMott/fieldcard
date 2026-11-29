// G-15: Find yourself, played from the first state to Next on two cards, by drag, tap and key.
// The stored result is recomputed here in Node from the stored play record and the same filled
// results the app starts ?at=find with, by the rules' own functions: the screen did not score it.
import { expect, launch } from './cdp.mjs';
import { focusIsWhite, heard, openingSays, revealInPlace, rulesServer } from './same.mjs';

const vite = await rulesServer('find');
const { fieldDay, placeSoFar, stepResult, STEPS } = await vite.ssrLoadModule('/src/lib/rules/for-day.ts');
const { findYourself, thoughtAboveMiddle } = await vite.ssrLoadModule('/src/lib/rules/read.ts');
const { fieldsFor } = await vite.ssrLoadModule('/src/lib/rules/fields.ts');
const { values } = await vite.ssrLoadModule('/src/lib/rules/field.ts');
const { findCaption, signed } = await vite.ssrLoadModule('/src/lib/rules/for-find.ts');

// what src/App.svelte fills the steps before Find with
const filled = {};
for (const s of STEPS) {
  if (s === 'find') break;
  filled[s] = stepResult(s, 50, { play: { filled: true } });
}

// a point on the play dial (hub 195,452; the knob runs at radius 146)
const onDial = (v, r = 146) => {
  const a = Math.PI * (1 - v / 100);
  return [195 + r * Math.cos(a), 452 - r * Math.sin(a)];
};
const find = (b, name) => b.eval(`document.querySelector('[data-find]').dataset.${name}`);
const flap = (b) => b.eval(`[...document.querySelectorAll('.flap-turn')].map((g) => g.querySelector('text').textContent).join('').trim()`);
const button = (b) => b.eval(`(() => { const e = document.querySelector('[data-btn=lock]'); return e.getAttribute('aria-label') + '|' + e.getAttribute('aria-disabled'); })()`);
const slider = (b) => b.eval(`(() => { const e = document.querySelector('[data-dial=needle]'); return [e.getAttribute('role'), e.getAttribute('aria-valuenow'), e.getAttribute('aria-valuetext')].join('|'); })()`);
const KEYS = { ArrowRight: 39, ArrowLeft: 37, ArrowUp: 38, ArrowDown: 40, PageUp: 33, PageDown: 34, Home: 36, End: 35 };
async function key(b, name, shift = false) {
  const ev = { key: name, code: name, windowsVirtualKeyCode: KEYS[name], modifiers: shift ? 8 : 0 };
  await b.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', ...ev });
  await b.send('Input.dispatchKeyEvent', { type: 'keyUp', ...ev });
}
async function follows(b, v, how) {
  expect((await find(b, 'guess')) === String(v), `the needle at ${v} after ${how}, got ${await find(b, 'guess')}`);
  expect((await flap(b)) === String(v), `the flap number to show ${v} after ${how}, got "${await flap(b)}"`);
  expect((await button(b)) === `Better than ${v} in 100|false`, `the button to read "Better than ${v} in 100" after ${how}, got ${await button(b)}`);
  expect((await slider(b)) === `slider|${v}|Better than ${v} in 100`, `the slider's value to be ${v}, got ${await slider(b)}`);
}
async function dragTo(b, from, to) {
  const path = [];
  for (let v = from; v !== to; v += Math.sign(to - v)) path.push(await b.stagePoint(...onDial(v)));
  path.push(await b.stagePoint(...onDial(to)));
  await b.drag(path, 4);
}

async function playCard(card, guess, { keys = false, motion = false } = {}) {
  const b = await launch();
  try {
    if (motion) await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
    await b.goto(`${process.env.BASE}/?card=${card}&at=find`);
    await b.waitFor(`document.querySelector('[data-find]')?.dataset.find === 'play'`, 4000, 'Find yourself, on play');
    const moving = await b.eval(`!matchMedia('(prefers-reduced-motion: reduce)').matches`);
    expect(moving === motion, `motion to be ${motion ? 'on' : 'off'} for card ${card}`);

    // F2: it asks where you will finish today
    expect((await b.text()).includes('Where will you') && (await b.text()).includes('finish today?'), 'Find yourself to ask "Where will you finish today?"');
    await openingSays(b, 'Find yourself', 'FIND', 8); // G-18 FL1: the last game, eighth since G-20
    // before the needle is touched: upright at 50, and nothing to lock
    expect((await find(b, 'guess')) === '50', 'the needle to start at 50');
    expect((await button(b)) === 'Push the needle|true', 'the button to wait for the needle, got ' + (await button(b)));
    await b.tap('[data-btn=lock]');
    expect((await find(b, 'find')) === 'play', 'an untouched needle not to lock');

    // a finger on the knob, off its middle, takes hold of it where it stands: 50 stays 50
    await b.tapStage(195 + 11, 306 + 4);
    await follows(b, 50, 'a tap on the knob, off its middle');
    let at = 50;
    if (keys) {
      await focusIsWhite(b, 'Find yourself', '[data-dial=needle]', '+');
      await b.eval(`document.querySelector('[data-dial=needle]').focus()`);
      for (const [name, shift, want] of [
        ['ArrowRight', false, 51],
        ['ArrowUp', false, 52],
        ['ArrowLeft', false, 51],
        ['ArrowDown', false, 50],
        ['ArrowRight', true, 60],
        ['ArrowLeft', true, 50],
        ['PageUp', false, 60],
        ['PageDown', false, 50],
        ['End', false, 100],
        ['ArrowRight', false, 100],
        ['Home', false, 0],
        ['ArrowLeft', true, 0],
      ]) {
        await key(b, name, shift);
        await follows(b, want, (shift ? 'Shift ' : '') + name);
      }
      // a tap anywhere on the dial: the needle goes to the finger's angle
      await b.tapStage(...onDial(40, 100));
      await follows(b, 40, 'a tap on the dial');
      at = 40;
    }
    await heard(b, 'Find', ['clock'], () => dragTo(b, at, guess)); // the needle ticks its clockwork as it turns (G-21 N6)
    await follows(b, guess, 'a drag');

    await heard(b, 'Find, Lock', ['needle', 'crowd'], () => b.press('lock')); // the needle runs to its place; the crowd answers (G-21 N6, R10)
    await b.waitFor(`document.querySelector('[data-find]').dataset.find === 'reveal'`, 4000, 'the reveal');
    if (motion) {
      // the reveal is built in order: the ghost first, with the needle still where you said
      const first = await find(b, 'phase');
      expect(first === '1' || first === '2', 'the reveal to start with the ghost, got phase ' + first);
      expect(!(await b.text()).includes('SIMULATED CROWD'), 'no score before the needle has fallen');
      if (first === '1' && guess !== placeSoFar(card, filled)) expect((await find(b, 'needle')) !== String(placeSoFar(card, filled)), 'the needle not yet at the truth when the ghost appears');
    }
    await b.waitFor(`document.querySelector('[data-find]').dataset.phase === '4'`, 8000, 'the whole reveal');
    await b.waitFor(`document.querySelector('[data-btn=next]')`, 4000, 'Next');
    await b.sleep(motion ? 900 : 0);

    // the stored result, against the rules
    const stored = JSON.parse(await find(b, 'stored'));
    const truth = placeSoFar(card, filled);
    expect((await find(b, 'needle')) === String(truth), `the needle to rest at the truth ${truth}, got ${await find(b, 'needle')}`);
    const score = findYourself(guess, truth);
    const want = stepResult('find', score.hunch, { play: { guess, truth, gap: score.gap } });
    expect(JSON.stringify(stored) === JSON.stringify(want), `card ${card}: the stored result to be ${JSON.stringify(want)}, got ${JSON.stringify(stored)}`);
    expect(stored.hands === 0 && stored.hunch === -Math.abs(guess - truth), `card ${card}: Hunch to be minus the gap`);

    // the reveal says it
    const text = await b.text();
    const share = Math.round(thoughtAboveMiddle(fieldDay(card).findGuesses)); // the guesses the field is scored on
    expect(text.includes(`You said ${guess}, came ${truth}.`), `"You said ${guess}, came ${truth}.", got: ` + text.slice(0, 300));
    expect(text.includes(`SAID ${guess}`), 'the ghost to be marked SAID ' + guess);
    expect(text.includes("Each card is someone's guess."), 'the cards to be explained');
    expect(text.includes(`${share}% said they`), `the fact line to say ${share}%`);
    expect(text.includes(`${findCaption(score.gap)} · SIMULATED CROWD`), 'the caption and SIMULATED CROWD');
    const s = await revealInPlace(b, 'Find yourself');
    expect(s.number === signed(score.hunch), 'the big number to be ' + signed(score.hunch) + ', got ' + s.number);
    expect((await b.eval(`document.querySelectorAll('[data-find] .rise').length`)) > 10, 'cards on the rim');
    expect((await b.eval(`document.querySelector('[data-dial=needle]')`)) === null, 'a locked needle not to be pushable');

    await b.press('next');
    await b.waitFor('document.querySelector("[data-screen]").dataset.screen === "scorecard"', 4000, 'the scorecard after Next');
    const day = await b.text();
    // Hunch: Stop and Hide and Seek at 50 each (the read left the card in G-20), and Find's own
    expect(new RegExp(`HANDS 250 · HUNCH ${100 + score.hunch}\\b`).test(day), `the day to add Find's ${score.hunch} to Hunch, got: ` + day.slice(0, 200));
    // F2 (ruling 165): the scorecard answers the question: its number is Find's truth, and it says what you said
    const q = (sel) => b.eval(`document.querySelector(${JSON.stringify(sel)})?.textContent ?? null`);
    expect((await q('[data-better]')) === `Better than ${truth} in 100 today.`, `the scorecard to say Find's truth, ${truth}, got ${await q('[data-better]')}`);
    const said = score.gap === 0 ? `YOU SAID ${guess} · SPOT ON` : `YOU SAID ${guess} · ${Math.abs(score.gap)} ${findCaption(score.gap)}`;
    expect((await q('[data-find-said]')) === said, `the scorecard to say "${said}", got ${await q('[data-find-said]')}`);
    expect(b.errors.length === 0, 'no page errors, got: ' + b.errors.join('; '));
    return `card ${card} said ${guess} came ${truth} (${score.hunch})`;
  } finally {
    await b.close();
  }
}

try {
  const a = await playCard(43, 70);
  const c = await playCard(7, 31, { keys: true, motion: true });
  // said exactly where you came: 0 and SPOT ON
  const d = await playCard(43, placeSoFar(43, filled));
  console.log(`find: ${a}; ${c}, by key, tap and drag with the needle falling; ${d}; stored results equal the rules'`);
} finally {
  await vite.close();
}
