// G-08: Count's own helpers (src/lib/rules/for-count.ts). Worked examples by hand, and over 60
// cards: the same output twice, in range, and equal to what the rules return for the same play.
import { describe, expect, it } from 'vitest';
import { countParams } from '../src/lib/config';
import { generateCount } from '../src/lib/events/count';
import { values } from '../src/lib/rules/field';
import { fieldsFor } from '../src/lib/rules/fields';
import { countDay, countFinal, countOffer, countOutcome, crowdOff, hill, meetRail, meetTitle, mostSaid, RAIL_SLOTS, railNumbers, revealRail } from '../src/lib/rules/for-count';
import { dared, doubles, placeOf, rightFor, stepResult } from '../src/lib/rules/for-day';
import { countScore } from '../src/lib/rules/for-events';
import { countPeak } from '../src/lib/rules/read';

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

  it('worked example, card 43: the truth is 23 and the crowd says 19', () => {
    // G-23 made Count harder again (24 figures on a Monday, 5 more a day, crossing faster; ruling
    // 237), so card 43's numbers moved: of 400 answers 19 has 43, 21 has 36, 23 has 31
    const d = countDay(43);
    expect([d.truth, d.crowd]).toEqual([23, 19]);
    expect([19, 21, 23].map((v) => d.answers.filter((a) => a === v).length)).toEqual([43, 36, 31]);
    // countScore is the share of the field beaten on distance, ties half: 96 for 23, 49 for 19, 37 for 18
    expect([countScore(23, 23, d.answers), countScore(19, 23, d.answers), countScore(18, 23, d.answers)]).toEqual([96, 49, 37]);
    // G-23 ruling 241: the number is how many in 100 of the crowd the base beats. Count's base is
    // already that share, so the number is the base: 96 beats 369 of 400 and ties 31, so 96
    expect([placeOf(43, 'count', 96), placeOf(43, 'count', 49), placeOf(43, 'count', 37)]).toEqual([96, 49, 37]);
    // you said 23, kept it against the crowd's 19, and doubled. 96 is 50 or more, so right: twice
    // the number. Keep or switch pays no Hunch since ruling 245
    const a = countOutcome(43, 23, 'keep', 'double');
    expect(a.play).toEqual({ blind: 23, crowd: 19, offer: 19, final: 23, kept: true, choice: 'double', truth: 23 });
    expect([a.base, a.place, a.right, a.points, a.hunch]).toEqual([96, 96, true, 192, 0]);
    expect(a.result).toEqual({ hands: 192, hunch: 0, dares: { taken: 1, offered: 1, cameOff: 1 }, play: a.play });
    // you said 23 and switched to the crowd's 19, then banked: 49 is under 50, so wrong, and a
    // wrong bank pays 0
    const b = countOutcome(43, 23, 'switch', 'bank');
    expect(b.play).toEqual({ blind: 23, crowd: 19, offer: 19, final: 19, kept: false, choice: 'bank', truth: 23 });
    expect([b.base, b.right, b.points, b.hunch]).toEqual([49, false, 0, 0]);
    expect(b.result).toEqual({ hands: 0, hunch: 0, dares: { taken: 0, offered: 1, cameOff: 0 }, play: b.play });
    // you said 18 and kept it (further than the crowd): 37 is under 50, so wrong. Banked pays 0;
    // doubled costs the number
    const c = countOutcome(43, 18, 'keep', 'bank');
    expect([c.base, c.right, c.points, c.hunch]).toEqual([37, false, 0, 0]);
    expect(c.result).toEqual({ hands: 0, hunch: 0, dares: { taken: 0, offered: 1, cameOff: 0 }, play: c.play });
    const c2 = countOutcome(43, 18, 'keep', 'double');
    expect([c2.base, c2.right, c2.points, c2.hunch]).toEqual([37, false, -37, 0]);
    expect(c2.result.dares).toEqual({ taken: 1, offered: 1, cameOff: 0 });
    // you said what the crowd said: Switch offers the next most said, 21 (36 of 400; 19 has 43):
    // switching to it is 21 (G-19 ruling 170), which beats 73 in 100, so right, and banked
    // pays 73
    const e = countOutcome(43, 19, 'switch', 'bank');
    expect(e.play).toEqual({ blind: 19, crowd: 19, offer: 21, final: 21, kept: false, choice: 'bank', truth: 23 });
    expect([e.hunch, e.points]).toEqual([0, 73]);
  });

  it('with no lever (G-20 ruling 178: the one lever is on Pair), Count pays its score as it is', () => {
    expect(doubles('count')).toBe(false);
    // card 43 again, by hand: 23 kept pays its 96 whole; 18 kept pays its 37 (a bank paid 0, a
    // double cost 37); 19 switched to pays its 49. No Hunch for keep or switch (ruling 245)
    const a = countOutcome(43, 23, 'keep', null);
    expect(a.play).toEqual({ blind: 23, crowd: 19, offer: 19, final: 23, kept: true, choice: null, truth: 23 });
    expect([a.base, a.points, a.hunch]).toEqual([96, 96, 0]);
    expect(a.result).toEqual({ hands: 96, hunch: 0, play: a.play });
    const c = countOutcome(43, 18, 'keep', null);
    expect([c.base, c.points, c.hunch]).toEqual([37, 37, 0]);
    expect(c.result).toEqual({ hands: 37, hunch: 0, play: c.play });
    expect(countOutcome(43, 23, 'switch', null).result).toEqual({ hands: 49, hunch: 0, play: { blind: 23, crowd: 19, offer: 19, final: 19, kept: false, choice: null, truth: 23 } });
    // over 60 cards: the base, whole, no dare, and never -0
    for (const card of cards) {
      const d = countDay(card);
      for (const blind of [0, d.truth, d.crowd ?? 0, Math.min(d.max, d.truth + 3), d.max]) for (const meet of ['keep', 'switch'] as const) {
        const o = countOutcome(card, blind, meet, null);
        const offer = d.crowd === null ? null : d.crowd !== blind ? d.crowd : countPeak(d.answers.filter((a) => a !== blind)) ?? null;
        const final = offer === null || meet === 'keep' ? blind : offer;
        expect(o.base).toBe(countScore(final, d.truth, d.answers));
        expect(o.place).toBe(placeOf(card, 'count', o.base));
        expect(o.points).toBe(o.place);
        expect(o.result.dares).toBeUndefined();
        expect(o.result.hands).toBe(o.place);
        expect(Object.is(o.points, -0)).toBe(false);
      }
    }
  });

  it('your number after meeting the crowd', () => {
    // 12 said three times, 11 and 13 twice each, 20 once: the peak is 12. Without 12, 11 and 13
    // tie on two; the median of what is left (11 11 13 13 20) is 13, so 13
    const day = { truth: 14, crowd: 12, answers: [12, 12, 12, 11, 11, 13, 13, 20], max: 60 };
    expect(countFinal(day, 14, 'keep')).toEqual({ agreed: false, offer: 12, kept: true, final: 14 });
    expect(countFinal(day, 14, 'switch')).toEqual({ agreed: false, offer: 12, kept: false, final: 12 });
    // the crowd says yours: Switch offers the next most said (G-19 ruling 170)
    expect(countFinal(day, 12, 'switch')).toEqual({ agreed: true, offer: 13, kept: false, final: 13 });
    expect(countFinal(day, 12, 'keep')).toEqual({ agreed: true, offer: 13, kept: true, final: 12 });
    // everyone said yours: nothing to switch to
    expect(countFinal({ ...day, answers: [12, 12] }, 12, 'switch')).toEqual({ agreed: true, offer: null, kept: true, final: 12 });
    // no crowd: nothing to switch to, and nothing changes
    expect(countFinal({ ...day, crowd: null, answers: [] }, 14, 'switch')).toEqual({ agreed: false, offer: null, kept: true, final: 14 });
  });

  it('G-19 ruling 170, by hand: card 45, where the crowd says 17 too, still meets the crowd', () => {
    // card 45 (G-23's harder Count): truth 19; of 400 answers 17 has 43, 18 has 35, 19 has 43.
    // 17 and 19 tie and the crowd's answer is 17. Say 17: the crowd says 17 too, and Switch offers 19
    const d = countDay(45);
    expect([d.truth, d.crowd, d.answers.length]).toEqual([19, 17, 400]);
    expect([17, 18, 19].map((v) => d.answers.filter((a) => a === v).length)).toEqual([43, 35, 43]);
    expect(countOffer(d, 17)).toBe(19);
    // keep 17: countScore(17) is 65, and its number 65; no Hunch since ruling 245
    const k = countOutcome(45, 17, 'keep', null);
    expect(k.play).toEqual({ blind: 17, crowd: 17, offer: 19, final: 17, kept: true, choice: null, truth: 19 });
    expect([k.points, k.hunch]).toEqual([65, 0]);
    // switch to 19: the truth, 19's score and number, 95
    const s = countOutcome(45, 17, 'switch', null);
    expect(s.play).toEqual({ blind: 17, crowd: 17, offer: 19, final: 19, kept: false, choice: null, truth: 19 });
    expect([s.points, s.hunch]).toEqual([95, 0]);
    // the reveal's rail is the one met on: 17 and 19
    expect(revealRail(s.play, 60)).toEqual(meetRail(17, 19, 60));
  });

  it('over 60 cards, every play meets the crowd: an offer on any number the field has', () => {
    for (const card of cards) {
      const d = countDay(card);
      expect(d.crowd).not.toBeNull();
      for (const blind of new Set([0, d.truth, d.crowd as number, d.max])) {
        const offer = countOffer(d, blind);
        expect(offer).not.toBeNull();
        expect(offer).not.toBe(blind);
        if (blind === d.crowd) {
          // the next most said: no answer but yours is said more often
          const said = (v: number) => d.answers.filter((a) => a === v).length;
          expect(d.answers.filter((a) => a !== blind).every((a) => said(a) <= said(offer as number))).toBe(true);
        } else expect(offer).toBe(d.crowd);
      }
    }
  });

  it('the reveal keeps the rail you met the crowd on when the truth is on it', () => {
    const play = { blind: 14, crowd: 12, offer: 12, final: 14, kept: true, choice: 'bank' as const, truth: 14 };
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
            const offer = countOffer(d, blind);
            const final = offer === null || meet === 'keep' ? blind : offer;
            // what the lever pays, written out from G-06 ruling 11 and not through dared
            const pays = (b: number) => (choice === 'bank' ? (b >= 50 ? b : 0) : b >= 50 ? 2 * b : b === 0 ? 0 : -b);
            const base = countScore(final, d.truth, d.answers);
            // ruling 241: the lever works on the number, how many in 100 the base beats
            const place = base > 0 ? placeOf(card, 'count', base) : 0;
            const right = rightFor('count', { exact: final === d.truth, base: place });
            expect(right).toBe(place >= 50);
            expect(o.base).toBe(base);
            expect(o.place).toBe(place);
            expect(o.points).toBe(dared(place, right, choice) + 0);
            expect(o.points).toBe(pays(place));
            expect(o.hunch).toBe(0); // ruling 245
            expect(o.result).toEqual(stepResult('count', o.points, { dares: { taken: choice === 'double' ? 1 : 0, offered: 1, cameOff: choice === 'double' && right ? 1 : 0 }, play: o.play }));
            expect(o.base).toBeGreaterThanOrEqual(0);
            expect(o.base).toBeLessThanOrEqual(100);
            expect(o.points).toBeGreaterThanOrEqual(-100);
            expect(o.points).toBeLessThanOrEqual(200);
            expect(Object.is(o.points, -0)).toBe(false);
            // the rails hold what they must, and the meeting's rail is not moved by the truth
            const reveal = revealRail(o.play);
            expect(reveal).toHaveLength(RAIL_SLOTS);
            for (const v of [o.play.final, o.play.truth, ...(d.crowd === null ? [] : [d.crowd])]) expect(reveal).toContain(v);
            if (offer !== null) {
              const m = meetRail(blind, offer);
              for (const v of [blind, offer]) expect(m).toContain(v);
              if (m.includes(d.truth) && m.includes(d.crowd as number)) expect(reveal).toEqual(m);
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

describe('harder again (G-23 ruling 237, his "more people, faster"): more figures, quicker, and the crowd within 1 less often', () => {
  it('the params by hand: 24 figures on a Monday, 5 more a day, so 54 on a Sunday; crossing 2.0 s on a Monday, 0.15 s quicker a day', () => {
    const p = countParams();
    expect([p.totalMonday, p.totalStepPerDay, p.crossMsMonday, p.crossMsStepPerDay, p.targetMax]).toEqual([24, 5, 2000, -150, 36]);
    // what did not move: the look, the lanes, the lit share
    expect([p.showMs, p.lanes, p.targetShareFrom, p.targetShareTo]).toEqual([4000, 4, 0.3, 0.6]);
    const want = [24, 29, 34, 39, 44, 49, 54]; // Monday to Sunday
    const cross = [2000, 1850, 1700, 1550, 1400, 1250, 1100];
    for (const c of cards) {
      const g = generateCount(c);
      expect(g.figures.length).toBe(want[g.step]);
      for (const f of g.figures) expect(Math.abs(f.crossMs - cross[g.step])).toBeLessThanOrEqual(cross[g.step] * p.laneSpeedJitter + 1);
      expect(g.target).toBeLessThanOrEqual(p.targetMax);
    }
  });

  it('over 60 cards: the crowd within 1 of the truth, by weekday, is a fifth to two fifths under G-20 C', () => {
    // G-20 C's crowd on cards 1 to 60 (18 figures and 4 more a day, crossing 2.4 s): Mon 63, Tue 57,
    // Wed 55, Thu 47, Fri 47, Sat 39, Sun 33 in 100. G-23's: 50, 45, 40, 34, 32, 27, 22
    const before = [63.1, 56.5, 54.9, 46.7, 47.4, 39.3, 33.2];
    const by: number[][] = Array.from({ length: 7 }, () => []);
    for (const c of cards) {
      const d = countDay(c);
      by[generateCount(c).step].push(d.answers.filter((a) => Math.abs(a - d.truth) <= 1).length / d.answers.length);
    }
    const mean = (xs: number[]) => (xs.reduce((a, b) => a + b, 0) / xs.length) * 100;
    by.forEach((day, k) => {
      const drop = 1 - mean(day) / before[k];
      expect(drop).toBeGreaterThan(0.15);
      expect(drop).toBeLessThan(0.4);
    });
  });
});

describe('keep or switch says what the test 100 said most (G-24 2b, ruling 287)', () => {
  it('names the one answer said most, or every tied one', () => {
    expect(meetTitle([19, 19, 20, 21], 23)).toEqual(['The test 100', 'said 19 most.']);
    expect(meetTitle([19, 19, 20, 21], 19)).toEqual(['The test 100', 'said 19 most, too.']);
    expect(meetTitle([19, 19, 20, 20, 21], 23)).toEqual(['The test 100', 'said 19 and 20 most.']);
    expect(meetTitle([18, 19, 20], 19)).toEqual(['The test 100', 'said 18, 19 and 20 most.']);
    expect(meetTitle([], 5)).toEqual(['The test 100', 'gave no answer.']);
  });
  it('over 60 cards: the single answer named is the one the offer uses, and how often they tie', () => {
    let ties = 0;
    for (let card = 1; card <= 60; card++) {
      const day = countDay(card);
      const top = mostSaid(day.answers);
      expect(top).toContain(day.crowd);
      if (top.length > 1) ties++;
    }
    console.log(`count: the test 100's most-said answer tied on ${ties} of 60 cards`);
  });
});
