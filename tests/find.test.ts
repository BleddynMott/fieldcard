// G-15: what Find yourself's screen adds to the rules. Worked examples by hand, and over 60 cards.
import { describe, expect, it } from 'vitest';
import { values } from '../src/lib/rules/field';
import { fieldsFor } from '../src/lib/rules/fields';
import { dayBeforeFind, fieldDay, findBaseOf, placeOf, stepResult, STEPS, type StepId, type StepResult } from '../src/lib/rules/for-day';
import { dialValue, findCaption, needleKey, RIM_FIT, rimCards, signed, wholeShare } from '../src/lib/rules/for-find';
import { findYourself } from '../src/lib/rules/read';
import { dialPoint } from '../src/lib/stage';

const cards = Array.from({ length: 60 }, (_, i) => i + 1);
const repeat = (v: number, n: number) => Array.from({ length: n }, () => v);

describe("everyone's guesses as cards on the rim", () => {
  it('worked example: a few people, one card each, in their tenth', () => {
    // 5 -> tenth 0; 10 and 19 -> tenth 1; 50 -> tenth 5; 99 and 100 -> tenth 9 (100 has no tenth of its own)
    expect(rimCards([5, 10, 19, 50, 99, 100])).toEqual([1, 2, 0, 0, 0, 1, 0, 0, 0, 2]);
    expect(rimCards([])).toEqual([0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
  });

  it('worked example: more people than fit, one scale for the whole rim', () => {
    // 24 in tenth 6 (fits 12): scale 12/24 = 0.5. 10 in tenth 3 -> 5. 1 in tenth 0 -> 0.5 rounds to 1.
    const g = [...repeat(65, 24), ...repeat(35, 10), 3];
    expect(rimCards(g)).toEqual([1, 0, 0, 5, 0, 0, 12, 0, 0, 0]);
    // the short stack at BEST sets the scale when it is the fullest: 12 at 95 fit 6 -> 0.5; 12 at 55 -> 6
    expect(rimCards([...repeat(95, 12), ...repeat(55, 12)])).toEqual([0, 0, 0, 0, 0, 6, 0, 0, 0, 6]);
  });

  it('guesses off the dial are left out', () => {
    expect(rimCards([-1, 101, Number.NaN, 40])).toEqual([0, 0, 0, 0, 1, 0, 0, 0, 0, 0]);
  });

  it('over 60 cards: the same twice, every stack fits, nobody guessed means no card, more people never fewer cards', () => {
    for (const card of cards) {
      const g = values(fieldsFor(card).find.guesses);
      const a = rimCards(g);
      expect(rimCards(g)).toEqual(a);
      const people = RIM_FIT.map(() => 0);
      for (const x of g) people[Math.min(9, Math.floor(x / 10))]++;
      a.forEach((n, i) => {
        expect(Number.isInteger(n)).toBe(true);
        expect(n).toBeLessThanOrEqual(RIM_FIT[i]);
        expect(n === 0).toBe(people[i] === 0);
        a.forEach((m, j) => {
          if (people[i] > people[j]) expect(n).toBeGreaterThanOrEqual(m);
        });
      });
      expect(a.reduce((t, n) => t + n, 0)).toBeGreaterThan(10);
    }
  });
});

describe('the caption and the signed number', () => {
  it('worked examples: proud above, modest below, spot on at 0 only', () => {
    expect(findCaption(13)).toBe('TOO PROUD');
    expect(findCaption(1)).toBe('TOO PROUD');
    expect(findCaption(0)).toBe('SPOT ON');
    expect(findCaption(-1)).toBe('TOO MODEST');
    expect(findCaption(-40)).toBe('TOO MODEST');
    expect(() => findCaption(Number.NaN)).toThrow();
    expect(signed(-13)).toBe('−13');
    expect(signed(0)).toBe('0');
    expect(signed(-0)).toBe('0');
    expect(signed(7)).toBe('+7');
    expect(() => signed(Number.NaN)).toThrow();
  });

  it('the fact line\'s share is a whole per cent, or nothing with no field', () => {
    expect(wholeShare(70.6)).toBe(71);
    expect(wholeShare(56.4)).toBe(56);
    expect(wholeShare(0)).toBe(0);
    expect(wholeShare(100)).toBe(100);
    expect(wholeShare(null)).toBeNull();
  });

  it('every guess against every truth: the caption agrees with the gap and the number with the Hunch', () => {
    for (let guess = 0; guess <= 100; guess++) {
      for (let truth = 0; truth <= 100; truth += 7) {
        const { gap, hunch } = findYourself(guess, truth);
        expect(findCaption(gap)).toBe(guess > truth ? 'TOO PROUD' : guess < truth ? 'TOO MODEST' : 'SPOT ON');
        expect(signed(hunch)).toBe(guess === truth ? '0' : `−${Math.abs(guess - truth)}`);
      }
    }
  });

  it('over 60 cards (G-23 rulings 241, 243): the truth is your day before Find, and the number is how many in 100 of the crowd guessed further off', () => {
    for (const card of cards) {
      const results: Partial<Record<StepId, StepResult>> = {};
      // every game on the card is before Find (off the card since G-24, ruling 260; its rules stay)
      for (const s of STEPS) results[s] = stepResult(s, (card * 7 + s.length * 13) % 101);
      const truth = dayBeforeFind(results);
      expect(truth).toBe(Math.round(Object.values(results).reduce((t, r) => t + r!.hands + r!.hunch, 0) / 7));
      expect(truth).toBeGreaterThanOrEqual(0);
      expect(truth).toBeLessThanOrEqual(100);
      const guess = (card * 37) % 101;
      const { gap } = findYourself(guess, truth);
      const base = findBaseOf(guess, truth);
      expect(base).toBe(100 - Math.abs(guess - truth));
      const n = placeOf(card, 'find', base);
      const field = fieldDay(card).base.find;
      expect(n).toBe(base <= 0 ? 0 : Math.round(((field.filter((v) => v < base).length + field.filter((v) => v === base).length / 2) / field.length) * 100));
      const r = stepResult('find', n, { play: { guess, truth, gap } });
      expect(r.hands).toBe(0);
      expect(r.hunch).toBe(n);
      expect(['TOO PROUD', 'TOO MODEST', 'SPOT ON']).toContain(findCaption(gap));
    }
  });
});

describe('the needle', () => {
  it('a finger on the dial reads back the value its point was drawn at', () => {
    for (let v = 0; v <= 100; v++) {
      for (const radius of [40, 146, 180]) {
        const [x, y] = dialPoint(195, 452, radius, v);
        // 0 and 100 lie on the foot of the dial, where rounding may put the point a hair below it
        expect(dialValue(195, 452, x, y - 1e-6)).toBe(v);
      }
    }
  });

  it('worked examples: straight up is 50; below the foot is the nearer end', () => {
    expect(dialValue(195, 452, 195, 300)).toBe(50);
    expect(dialValue(195, 452, 60, 452)).toBe(0);
    expect(dialValue(195, 452, 330, 452)).toBe(100);
    expect(dialValue(195, 452, 100, 470)).toBe(0);
    expect(dialValue(195, 452, 300, 470)).toBe(100);
  });

  it('keys: arrows by 1, Shift and the Page keys by 10, Home and End, never off the dial', () => {
    expect(needleKey(50, 'ArrowRight', false)).toBe(51);
    expect(needleKey(50, 'ArrowUp', false)).toBe(51);
    expect(needleKey(50, 'ArrowLeft', false)).toBe(49);
    expect(needleKey(50, 'ArrowDown', false)).toBe(49);
    expect(needleKey(50, 'ArrowRight', true)).toBe(60);
    expect(needleKey(50, 'ArrowLeft', true)).toBe(40);
    expect(needleKey(50, 'PageUp', false)).toBe(60);
    expect(needleKey(50, 'PageDown', false)).toBe(40);
    expect(needleKey(50, 'Home', false)).toBe(0);
    expect(needleKey(50, 'End', false)).toBe(100);
    expect(needleKey(95, 'PageUp', false)).toBe(100);
    expect(needleKey(100, 'ArrowRight', false)).toBe(100);
    expect(needleKey(3, 'ArrowLeft', true)).toBe(0);
    expect(needleKey(50, 'Enter', false)).toBeNull();
    expect(needleKey(50, 'a', false)).toBeNull();
  });
});
