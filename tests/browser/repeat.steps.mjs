// G-09: plays Repeat to one state and holds it there, for a side-by-side with its mock-up:
//   REPEAT_STATE=watch node tests/browser/shot.mjs t8a "http://localhost:5309/?card=133&at=repeat" out.png tests/browser/repeat.steps.mjs
// States: watch (t8a), turn (t8b), bank (t9); with no mock-up: end (banked), missed (after a
// go-on), first (a miss in round 1), last (the offer before the final round), finished.
// Card 133's pattern has lamp 2 second and lamp 6 third, as the mock-ups draw. The mock-ups show
// a round of six lamps, so watch and turn are held in round 4 (three go-ons first).
import { at, loadRules, pressBack } from './repeat.rules.mjs';

export default async (b) => {
  const state = process.env.REPEAT_STATE || 'watch';
  const card = Number(await b.eval('new URLSearchParams(location.search).get("card")'));
  const R = await loadRules();
  const seq = R.sequence(card);
  const lengths = R.lengths();
  await R.close();
  const clear = async (round) => {
    await pressBack(b, seq, round, lengths[round - 1]);
    await b.waitFor(`${at('state')} === 'bank'`, 4000, `bank or go on after round ${round}`);
  };
  await b.press('ready');
  if (state === 'first') {
    await pressBack(b, seq, 1, lengths[0], 0);
    await b.press(`lamp-${(seq[0] + 1) % 9}`);
    return b.waitFor(`${at('state')} === 'end'`, 4000, 'the end state');
  }
  if (state === 'finished' || state === 'last') {
    // last: the offer before the final round; finished: every round cleared
    for (let round = 1; round <= lengths.length; round++) {
      await pressBack(b, seq, round, lengths[round - 1]);
      if (round === lengths.length) break;
      await b.waitFor(`${at('state')} === 'bank'`, 4000, `bank or go on after round ${round}`);
      if (round === lengths.length - 1 && state === 'last') return;
      await b.press('b');
    }
    return b.waitFor(`${at('state')} === 'end'`, 4000, 'the end state');
  }
  if (state === 'missed') {
    await clear(1);
    await b.press('b');
    await pressBack(b, seq, 2, lengths[1], 0);
    await b.press(`lamp-${(seq[0] + 1) % 9}`);
    return b.waitFor(`${at('state')} === 'end'`, 4000, 'the end state');
  }
  for (const round of [1, 2, 3]) {
    await clear(round);
    if (round < 3 || state === 'watch' || state === 'turn') {
      // so the pattern can be stopped on one lamp: timers set from here on do nothing once frozen
      if (round === 3) await b.eval('(() => { const st = window.setTimeout; window.setTimeout = (fn, ms, ...a) => st(() => { if (!window.fcFrozen) fn(...a); }, ms); })()');
      await b.press('b');
    }
  }
  if (state === 'watch') {
    await b.waitFor(`${at('state')} === 'watch' && ${at('shown')} === '2'`, 8000, 'the second lamp of round 4');
    await b.eval('window.fcFrozen = true');
  } else if (state === 'turn') {
    await pressBack(b, seq, 4, lengths[3], 2);
    // the third press, held: the finger stays on the lamp
    const [x, y] = await b.centre(`[data-btn="lamp-${seq[2]}"]`);
    await b.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  } else if (state === 'end') {
    await b.press('a');
    await b.waitFor(`${at('state')} === 'end'`, 4000, 'the end state');
  }
};
