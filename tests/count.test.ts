// G-08: Count's own helpers (src/lib/rules/for-count.ts). Worked examples by hand, and over 60
// cards: the same output twice, in range, and equal to what the rules return for the same play.
import { describe, expect, it } from 'vitest';
import { countParams } from '../src/lib/config';
import { generateCount } from '../src/lib/events/count';
import { values } from '../src/lib/rules/field';
import { fieldsFor } from '../src/lib/rules/fields';
import { countDay, countFinal, countOutcome, crowdOff, hill, meetRail, RAIL_SLOTS, railNumbers, revealRail } from '../src/lib/rules/for-count';
import { dared, doubles, rightFor, stepResult } from '../src/lib/rules/for-day';
import { countScore } from '../src/lib/rules/for-events';
import { countPeak, meetHunch, numberDistance } from '../src/lib/rules/read';

const cards = Array.from({ length: 60 }, (_, i) => i + 1);
const rising = (xs: number[]) => xs.every((x, i) => i === 0 || x > xs[i - 1]);

describe('the rail laid straight: 13 numbers that hold yours and the crowd\'s', () => {
  it('worked example: the picked page, you 23 and the crowd 27, is 19 to 31', () => {
    // the middle of 23 and 27 is 25; six either side
    expect(railNumbers([23, 27], 60)).toEqual([19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31]);
  });

  it('never below 0 and never past the top of the rail', () => {
    expect(railNumbers([2, 4], 60)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    expect(railNumbers([58, 60], 60)).toEqual([48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60]);
    expect(railNumbers([7], 60)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]);
  });

  it('exactly 12 apart: one at each end', () => {
    expect(railNumbers([10, 22], 60)).toEqual([10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22]);
  });

  it('further apart than 12: the ends are the two numbers and the rest are spread between', () => {
    // 12 to 48 is 36, so each bulb is 3
    expect(railNumbers([48, 12], 60)).toEqual([12, 15, 18, 21, 24, 27, 30, 33, 36, 39, 42, 45, 48]);
    // 12, 13 and 50: 13 takes the bulb next to 12, and 13 to 50 is spread over the other eleven
    const r = railNumbers([12, 13, 50], 60);
    expect(r.slice(0, 2)).toEqual([12, 13]);
    expect(r[12]).toBe(50);
    expect(rising(r)).toBe(true);
  });

  it('refuses none, more than three, and numbers that are not whole or are below 0', () => {
    expect(() => railNumbers([], 60)).toThrow();
    expect(() => railNumbers([1, 2, 3, 4], 60)).toThrow();
    expect(() => railNumbers([1.5], 60)).toThrow();
    expect(() => railNumbers([-1, 4], 60)).toThrow();
  });

  it('every pair and every three on a rail of 0 to 60: 13 rising whole numbers that hold them', () => {
    for (let a = 0; a <= 60; a++) {
      for (let b = 0; b <= 60; b++) {
        for (const c of [a, 0, 7, 30, 59, 60, b + 1 <= 60 ? b + 1 : b]) {
          const r = railNumbers([a, b, c], 60);
          expect(r).toHaveLength(RAIL_SLOTS);
          expect(rising(r)).toBe(true);
          expect(r.every((x) => Number.isInteger(x) && x >= 0 && x <= 60)).toBe(true);
          for (const v of [a, b, c]) expect(r).toContain(v);
        }
      }
    }
  });
});

describe('the crowd\'s hill under the rail', () => {
  it('worked example: counts by number, the tallest column eight cards', () => {
    const numbers = [19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31];
    // 16 at 27, 8 at 26, 1 at 23, 1 at 40 (off the rail, not shown)
    const answers = [...Array(16).fill(27), ...Array(8).fill(26), 23, 40];
    // 27: 8 cards. 26: 8/16 x 8 = 4. 23: 1/16 x 8 = 0.5, never less than one card
    expect(hill(answers, numbers)).toEqual([0, 0, 0, 0, 1, 0, 0, 4, 8, 0, 0, 0, 0]);
  });

  it('on a spread rail an answer stands under the nearest number', () => {
    const numbers = [12, 15, 18, 21, 24, 27, 30, 33, 36, 39, 42, 45, 48];
    // 13 is nearest 12; 14 is nearest 15; 49 is off the end
    expect(hill([13, 14, 14, 49], numbers, 8)).toEqual([4, 8, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
  });

  it('a tie goes under the lower number', () => {
    // 11 is as near 10 as 12
    expect(hill([11], [10, 12, 14])).toEqual([8, 0, 0]);
  });

  it('an empty field is an empty house', () => {
    expect(hill([], [1, 2, 3])).toEqual([0, 0, 0]);
  });
});

describe('Count\'s result is the rules\'', () => {
  it('the truth is the signed game\'s target, and the crowd is the hill\'s peak', () => {
    for (const card of cards) {
      const d = countDay(card);
      expect(d.truth).toBe(generateCount(card).target);
      expect(d.truth).toBe(fieldsFor(card).count.truth);
      expect(d.crowd).toBe(countPeak(values(fieldsFor(card).count.answers)));
      expect(d.max).toBe(countParams().guessMax);
      expect(d.truth).toBeLessThanOrEqual(d.max);
    }
  });

  it('worked example, card 43: the truth is 14 and the crowd says 12', () => {
    const d = countDay(43);
    expect([d.truth, d.crowd]).toEqual([14, 12]);
    // countScore is the share of the field beaten on distance, ties half: 94 for 14, 50 for 12, 9 for 9
    expect([countScore(14, 14, d.answers), countScore(12, 14, d.answers), countScore(9, 14, d.answers)]).toEqual([94, 50, 9]);
    // you said 14, kept it against the crowd's 12, and doubled. 94 is 50 or more, so right: twice
    // the base. Keeping the closer number is the signed +2 Hunch
    const a = countOutcome(43, 14, 'keep', 'double');
    expect(a.play).toEqual({ blind: 14, crowd: 12, final: 14, kept: true, choice: 'double', truth: 14 });
    expect([a.base, a.right, a.points, a.hunch]).toEqual([94, true, 188, 2]);
    expect(a.result).toEqual({ hands: 188, hunch: 2, dares: { taken: 1, offered: 1, cameOff: 1 }, play: a.play });
    // you said 14 and switched to the crowd's 12, then banked: 50 is right, so the base whole;
    // switching is 0 Hunch as signed
    const b = countOutcome(43, 14, 'switch', 'bank');
    expect(b.play).toEqual({ blind: 14, crowd: 12, final: 12, kept: false, choice: 'bank', truth: 14 });
    expect([b.base, b.right, b.points, b.hunch]).toEqual([50, true, 50, 0]);
    expect(b.result).toEqual({ hands: 50, hunch: 0, dares: { taken: 0, offered: 1, cameOff: 0 }, play: b.play });
    // you said 9 and kept it (further than the crowd): 9 is under 50, so wrong. Banked pays 0;
    // doubled costs the base. Either way -1 Hunch
    const c = countOutcome(43, 9, 'keep', 'bank');
    expect([c.base, c.right, c.points, c.hunch]).toEqual([9, false, 0, -1]);
    expect(c.result).toEqual({ hands: 0, hunch: -1, dares: { taken: 0, offered: 1, cameOff: 0 }, play: c.play });
    const c2 = countOutcome(43, 9, 'keep', 'double');
    expect([c2.base, c2.right, c2.points, c2.hunch]).toEqual([9, false, -9, -1]);
    expect(c2.result.dares).toEqual({ taken: 1, offered: 1, cameOff: 0 });
    // you said what the crowd said: nothing to meet, whatever is passed
    const e = countOutcome(43, 12, 'switch', 'bank');
    expect(e.play).toEqual({ blind: 12, crowd: 12, final: 12, kept: true, choice: 'bank', truth: 14 });
    expect([e.points, e.hunch]).toEqual([50, 0]);
  });

  it('with no lever (G-18 ruling 163: the one lever is on Sort), Count pays its score as it is', () => {
    expect(doubles('count')).toBe(false);
    // card 43 again, by hand: 14 kept pays its 94 whole; 9 kept pays its 9 (a bank paid 0, a
    // double cost 9); 12 switched to pays its 50. Keep or switch's Hunch is as before
    const a = countOutcome(43, 14, 'keep', null);
    expect(a.play).toEqual({ blind: 14, crowd: 12, final: 14, kept: true, choice: null, truth: 14 });
    expect([a.base, a.points, a.hunch]).toEqual([94, 94, 2]);
    expect(a.result).toEqual({ hands: 94, hunch: 2, play: a.play });
    const c = countOutcome(43, 9, 'keep', null);
    expect([c.base, c.points, c.hunch]).toEqual([9, 9, -1]);
    expect(c.result).toEqual({ hands: 9, hunch: -1, play: c.play });
    expect(countOutcome(43, 14, 'switch', null).result).toEqual({ hands: 50, hunch: 0, play: { blind: 14, crowd: 12, final: 12, kept: false, choice: null, truth: 14 } });
    // over 60 cards: the base, whole, no dare, and never -0
    for (const card of cards) {
      const d = countDay(card);
      for (const blind of [0, d.truth, d.crowd ?? 0, Math.min(d.max, d.truth + 3), d.max]) for (const meet of ['keep', 'switch'] as const) {
        const o = countOutcome(card, blind, meet, null);
        const final = d.crowd === null || d.crowd === blind || meet === 'keep' ? blind : d.crowd;
        expect(o.base).toBe(countScore(final, d.truth, d.answers));
        expect(o.points).toBe(o.base);
        expect(o.result.dares).toBeUndefined();
        expect(o.result.hands).toBe(o.base);
        expect(Object.is(o.points, -0)).toBe(false);
      }
    }
  });

  it('your number after meeting the crowd', () => {
    const day = { truth: 14, crowd: 12, answers: [], max: 60 };
    expect(countFinal(day, 14, 'keep')).toEqual({ agreed: false, kept: true, final: 14 });
    expect(countFinal(day, 14, 'switch')).toEqual({ agreed: false, kept: false, final: 12 });
    expect(countFinal(day, 12, 'switch')).toEqual({ agreed: true, kept: true, final: 12 });
    // no crowd: nothing to switch to
    expect(countFinal({ ...day, crowd: null }, 14, 'switch')).toEqual({ agreed: true, kept: true, final: 14 });
  });

  it('the reveal keeps the rail you met the crowd on when the truth is on it', () => {
    const play = { blind: 14, crowd: 12, final: 14, kept: true, choice: 'bank' as const, truth: 14 };
    // 14 and 12: the middle is 13, so 7 to 19, and 14 is on it
    expect(revealRail(play, 60)).toEqual([7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19]);
    // the truth off that rail (25): laid again to hold 12, 14 and 25. They span 13, one more than
    // the rail has room for: 12 and 25 are the ends, 14 keeps its place two along, and 14 to 25
    // is spread over the other ten steps (1.1 each, rounded), which skips 19
    expect(revealRail({ ...play, truth: 25 }, 60)).toEqual([12, 13, 14, 15, 16, 17, 18, 20, 21, 22, 23, 24, 25]);
    // you switched, so only the crowd's number and the truth must show: 12 and 30 are the ends
    // 18 apart over 12 steps is 1.5 each, rounded
    expect(revealRail({ ...play, final: 12, kept: false, truth: 30 }, 60)).toEqual([12, 14, 15, 17, 18, 20, 21, 23, 24, 26, 27, 29, 30]);
    // no crowd: your number and the truth
    expect(revealRail({ ...play, crowd: null, truth: 16 }, 60)).toEqual([9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21]);
  });

  it('over 60 cards: the same twice, in range, and equal to the rules called directly', () => {
    for (const card of cards) {
      const d = countDay(card);
      for (const blind of [0, d.truth, d.crowd ?? 0, Math.min(d.max, d.truth + 3), d.max]) {
        for (const meet of ['keep', 'switch'] as const) {
          for (const choice of ['bank', 'double'] as const) {
            const o = countOutcome(card, blind, meet, choice);
            expect(countOutcome(card, blind, meet, choice)).toEqual(o);
            const agreed = d.crowd === null || d.crowd === blind;
            const final = agreed || meet === 'keep' ? blind : (d.crowd as number);
            // what the lever pays, written out from G-06 ruling 11 and not through dared
            const pays = (b: number) => (choice === 'bank' ? (b >= 50 ? b : 0) : b >= 50 ? 2 * b : b === 0 ? 0 : -b);
            const base = countScore(final, d.truth, d.answers);
            const right = rightFor('count', { exact: final === d.truth, base });
            expect(right).toBe(base >= 50);
            const hunch = agreed ? 0 : meetHunch(blind, d.crowd as number, meet, d.truth, numberDistance);
            expect(o.base).toBe(base);
            expect(o.points).toBe(dared(base, right, choice) + 0);
            expect(o.points).toBe(pays(base));
            expect(o.hunch).toBe(hunch);
            expect(o.result).toEqual(stepResult('count', o.points, { extraHunch: hunch, dares: { taken: choice === 'double' ? 1 : 0, offered: 1, cameOff: choice === 'double' && right ? 1 : 0 }, play: o.play }));
            expect(o.base).toBeGreaterThanOrEqual(0);
            expect(o.base).toBeLessThanOrEqual(100);
            expect(o.points).toBeGreaterThanOrEqual(-100);
            expect(o.points).toBeLessThanOrEqual(200);
            expect(Object.is(o.points, -0)).toBe(false);
            // the rails hold what they must, and the meeting's rail is not moved by the truth
            const reveal = revealRail(o.play);
            expect(reveal).toHaveLength(RAIL_SLOTS);
            for (const v of [o.play.final, o.play.truth, ...(d.crowd === null ? [] : [d.crowd])]) expect(reveal).toContain(v);
            if (!agreed) {
              const m = meetRail(blind, d.crowd as number);
              for (const v of [blind, d.crowd as number]) expect(m).toContain(v);
              if (m.includes(d.truth)) expect(reveal).toEqual(m);
            }
            const h = hill(d.answers, reveal);
            expect(h.every((x) => Number.isInteger(x) && x >= 0 && x <= 8)).toBe(true);
          }
        }
      }
    }
  });

  it('a number off the rail is refused', () => {
    expect(() => countOutcome(43, -1, 'keep', 'bank')).toThrow();
    expect(() => countOutcome(43, 61, 'keep', 'bank')).toThrow();
    expect(() => countOutcome(43, 2.5, 'keep', 'bank')).toThrow();
  });

  it('how far off the crowd was: over is above 0', () => {
    expect(crowdOff(27, 23)).toBe(4);
    expect(crowdOff(12, 14)).toBe(-2);
  });
});
