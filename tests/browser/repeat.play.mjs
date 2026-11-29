// G-09: Repeat, played by tap from Ready to Next on two cards, two ways each:
//   (a) clear two rounds, go on once, then bank;
//   (b) clear one round, go on, then press a wrong lamp.
// The pattern comes from generateRepeat run here in Node. The result the screen handed to the card
// is read from its data-result, and its points are recomputed here from the play record alone, so
// the screen cannot have computed the score. Waits are on states, never on a fixed sleep.
import { expect, launch } from './cdp.mjs';
import { at, loadRules, pressBack } from './repeat.rules.mjs';
import { focusIsWhite, heard, openingSays, readyInPlace, revealInPlace } from './same.mjs';

const R = await loadRules();
const b = await launch();
const same = (a, e) => JSON.stringify(a) === JSON.stringify(e);

async function open(card) {
  await b.goto(`${process.env.BASE}/?card=${card}&at=repeat`);
  await b.waitFor(`${at('state')} === 'ready'`, 30000, 'Repeat to open on Ready');
  await readyInPlace(b, 'Repeat', 'Watch the lamps, then press them back.');
  await openingSays(b, 'Repeat', 'REPEAT', 3); // G-18 FL1
  await b.press('ready');
}

async function ended(card, want) {
  await b.waitFor(`${at('state')} === 'end'`, 6000, 'the end state');
  const r = JSON.parse(await b.eval(at('result')));
  const field = R.fieldLongest(card);
  const again = R.placed(card, R.repeatScore(r.play.clearedLen, r.play.outcome, field));
  // and against the screen's own rule, repeatEnd, from the play record (G-18 named check 2)
  const end = R.repeatEnd(card, r.play.cleared, r.play.outcome);
  expect(r.hands === end.points && r.play.clearedLen === end.clearedLen, `card ${card}: stored ${r.hands} to equal repeatEnd's ${end.points}`);
  expect(r.hands === again, `card ${card}: stored hands ${r.hands} to equal placeOf(repeatScore) from the play record, ${again}`);
  expect(r.hunch === 0, 'Repeat to pay no Hunch');
  const { timeMs, ...play } = r.play;
  expect(same(play, want.play), `card ${card}: play ${JSON.stringify(play)} to be ${JSON.stringify(want.play)}`);
  expect(Number.isInteger(timeMs) && timeMs > 0, 'the play record to carry the time spent pressing');
  expect(same(r.dares, want.dares), `card ${card}: dares ${JSON.stringify(r.dares)} to be ${JSON.stringify(want.dares)}`);
  // what the step paid is the shared Score at the left, Next the shared one at the right (ruling 123)
  const s = await revealInPlace(b, 'Repeat');
  expect(s.number === String(r.hands) && s.caption === 'IN 100', `the score at the left to be the stored ${r.hands}, IN 100, got ${JSON.stringify(s)}`);
  // G-23 B9: the end's title alone
  const t = await b.text();
  expect(!/You beat|got this far|is gone|A miss pays|cleared round/.test(t), `card ${card}: no lines under the end's title, got ${t}`);
  expect((await b.eval(at('points'))) === String(r.hands), 'the number shown to be the number stored');
  // Next is deaf for a moment after the end opens (a double tap on Bank lands on it)
  // Next is deaf for a moment after the end opens; then a real tap opens the interval, its curtain
  // and its sign heard on it (G-21 ruling 229)
  await heard(b, 'Repeat, Next to the interval', ['curtain', 'sign'], async () => {
    await b.press('next');
    await b.waitFor('document.querySelector("[data-screen]").dataset.screen === "interval"', 4000, 'Next to reach the interval after act I (G-18 FL3)');
  });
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
    if (card === 43) {
      await b.waitFor(`${at('state')} === 'turn'`, 30000, 'your turn');
      await focusIsWhite(b, 'Repeat', '[data-btn=lamp-0]', 'circle');
    }
    // the whole run right rings the bell; the hold's flap number comes up turning over, landing on
    // the small bell (G-21 W3, F11)
    await heard(b, 'Repeat, round 1', ['right', 'flaps'], async () => {
      await pressBack(b, seq, 1, lengths[0]);
      await b.waitFor(`${at('state')} === 'bank'`, 4000, 'bank or go on after round 1');
    });
    const hold1 = R.placed(card, R.repeatScore(lengths[0], 'banked', field));
    const next1 = R.placed(card, R.repeatScore(lengths[1], 'banked', field));
    expect((await b.eval(at('hold'))) === String(hold1), `card ${card}: the flap number after round 1 to be ${hold1}`);
    // G-23 B8: the question, one fact, and the numbers on the buttons; no SIMULATED CROWD
    const bank = await b.text();
    const offer = R.repeatOffer(card, 1);
    expect(bank.includes(`Bank ${hold1}`) && bank.includes(`Go on: ${next1} or 0`), `buttons that say Bank ${hold1} and Go on: ${next1} or 0`);
    expect(bank.includes('Bank or go on?') && bank.includes(`${offer.inTen === 0 ? 'Fewer than 1' : offer.inTen} in 10 cleared round 2.`), 'the question and its one fact');
    expect(!/SIMULATED CROWD|makes it|Miss a round/.test(bank), 'no SIMULATED CROWD and no second or third line on the bank screen');
    await b.press('b');
    await pressBack(b, seq, 2, lengths[1]);
    await b.waitFor(`${at('state')} === 'bank'`, 4000, 'bank or go on after round 2');
    await heard(b, 'Repeat, banked', ['press', 'crowd'], () => b.press('a'), ['flaps']); // the hold stays the number shown: no second run
    const a = await ended(card, { play: { cleared: 2, clearedLen: lengths[1], outcome: 'banked' }, dares: { taken: 1, offered: 2, cameOff: 1 } });
    expect(a.hands === R.placed(card, R.repeatScore(lengths[1], 'banked', field)), 'banking after round 2 to pay round 2');

    // (b) clear one round, go on, then press wrong
    await open(card);
    await pressBack(b, seq, 1, lengths[0]);
    await b.waitFor(`${at('state')} === 'bank'`, 4000, 'bank or go on after round 1');
    await b.press('b');
    await pressBack(b, seq, 2, lengths[1], 1);
    // the wrong lamp decides the result: it is stored, and heard, on that press, while the pause
    // still shows the lamps (G-19 part D), not when the end comes up
    await heard(b, 'Repeat', ['lamp', 'wrong', 'crowd'], () => b.press(`lamp-${(seq[1] + 1) % 9}`)); // the miss buzzes (G-21 W3)
    expect((await b.eval(at('state'))) === 'pause' && (await b.eval(`${at('result')} !== undefined`)), 'the result to be stored on the deciding press, during the pause');
    // and the end's 0 comes up plainly, no bell after the buzzer (ruling 230)
    await heard(b, 'Repeat, the end after a miss', [], () => b.waitFor(`${at('state')} === 'end'`, 4000, 'the end after the miss'), ['flaps']);
    const f = await ended(card, { play: { cleared: 1, clearedLen: lengths[0], outcome: 'failed' }, dares: { taken: 1, offered: 1, cameOff: 0 } });
    expect(f.hands === 0, 'a missed round to pay 0');
  }
  // (c) all four rounds, 4, 6, 8 then 10 lamps (G-19 ruling 172), going on three times: the last
  // round banks itself
  {
    const card = 45;
    const seq = R.sequence(card);
    expect(same(lengths, [4, 6, 8, 10]), 'rounds to be 4, 6, 8 and 10 lamps, got ' + lengths);
    await b.goto(`${process.env.BASE}/?card=${card}&at=repeat`);
    await b.press('ready');
    for (let round = 1; round <= 4; round++) {
      await b.waitFor(`${at('state')} === 'turn' && ${at('round')} === '${round}'`, 30000, `your turn in round ${round}`);
      expect((await b.eval(at('len'))) === String(lengths[round - 1]), `round ${round} to be ${lengths[round - 1]} lamps`);
      // the last round: its points come up turning over, landing on the bell (ruling 228)
      if (round === 4) {
        await heard(b, 'Repeat, all four rounds', ['right', 'crowd', 'flaps'], async () => {
          await pressBack(b, seq, round, lengths[round - 1]);
          await b.waitFor(`${at('state')} === 'end'`, 4000, 'the end after round 4');
        });
      } else await pressBack(b, seq, round, lengths[round - 1]);
      if (round < 4) {
        await b.waitFor(`${at('state')} === 'bank'`, 4000, `bank or go on after round ${round}`);
        await b.press('b');
      }
    }
    const all = await ended(card, { play: { cleared: 4, clearedLen: 10, outcome: 'finished' }, dares: { taken: 3, offered: 3, cameOff: 3 } });
    expect(all.hands === R.placed(card, R.repeatScore(10, 'finished', R.fieldLongest(card))), 'all ten lamps to pay the top score');
  }
  expect(b.errors.length === 0, 'no page errors, got: ' + b.errors.join('; '));
  console.log('repeat: on cards 43 and 44, two rounds then bank, and a go-on then a miss; on card 45 all four rounds (4, 6, 8, 10); stored points equal placeOf(repeatScore) recomputed in Node');
} finally {
  await b.close();
  await R.close();
}
