// G-09: Repeat, played by tap from Ready to Next on two cards, two ways each:
//   (a) clear two rounds, go on once, then bank;
//   (b) clear one round, go on, then press a wrong lamp.
// The pattern comes from generateRepeat run here in Node. The result the screen handed to the card
// is read from its data-result, and its points are recomputed here from the play record alone, so
// the screen cannot have computed the score. Waits are on states, never on a fixed sleep.
import { expect, launch } from './cdp.mjs';
import { at, loadRules, pressBack } from './repeat.rules.mjs';

const R = await loadRules();
const b = await launch();
const same = (a, e) => JSON.stringify(a) === JSON.stringify(e);

async function open(card) {
  await b.goto(`${process.env.BASE}/?card=${card}&at=repeat`);
  await b.waitFor(`${at('state')} === 'ready'`, 30000, 'Repeat to open on Ready');
  await b.press('ready');
}

async function ended(card, want) {
  await b.waitFor(`${at('state')} === 'end'`, 6000, 'the end state');
  const r = JSON.parse(await b.eval(at('result')));
  const field = R.fieldLongest(card);
  const again = R.repeatScore(r.play.clearedLen, r.play.outcome, field);
  expect(r.hands === again, `card ${card}: stored hands ${r.hands} to equal repeatScore from the play record, ${again}`);
  expect(r.hunch === 0, 'Repeat to pay no Hunch');
  const { timeMs, ...play } = r.play;
  expect(same(play, want.play), `card ${card}: play ${JSON.stringify(play)} to be ${JSON.stringify(want.play)}`);
  expect(Number.isInteger(timeMs) && timeMs > 0, 'the play record to carry the time spent pressing');
  expect(same(r.dares, want.dares), `card ${card}: dares ${JSON.stringify(r.dares)} to be ${JSON.stringify(want.dares)}`);
  const text = await b.text();
  expect(text.includes('SIMULATED CROWD'), 'the end to say SIMULATED CROWD');
  expect((await b.eval(at('points'))) === String(r.hands), 'the number shown to be the number stored');
  // Next is deaf for a moment after the end opens (a double tap on Bank lands on it)
  await b.waitFor(`(document.querySelector('[data-btn="next"]')?.dispatchEvent(new MouseEvent('click', { bubbles: true })), document.querySelector("[data-screen]").dataset.screen === "jump")`, 4000, 'Next to reach Long jump');
  // the card took the result: a step with none is marked as left, and says so in a notice
  expect(!(await b.eval('!!document.querySelector(".notice")')), `card ${card}: no "you left this step" notice after Next`);
  return r;
}

try {
  const lengths = R.lengths();
  for (const card of [43, 44]) {
    const seq = R.sequence(card);
    const field = R.fieldLongest(card);

    // (a) clear two rounds, go on once, then bank
    await open(card);
    await pressBack(b, seq, 1, lengths[0]);
    await b.waitFor(`${at('state')} === 'bank'`, 4000, 'bank or go on after round 1');
    const hold1 = R.repeatScore(lengths[0], 'banked', field);
    expect((await b.eval(at('hold'))) === String(hold1), `card ${card}: the flap number after round 1 to be ${hold1}`);
    expect((await b.text()).includes(`Bank ${hold1}`), `a button that says Bank ${hold1}`);
    await b.press('b');
    await pressBack(b, seq, 2, lengths[1]);
    await b.waitFor(`${at('state')} === 'bank'`, 4000, 'bank or go on after round 2');
    await b.press('a');
    const a = await ended(card, { play: { cleared: 2, clearedLen: lengths[1], outcome: 'banked' }, dares: { taken: 1, offered: 2, cameOff: 1 } });
    expect(a.hands === R.repeatScore(lengths[1], 'banked', field), 'banking after round 2 to pay round 2');

    // (b) clear one round, go on, then press wrong
    await open(card);
    await pressBack(b, seq, 1, lengths[0]);
    await b.waitFor(`${at('state')} === 'bank'`, 4000, 'bank or go on after round 1');
    await b.press('b');
    await pressBack(b, seq, 2, lengths[1], 1);
    await b.press(`lamp-${(seq[1] + 1) % 9}`);
    const f = await ended(card, { play: { cleared: 1, clearedLen: lengths[0], outcome: 'failed' }, dares: { taken: 1, offered: 1, cameOff: 0 } });
    expect(f.hands === 0, 'a missed round to pay 0');
  }
  expect(b.errors.length === 0, 'no page errors, got: ' + b.errors.join('; '));
  console.log('repeat: on cards 43 and 44, two rounds then bank, and a go-on then a miss; stored points equal repeatScore recomputed in Node');
} finally {
  await b.close();
  await R.close();
}
