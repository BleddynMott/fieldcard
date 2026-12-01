// G-06: the card's run and how a day adds up. Worked examples by hand, and properties over 60 cards.
import { describe, expect, it } from 'vitest';
import { nextMove, resultsOf, STEPS } from '../src/lib/run';
import { doubleOrBank } from '../src/lib/rules/dare';
import { fieldsFor } from '../src/lib/rules/fields';
import { countScore, hideSeekPoints, jumpRun, jumpScore, lightAt, lightOf, repeatScore, sortScore, takeoffAt } from '../src/lib/rules/for-events';
import { abandonedStep, BEFORE_FIND, BUCKET, dared, dayPersonality, leverOdds, oddsLine, stakeFor, dayRecord, dayScore, doubles, fieldDay, leverAsk, leverCaption, dayBeforeFind, findBaseOf, paidFor, placeOf, placesWithin, PLAIN_CAPTION, RANKED, readForm, rightFor, selectScore, stepResult } from '../src/lib/rules/for-day';
import { pairField, pairPickCard, pairPickScore } from '../src/lib/rules/for-pair';
import { openStopPoints, openStopScore, openStopScoresWithin, peekField, peekLine, simPeekLine, simStopPoints, stopFields } from '../src/lib/rules/for-stop';
import { AttemptStore, MemoryKV } from '../src/lib/store';

const cards = Array.from({ length: 60 }, (_, i) => i + 1);
const P = { mode: 'open' as const, notchWidth: 0.12, openWindow: 0.03 };

describe('the open track, most to least (R-19)', () => {
  it('worked example: the empty end beats the pile', () => {
    // nine stopped together at 0.5, one alone at 0.2. You at 0.8 are alone too.
    const field = [0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.2];
    // your spot: 0 others. The nine each have 8 others near: busier, so beaten (9). The loner has 0: a tie (0.5).
    expect(openStopScore(0.8, field, P)).toBeCloseTo((9.5 / 10) * 100, 6);
    // you join the pile: 9 near you. Each of the nine has 8 others plus you = 9: ties (4.5). The loner has 0: not busier.
    expect(openStopScore(0.5, field, P)).toBeCloseTo((4.5 / 10) * 100, 6);
  });

  it('an empty field scores 50, and places off the track throw', () => {
    expect(openStopScore(0.3, [], P)).toBe(50);
    expect(() => openStopScore(1.2, [0.5], P)).toThrow();
    expect(() => openStopScore(0.5, [-0.1], P)).toThrow();
  });

  it('the ends are not empty by construction: a count at an end is scaled up (R-19b)', () => {
    // one other player 0.02 from you, at the end and in the middle: the end spot counts as busier
    const atEnd = openStopScore(0, [0.02, 0.5, 0.52], P);
    const inMiddle = openStopScore(0.3, [0.32, 0.5, 0.52], P);
    expect(atEnd).toBeLessThan(inMiddle);
  });

  it('the event is the average of three goes, rounded, and needs a field per go', () => {
    const f = [0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.2];
    expect(openStopPoints([0.8, 0.5, 0.8], [f, f, f], P)).toBe(Math.round((95 + 45 + 95) / 3));
    expect(() => openStopPoints([0.5], [f, f], P)).toThrow();
  });

  it('scoring everyone at once equals scoring each against the rest', () => {
    const f = [0.1, 0.11, 0.5, 0.52, 0.9, 0.3];
    const all = openStopScoresWithin(f, P);
    f.forEach((x, i) => expect(all[i]).toBeCloseTo(openStopScore(x, f.filter((_, j) => j !== i), P), 6));
  });

  it('over 60 cards: scores are 0 to 100 and the same twice', () => {
    for (const c of cards) {
      const fields = stopFields(c);
      // one go since G-20 ruling 180: one place, one field
      expect(fields).toHaveLength(1);
      const pts = openStopPoints([0.5], fields);
      expect(pts).toBeGreaterThanOrEqual(0);
      expect(pts).toBeLessThanOrEqual(100);
      expect(openStopPoints([0.5], fields)).toBe(pts);
      expect(pts).toBe(Math.round(openStopScore(0.5, fields[0])));
      for (const s of simStopPoints(c)) expect(s >= 0 && s <= 100).toBe(true);
    }
  });
});

describe('the peek (R-21)', () => {
  it('shows nothing on card 1, and yesterday pooled from card 2', () => {
    expect(peekField(1)).toBeNull();
    const y = fieldsFor(4).openStop.places;
    expect(peekField(5)).toHaveLength(y.reduce((n, g) => n + g.length, 0));
  });

  it('the line is each group\'s average, and is null when a group is too small', () => {
    const rec = (peeked: boolean, points: number) => ({ peeked, points });
    const five = (peeked: boolean, pts: number[]) => pts.map((p) => rec(peeked, p));
    expect(peekLine([...five(true, [10, 20, 30, 40, 50]), ...five(false, [60, 60, 60, 61, 61])], { minGroup: 5 })).toEqual({ peekers: 30, rest: 60, peeked: 5, others: 5 });
    expect(peekLine([...five(true, [10, 20, 30, 40]), ...five(false, [60, 60, 60, 61, 61])], { minGroup: 5 })).toBeNull();
  });

  it('the simulated line counts you, and is steady for a card', () => {
    const a = simPeekLine(7, { peeked: true, points: 80 });
    expect(a).not.toBeNull();
    expect(simPeekLine(7, { peeked: true, points: 80 })).toEqual(a);
    expect(a!.peeked + a!.others).toBe(fieldsFor(7).openStop.places[0].length + 1);
    expect(simPeekLine(1)).toBeNull();
  });
});

describe('each event on 0 to 100 (R-20)', () => {
  it('Count: the share beaten on distance from the truth, ties half', () => {
    // truth 20. Field errors: 0, 2, 2, 5. You say 22 (error 2): beat the 5 (1), tie two (1), lose to the 0.
    expect(countScore(22, 20, [20, 18, 22, 25])).toBe(50);
    expect(countScore(20, 20, [20, 18, 22, 25])).toBe(Math.round((3.5 / 4) * 100));
    expect(countScore(20, 20, [])).toBe(50);
  });

  it('Repeat: banked beats shorter runs; a failed round pays nothing', () => {
    expect(repeatScore(5, 'banked', [3, 4, 5, 6])).toBe(Math.round((2.5 / 4) * 100));
    expect(repeatScore(5, 'failed', [3, 4, 5, 6])).toBe(0);
    expect(repeatScore(0, 'banked', [3, 4])).toBe(0);
    expect(repeatScore(9, 'finished', [])).toBe(50);
    expect(() => repeatScore(-1, 'banked', [3])).toThrow();
  });

  it('Sort: fewer pairs out wins, then time', () => {
    const r = (pairsOut: number, timeMs: number) => ({ order: [], pairsOut, timeMs }) as never;
    expect(sortScore(r(0, 5000), [r(0, 6000), r(1, 1000), r(0, 4000), r(0, 5000)])).toBe(Math.round((2.5 / 4) * 100));
  });

  it('a hair over the edge is still over it, and the window edge counts the same both ways', () => {
    const run = { runMs: 1000, ease: 0, overrun: 14 };
    const justOver = (100.02 / 114) * 1000; // the light at -0.02
    expect(lightAt(justOver, run)).toBeLessThan(0);
    expect(takeoffAt(justOver, run)).toBeLessThan(0);
    expect(jumpScore(takeoffAt(justOver, run), [1, 2])).toBe(0);
    expect(() => jumpScore(Number.NaN, [1])).toThrow();
    expect(() => countScore(20, 20, [Number.NaN])).toThrow();
    // review 1: a neighbour a hair outside the window is outside it for both
    const f = [0.04, 0.070000001, 0.5];
    const all = openStopScoresWithin(f, P);
    f.forEach((x, i) => expect(all[i]).toBeCloseTo(openStopScore(x, f.filter((_, j) => j !== i), P), 6));
  });

  it('the runway is span take-off units long: a take-off and its place on the runway convert both ways', () => {
    const run = { runMs: 1000, ease: 0, overrun: 14 };
    const p = { runMsMonday: 1, runMsStepPerDay: 0, runMsFloor: 1, runMsJitter: 0, ease: 0, overrun: 14, decimals: 1, span: 30 };
    // half way down the runway the light is at 43 of 100, which is 12.9 of the rule's 30 units
    expect(lightAt(500, run)).toBeCloseTo(43, 6);
    expect(takeoffAt(500, run, p)).toBe(12.9);
    expect(lightOf(12.9, p)).toBeCloseTo(43, 6);
    expect(lightOf(3, p)).toBeCloseTo(10, 6); // the simulated crowd's mean take-off: a tenth of the runway
  });

  it('Long jump: over the edge is 0; nearer the edge beats further back', () => {
    expect(jumpScore(-0.1, [1, 2, 3])).toBe(0);
    expect(jumpScore(1, [2, 3, -1, 1])).toBe(Math.round((3.5 / 4) * 100));
  });

  it('Long jump\'s light: starts at the back, reaches the edge, runs past it, never backwards', () => {
    for (const c of cards) {
      const run = jumpRun(c);
      expect(run.runMs).toBeGreaterThan(1000);
      expect(lightAt(0, run)).toBe(100);
      expect(lightAt(run.runMs, run)).toBeCloseTo(-run.overrun, 6);
      let last = 101;
      for (let t = 0; t <= run.runMs; t += run.runMs / 50) {
        const x = lightAt(t, run);
        expect(x).toBeLessThan(last);
        last = x;
      }
      expect(jumpRun(c)).toEqual(run);
    }
    const run = jumpRun(3);
    expect(takeoffAt(run.runMs, run)).toBeLessThan(0);
  });

  it('Hide and Seek is one event: the mean of its halves', () => {
    expect(hideSeekPoints(88, 48)).toBe(68);
    expect(hideSeekPoints(0, 1)).toBe(1);
    expect(() => hideSeekPoints(120, 0)).toThrow();
  });

  it('Pair as one pick: wrong is 0; right is the share beaten by time, a wrong tap beaten', () => {
    expect(pairPickScore(false, 1000, [2000, null])).toBe(0);
    expect(pairPickScore(true, 3000, [2000, null, 4000, 3000])).toBe(Math.round((2.5 / 4) * 100));
    expect(pairPickScore(true, 3000, [])).toBe(50);
    expect(() => pairPickScore(true, -1, [])).toThrow();
  });

  it('Pair\'s board: the lit shape and its twin are the identical two, and the field taps real shapes', () => {
    for (const c of cards) {
      const b = pairPickCard(c);
      expect(b.lit).not.toBe(b.twin);
      expect(b.shapes[b.lit]).toEqual(b.shapes[b.twin]);
      const f = pairField(c);
      expect(f.picks).toHaveLength(f.ms.length);
      f.picks.forEach((pick, i) => {
        expect(pick).not.toBe(b.lit);
        expect(pick >= 0 && pick < b.shapes.length).toBe(true);
        expect(pick === b.twin).toBe(f.ms[i] !== null);
      });
      expect(pairField(c)).toEqual(f);
    }
  });
});

describe('double or bank on 0 to 100 (ruling 11)', () => {
  it('the signed rule, whole: bank pays the base if right and 0 if wrong', () => {
    expect(dared(60, true, 'bank')).toBe(60);
    expect(dared(40, false, 'bank')).toBe(0);
    expect(dared(40, false, 'bank')).toBe(doubleOrBank(false, 40, 'bank'));
    expect(() => dared(Number.NaN, true, 'bank')).toThrow();
    expect(dared(60, true, 'double')).toBe(120);
    expect(dared(60, false, 'double')).toBe(-60);
    expect(dared(60, true, 'double')).toBe(doubleOrBank(true, 60, 'double'));
    expect(dared(60, false, 'double')).toBe(doubleOrBank(false, 60, 'double'));
  });

  it('what right means, step by step', () => {
    expect(rightFor('count', { exact: false, base: 50 })).toBe(true);
    expect(rightFor('count', { exact: true, base: 49 })).toBe(false);
    expect(rightFor('pair', { twin: true, base: 49 })).toBe(false); // found, but slower than most
    expect(rightFor('pair', { twin: true, base: 80 })).toBe(true);
    // Sort's right is all five in order, whatever the base (G-18 ruling 164)
    expect(rightFor('sort', { perfect: false, base: 70 })).toBe(false);
    expect(rightFor('sort', { perfect: true, base: 30 })).toBe(true);
    expect(() => rightFor('count', { exact: true })).toThrow();
    expect(rightFor('hideseek', { base: 50 })).toBe(true);
    expect(rightFor('hideseek', { base: 49 })).toBe(false);
    expect(() => rightFor('stop', {})).toThrow();
    expect(() => rightFor('hideseek', {})).toThrow();
    // one lever a day, on Pair (G-20 ruling 178, which moved it from Sort; G-18 ruling 163 had
    // moved it from Count); the rule and 'right' are kept for the other three
    expect(STEPS.filter((s) => doubles(s))).toEqual(['pair']);
    // the card's steps since G-20: Sort is off it, so naming it puts no lever on the card
    expect(STEPS.filter((s) => doubles(s, { doubleOn: ['count', 'hideseek', 'pair', 'sort'], minChances: 2, right: {}, halfAt: 50 }))).toEqual(['count', 'hideseek', 'pair']);
    expect(doubles('sort', { doubleOn: ['sort'], minChances: 2, right: {}, halfAt: 50 })).toBe(true);
  });
});

describe('the words under the number after the lever (G-17 ruling 124)', () => {
  it('one or two words beside the number (G-23 D4, ruling 246), the same on every step', () => {
    for (const step of ['count', 'pair', 'sort', 'hideseek'] as const) {
      expect(leverCaption(56, true, 'bank', step)).toBe('BANKED');
      expect(leverCaption(43, false, 'bank', step)).toBe('MISSED');
      expect(leverCaption(56, true, 'double', step)).toBe('DOUBLED');
      expect(leverCaption(43, false, 'double', step)).toBe('DOUBLE LOST');
    }
    expect(() => leverCaption(NaN, true, 'bank', 'pair')).toThrow();
  });

  it('what the lever asks follows what right means (ruling 164)', () => {
    expect(leverAsk('sort')).toEqual({ title: 'All in order?', sub: 'Right is all five in order.' });
    expect(leverAsk('count')).toEqual({ title: 'Sure of 50?', sub: 'Right is a score of 50 or more.' });
    expect(() => leverAsk('stop')).toThrow();
  });
});

describe('the stake: what a right answer pays today (G-19 ruling 171; on Pair, G-20 ruling 178)', () => {
  it('dared for Pair by hand: right bank P, right double 2P, wrong bank 0, wrong double -P', () => {
    // a made-up field of four blind taps: 2.0 s, a miss, 4.0 s, 3.0 s. Finding the twin at 3.0 s
    // beats the miss and the 4.0 s and ties the 3.0 s: 2.5 of 4, so P is 63 (pairStake)
    const field = [2000, null, 4000, 3000];
    expect(pairPickScore(true, 3000, field)).toBe(63);
    const P = stakeFor('pair', 63, 63);
    expect(P).toBe(63);
    expect(dared(63, true, 'bank', P)).toBe(63);
    expect(dared(63, true, 'double', P)).toBe(126);
    // the wrong shape at 3.0 s scores 0, and stakes the same P: what the twin would have paid
    const wrong = stakeFor('pair', 0, 63);
    expect(wrong).toBe(63);
    expect(dared(0, false, 'bank', wrong)).toBe(0);
    expect(dared(0, false, 'double', wrong)).toBe(-63);
    // the twin, but slow: at 4.5 s it beats only the miss, 25, under 50, so it is wrong; P is 25
    expect(pairPickScore(true, 4500, field)).toBe(25);
    expect(paidFor(25, false, 'double', stakeFor('pair', 25, 25))).toBe(-25);
    expect(paidFor(25, false, 'bank', stakeFor('pair', 25, 25))).toBe(0);
    // no lever: the base as it is, the stake ignored
    expect(paidFor(48, false, null, 90)).toBe(48);
    // through the signed rule and its multipliers, which are not changed
    expect(dared(48, false, 'double', 90)).toBe(doubleOrBank(false, 90, 'double'));
    expect(dared(90, true, 'double', 90)).toBe(doubleOrBank(true, 90, 'double'));
  });

  it('other kinds are unchanged: a step not named in dares.stake stakes its own base', () => {
    for (const step of ['count', 'sort', 'hideseek'] as const) {
      expect(stakeFor(step, 43, 90)).toBe(43);
      expect(stakeFor(step, 43, undefined)).toBe(43);
      expect(paidFor(43, false, 'double', stakeFor(step, 43, undefined))).toBe(-43);
      expect(paidFor(56, true, 'double', stakeFor(step, 56, undefined))).toBe(112);
    }
    // the stake defaults to the base, as signed
    expect(dared(60, false, 'double')).toBe(-60);
    expect(paidFor(60, false, 'double')).toBe(-60);
    // Pair must be told what the twin pays at your time; an unknown kind is refused
    expect(() => stakeFor('pair', 48, undefined)).toThrow();
    expect(() => stakeFor('count', 48, 90, { doubleOn: [], minChances: 2, right: {}, halfAt: 50, stake: { count: 'best' } })).toThrow();
  });

  it('the lever\'s four numbers come from the signed rule', () => {
    expect(leverOdds(90)).toEqual({ bankRight: 90, bankWrong: 0, doubleRight: 180, doubleWrong: -90 });
    expect(oddsLine(90)).toBe('Bank 90 or 0 · Double 180 or \u221290');
    expect(Object.is(leverOdds(0).doubleWrong, -0)).toBe(false);
  });

  it('with the stake fixed at P, doubling is an even bet: worth it exactly when more than half sure', () => {
    const ev = (p: number, c: 'bank' | 'double') => p * dared(90, true, c, 90) + (1 - p) * dared(30, false, c, 90);
    expect(ev(0.49, 'double')).toBeLessThan(ev(0.49, 'bank'));
    expect(ev(0.51, 'double')).toBeGreaterThan(ev(0.51, 'bank'));
    expect(ev(0.5, 'double')).toBeCloseTo(ev(0.5, 'bank'), 9);
  });
});

describe('no choice is always best (G-02b named check 2, for ruling 11)', () => {
  it('doubling pays more than banking exactly when you are more likely right than not', () => {
    const ev = (p: number, c: 'bank' | 'double') => p * dared(60, true, c) + (1 - p) * dared(60, false, c);
    expect(ev(0.4, 'double')).toBeLessThan(ev(0.4, 'bank'));
    expect(ev(0.6, 'double')).toBeGreaterThan(ev(0.6, 'bank'));
    expect(ev(0.5, 'double')).toBeCloseTo(ev(0.5, 'bank'), 9);
  });
});

describe('the day adds up (R-20)', () => {
  it('worked example: the day is the average of the games played (G-23 ruling 242); Hands and Hunch are sums', () => {
    const results = {
      stop: stepResult('stop', 62),
      count: stepResult('count', dared(70, rightFor('count', { base: 70 }), 'double'), { dares: { taken: 1, offered: 1, cameOff: 1 } }),
      repeat: stepResult('repeat', 0, { dares: { taken: 2, offered: 2, cameOff: 1 } }),
      hideseek: stepResult('hideseek', 41),
      // Find yourself is off the card since G-24 (ruling 260): a stored result for it is not counted
      find: stepResult('find', 99),
    };
    const d = dayScore(results);
    expect(d.hands).toBe(140);
    expect(d.hunch).toBe(62 + 41);
    // by hand: (62 + 140 + 0 + 41) / 4 = 60.75, so 61
    expect(d.points).toBe(61);
    expect(d.paid).toEqual({ stop: 62, count: 140, repeat: 0, hideseek: 41 });
    expect(d.dares).toEqual({ taken: 3, offered: 3, cameOff: 2 });
    // seven games of 50, 50, 50, 50, 86, 90, 70: 446 / 7 = 63.7, so 64
    const seven = Object.fromEntries(STEPS.map((s, i) => [s, stepResult(s, [50, 50, 50, 50, 86, 90, 70][i])]));
    expect(dayScore(seven).points).toBe(64);
  });

  it('a step lands in its own bucket; an extra Hunch is always Hunch', () => {
    for (const s of STEPS) {
      const r = stepResult(s, 40, { extraHunch: 2 });
      expect(r.hands).toBe(BUCKET[s] === 'hands' ? 40 : 0);
      expect(r.hunch).toBe(BUCKET[s] === 'hands' ? 2 : 42);
    }
    expect(() => stepResult('stop', Number.NaN)).toThrow();
  });

  it('an empty day is 0, and an abandoned step pays nothing, Find yourself too (ruling 241)', () => {
    expect(dayScore({}).points).toBe(0);
    expect(dayScore({ jump: abandonedStep('jump') }).paid).toEqual({ jump: 0 });
    expect(abandonedStep('find')).toEqual({ hands: 0, hunch: 0, abandoned: true });
  });

  it('the graph read rotates through its three forms; Select is all or nothing', () => {
    expect([1, 2, 3, 4].map((c) => readForm(c))).toEqual(['draw', 'select', 'adjust', 'draw']);
    expect(selectScore(true)).toBe(100);
    expect(selectScore(false)).toBe(0);
  });

  it('over 60 cards: the simulated field\'s day is in range, steady, and one row a player', () => {
    for (const c of cards) {
      const F = fieldDay(c);
      const n = fieldsFor(c).count.answers.length;
      expect(F.points).toHaveLength(n);
      // Find yourself is off the card since G-24 (ruling 260) but its numbers are still made: checked too
      for (const s of [...STEPS, 'find' as const]) {
        expect(F.paid[s]).toHaveLength(n);
        expect(F.base[s]).toHaveLength(n);
        // every game's number is 0 to 100 (ruling 241); the field takes no lever
        for (const v of F.paid[s]) expect(Number.isInteger(v) && v >= 0 && v <= 100).toBe(true);
        // a RANKED game's number is its base against the rest, ties half, a miss 0; any other is its base
        if (RANKED.has(s)) expect(F.paid[s]).toEqual(placesWithin(F.base[s]));
        else expect(F.paid[s]).toEqual(F.base[s].map((x) => Math.round(x)));
      }
      // the day is the average of the seven on the card, rounded (ruling 242; Find not counted)
      F.points.forEach((p, i) => expect(p).toBe(Math.round(STEPS.reduce((t, s) => t + F.paid[s][i], 0) / STEPS.length)));
      F.points.forEach((_, i) => expect(F.hands[i] + F.hunch[i]).toBe(STEPS.reduce((t, s) => t + F.paid[s][i], 0)));
      // the field's own Find (ruling 243): each one's truth is its day over the seven, and its base
      // 100 minus the gap of its guess from that
      F.before.forEach((t, i) => expect(t).toBeCloseTo(BEFORE_FIND.reduce((s, st) => s + F.paid[st][i], 0) / 7, 9));
      F.findGuesses.forEach((g, i) => expect(F.base.find[i]).toBe(100 - Math.abs(Math.round(g) - Math.round(F.before[i]))));
      expect(F.findGuesses).toHaveLength(n);
      for (const g of F.findGuesses) expect(g >= 0 && g <= 100).toBe(true);
    }
  }, 60_000);

  it('over 10 cards: placeOf of a crowd member\'s base is its own number within 1 (the ranked games; on the rest the number is the base)', () => {
    for (const c of cards.slice(0, 10)) {
      const F = fieldDay(c);
      for (const s of [...STEPS, 'find' as const]) {
        for (const i of [0, 37, 111, 250, 399]) {
          expect(Math.abs(placeOf(c, s, F.base[s][i]) - F.paid[s][i])).toBeLessThanOrEqual(1);
        }
      }
    }
  });

  it('placesWithin by hand: ties half, a miss 0', () => {
    // five players: 0 is a miss; 40, 40 tie; 70 beats three of the other four, 90 all four
    expect(placesWithin([0, 40, 40, 70, 90])).toEqual([0, 38, 38, 75, 100]);
  });

  it('a game\'s number (ruling 241): RANKED games against the field\'s bases, ties half; others are their base', () => {
    const F = fieldDay(9);
    const h = F.base.hideseek;
    expect(placeOf(9, 'hideseek', 50)).toBe(Math.round(((h.filter((v) => v < 50).length + h.filter((v) => v === 50).length / 2) / h.length) * 100));
    expect(placeOf(9, 'hideseek', 0)).toBe(0);
    expect(placeOf(9, 'ink', 1000)).toBe(100);
    expect(placeOf(9, 'jump', 62)).toBe(62);
    expect(placeOf(9, 'count', 37.4)).toBe(37);
    expect(() => placeOf(9, 'jump', NaN)).toThrow();
    expect([...RANKED].sort()).toEqual(['find', 'hideseek', 'ink']);
  });

  it('Find yourself\'s truth is your day over the seven before it, a game not played counting 0 (ruling 243)', () => {
    const day = { stop: stepResult('stop', 100), count: stepResult('count', 100), repeat: stepResult('repeat', 100) };
    // by hand: 300 over seven is 42.9, so 43; Find's own number is left out
    expect(dayBeforeFind(day)).toBe(43);
    expect(dayBeforeFind({ ...day, find: stepResult('find', 60) })).toBe(43);
    expect(dayBeforeFind(Object.fromEntries(BEFORE_FIND.map((s) => [s, stepResult(s, 80)])))).toBe(80);
    expect(dayBeforeFind({})).toBe(0);
    // held to 0 to 100: six games at 100 and a doubled Pair at 200 is 800 / 7 = 114, so 100; a lost
    // double alone is below 0, so 0
    expect(dayBeforeFind({ ...Object.fromEntries(BEFORE_FIND.map((s) => [s, stepResult(s, 100)])), pair: stepResult('pair', 200) })).toBe(100);
    expect(dayBeforeFind({ pair: stepResult('pair', -90) })).toBe(0);
    expect(findBaseOf(70, 55)).toBe(85);
    expect(findBaseOf(40, 55)).toBe(85);
    expect(findBaseOf(55, 55)).toBe(100);
  });

  it('the day\'s record is the score and its word, and is the same twice', () => {
    const results = { stop: stepResult('stop', 62), count: stepResult('count', 140, { dares: { taken: 1, offered: 1, cameOff: 1 } }) };
    const rec = dayRecord(12, results);
    expect(rec.score.points).toBe(101);
    expect(Object.keys(rec).sort()).toEqual(['card', 'personality', 'score', 'simulated']);
    expect(rec.personality).toBeNull();
    expect(dayRecord(12, results)).toEqual(rec);
  });

  it('the personality word needs two chances (G-18 ruling 161), and comes from the day\'s dares', () => {
    // one chance: Repeat missed in its first round, so only the lever was offered
    expect(dayPersonality(5, { taken: 1, offered: 1, cameOff: 1 })).toBeNull();
    expect(dayPersonality(5, { taken: 0, offered: 0, cameOff: 0 })).toBeNull();
    // two: the lever, and one bank-or-go-on (banked after round 1)
    expect(dayPersonality(5, { taken: 0, offered: 2, cameOff: 0 })!.word).toBe('Careful');
    expect(dayPersonality(5, { taken: 2, offered: 2, cameOff: 1 })!.word).toBe('Bold');
    // three: the lever, and going on after rounds 1 and 2
    expect(dayPersonality(5, { taken: 3, offered: 3, cameOff: 3 })!.word).toBe('Bold');
    expect(dayPersonality(5, { taken: 0, offered: 3, cameOff: 0 })!.word).toBe('Careful');
    const p = dayPersonality(5, { taken: 1, offered: 3, cameOff: 1 })!;
    expect(p.you).toEqual({ acts: 1, chances: 3, right: 1 });
    // four: the most a day offers since G-19 ruling 172 (the lever and three go-ons)
    expect(dayPersonality(5, { taken: 4, offered: 4, cameOff: 4 })!.word).toBe('Bold');
    expect(dayPersonality(5, { taken: 0, offered: 4, cameOff: 0 })!.word).toBe('Careful');
    expect(p.most.acts).toBeGreaterThanOrEqual(0);
    expect(p.most.acts).toBeLessThanOrEqual(4);
  });
  it('the simulated field is offered what a day offers: one lever and Repeat\'s three go-ons (G-19 ruling 172)', () => {
    for (const card of [2, 5, 43]) {
      const t = fieldDay(card).tallies;
      expect(t.every((x) => x.chances === 4 && x.acts >= 0 && x.acts <= 4 && x.right <= x.acts)).toBe(true);
    }
  });
  it('a step with no lever pays its 0-to-100 score as it is, and tallies no dare', () => {
    const d = dayScore({ count: stepResult('count', 37), pair: stepResult('pair', 81), hideseek: stepResult('hideseek', 44) });
    expect(d.paid).toEqual({ count: 37, pair: 81, hideseek: 44 });
    expect(d.dares).toEqual({ taken: 0, offered: 0, cameOff: 0 });
    expect(PLAIN_CAPTION).toBe('IN 100');
    // by hand: no lever pays the base whether or not it is "right"; a lever pays the signed rule
    expect(paidFor(42, false, null)).toBe(42);
    expect(paidFor(81, true, null)).toBe(81);
    expect(paidFor(0, false, null)).toBe(0);
    expect(paidFor(42, false, 'bank')).toBe(0);
    expect(paidFor(42, false, 'double')).toBe(-42);
    expect(paidFor(81, true, 'bank')).toBe(81);
    expect(paidFor(81, true, 'double')).toBe(162);
    // a lost double of nothing (Sort backwards, doubled) is 0, never -0 (review of 3b8cfc7, 4)
    expect(Object.is(paidFor(0, false, 'double'), 0)).toBe(true);
    expect(() => paidFor(NaN, true, null)).toThrow();
  });
});

describe('the run: one attempt, in order', () => {
  it('walks the seven steps, then the scorecard', () => {
    const steps: Record<string, unknown> = {};
    for (const s of STEPS) {
      expect(nextMove(steps, false).screen).toBe(s);
      steps[s] = stepResult(s, 10);
    }
    expect(nextMove(steps, false).screen).toBe('scorecard');
    expect(Object.keys(resultsOf(steps))).toEqual([...STEPS]);
  });

  it('a step left after it started counts as played, pays nothing, and the player is told', () => {
    const m = nextMove({ stop: stepResult('stop', 50), 'count:started': true }, false);
    expect(m.screen).toBe('repeat');
    expect(m.record).toEqual([['count', abandonedStep('count')]]);
    expect(m.notice).toBe('You left Count before it finished, so it counts as played.');
    // two are joined by "and"; three or more by commas and one "and"
    expect(nextMove({ 'stop:started': true, 'count:started': true }, false).notice).toBe('You left Stop and Count before it finished, so it counts as played.');
    expect(nextMove({ 'stop:started': true, 'count:started': true, 'repeat:started': true }, false).notice).toBe('You left Stop, Count and Repeat before it finished, so it counts as played.');
  });

  it('a finished card opens on its scorecard and cannot be replayed', () => {
    expect(nextMove({ day: {} }, true).screen).toBe('scorecard');
    expect(nextMove({}, true).screen).toBe('home');
    const store = new AttemptStore(new MemoryKV());
    expect(store.record(3, 'stop', stepResult('stop', 50))).toBe(true);
    expect(store.record(3, 'stop', stepResult('stop', 99))).toBe(false);
    expect((store.load(3).steps.stop as { hunch: number }).hunch).toBe(50);
  });
});
