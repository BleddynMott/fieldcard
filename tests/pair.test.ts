// G-12: Pair as one pick. What a cut-out shows, the four, the reveal's fact; and that a play's
// stored result is what the rules return. Worked examples by hand, and properties over 60 cards.
import { describe, expect, it } from 'vitest';
import { config, pairParams } from '../src/lib/config';
import { dared, rightFor, stepResult } from '../src/lib/rules/for-day';
import { foundIn100, fourTally, pairDares, lookKey, lookName, pairField, pairFound, pairLook, pairMeet, pairPickCard, pairPickScore, PAIR_BEADS_MAX, PAIR_FORMS, PAIR_STYLES } from '../src/lib/rules/for-pair';
import { majority, meetHunch, pickDistance } from '../src/lib/rules/read';

const cards = Array.from({ length: 60 }, (_, i) => i + 1);

describe('what a cut-out shows (ruling 72)', () => {
  it('worked examples: form and style by name, the kit as beads on the rod', () => {
    expect(pairLook({ form: 0, kit: 0, style: 0 })).toEqual({ form: 'circle', style: 'solid', beads: 0 });
    expect(pairLook({ form: 3, kit: 2, style: 1 })).toEqual({ form: 'diamond', style: 'outline', beads: 2 });
    expect(lookKey(pairLook({ form: 2, kit: 3, style: 2 }))).toBe('triangle.hole.3');
    expect(lookName(pairLook({ form: 1, kit: 1, style: 2 }))).toBe('square, with a hole, 1 bead');
    expect(lookName(pairLook({ form: 1, kit: 0, style: 0 }))).toBe('square, solid, no beads');
  });

  it('there is a drawing for every form, style and kit the board can make, and none beyond', () => {
    expect(pairParams().shapes).toBe(12); // the screen hangs three rows of four
    expect(pairParams().forms).toBe(PAIR_FORMS.length);
    expect(pairParams().styles).toBe(PAIR_STYLES.length);
    expect(config.kits.length).toBe(PAIR_BEADS_MAX + 1);
    expect(() => pairLook({ form: 4, kit: 0, style: 0 })).toThrow();
    expect(() => pairLook({ form: 0, kit: 4, style: 0 })).toThrow();
    expect(() => pairLook({ form: 0, kit: 0, style: 3 })).toThrow();
    expect(() => pairLook({ form: 0, kit: 1.5, style: 0 })).toThrow();
  });

  it('every shape that differs in any feature looks different (all 48)', () => {
    const keys = new Set<string>();
    for (let form = 0; form < 4; form++) for (let kit = 0; kit < 4; kit++) for (let style = 0; style < 3; style++) keys.add(lookKey(pairLook({ form, kit, style })));
    expect(keys.size).toBe(48);
  });

  it('over 60 cards: only the twin looks like the lit shape, and no other two look alike', () => {
    for (const c of cards) {
      const b = pairPickCard(c);
      const keys = b.shapes.map((s) => lookKey(pairLook(s)));
      expect(keys).toHaveLength(12);
      const same = keys.map((k, i) => (k === keys[b.lit] ? i : -1)).filter((i) => i >= 0);
      expect(same).toEqual([b.lit, b.twin].sort((x, y) => x - y));
      expect(new Set(keys).size).toBe(11);
    }
  });
});

describe("the board is the signed rule's (pick.ts)", () => {
  it('with no wrong picks from yesterday there is no decoy; the shapes are a copy', () => {
    for (const c of cards.slice(0, 10)) {
      const a = pairPickCard(c);
      expect(pairPickCard(c, [])).toEqual(a);
      expect(a.decoy).toBeNull();
      a.shapes[a.twin].form = (a.shapes[a.twin].form + 1) % 4;
      const again = pairPickCard(c);
      expect(again.shapes[again.twin]).toEqual(again.shapes[again.lit]);
    }
  });
});

describe("the four (R-11) and the reveal's fact", () => {
  it('worked example: the tally of the four against your pick', () => {
    expect(fourTally([9, 9, 9, 6], 5)).toEqual({ same: 0, others: 4, of: 4 });
    expect(fourTally([5, 9, 9, 5], 5)).toEqual({ same: 2, others: 2, of: 4 });
    expect(fourTally([5, 5, 5, 5], 5)).toEqual({ same: 4, others: 0, of: 4 });
    expect(fourTally([], 5)).toEqual({ same: 0, others: 0, of: 0 });
  });

  it('over 60 cards: four distinct players, their real taps, the same twice, and another four for another key', () => {
    let differ = 0;
    for (const c of cards) {
      const f = pairField(c);
      const m = pairMeet(c, 'key-a');
      expect(m).toEqual(pairMeet(c, 'key-a'));
      expect(m.who).toHaveLength(4);
      expect(new Set(m.who).size).toBe(4);
      m.who.forEach((w, i) => {
        expect(w >= 0 && w < f.picks.length).toBe(true);
        expect(m.four[i]).toBe(f.picks[w]);
      });
      expect(m.crowd).toBe(majority(m.four));
      if (pairMeet(c, 'key-b').who.join() !== m.who.join()) differ++;
    }
    expect(differ).toBeGreaterThan(50);
  });

  it('worked examples: 3 of 4 taps on the twin is 75 in 100; the dares of each throw', () => {
    expect(foundIn100([7, 7, 2, 7], 7)).toBe(75);
    expect(foundIn100([1, 2, 3], 7)).toBe(0);
    expect(foundIn100([7, 2, 3], 7)).toBe(33);
    expect(foundIn100([], 7)).toBeNull();
    expect(pairDares('bank', true)).toEqual({ taken: 0, offered: 1, cameOff: 0 });
    expect(pairDares('double', true)).toEqual({ taken: 1, offered: 1, cameOff: 1 });
    expect(pairDares('double', false)).toEqual({ taken: 1, offered: 1, cameOff: 0 });
  });

  it("over 60 cards: how many in 100 found the twin is the field's own count, in range, the same twice", () => {
    for (const c of cards) {
      const f = pairField(c);
      const n = pairFound(c);
      expect(n).toBe(Math.round((f.ms.filter((x) => x !== null).length / f.ms.length) * 100));
      expect(n! >= 0 && n! <= 100).toBe(true);
      expect(pairFound(c)).toBe(n);
    }
  });
});

describe('a play adds up from the rules (worked by hand)', () => {
  const field = [2000, null, 4000, 3000];
  it('right in 3000 ms, kept against a crowd that was wrong, doubled: 2 x 63 Hands and +2 Hunch', () => {
    const base = pairPickScore(true, 3000, field);
    expect(base).toBe(63);
    const points = dared(base, rightFor('pair', { twin: true, base }), 'double');
    expect(points).toBe(126);
    const hunch = meetHunch(7, 2, 'keep', 7, pickDistance);
    expect(hunch).toBe(2);
    expect(stepResult('pair', points, { extraHunch: hunch })).toEqual({ hands: 126, hunch: 2 });
  });
  it("right, then switched to a crowd that was wrong: the score is still the blind tap's; Hunch 0", () => {
    expect(dared(pairPickScore(true, 3000, field), true, 'bank')).toBe(63);
    expect(meetHunch(7, 2, 'switch', 7, pickDistance)).toBe(0);
  });
  it('wrong, switched to the twin: 0 Hands (switching cannot buy the score) and Hunch 0; kept: -1', () => {
    expect(pairPickScore(false, 3000, field)).toBe(0);
    expect(rightFor('pair', { twin: false, base: 0 })).toBe(false);
    expect(dared(0, false, 'double') === 0).toBe(true);
    expect(dared(0, false, 'bank')).toBe(0);
    expect(meetHunch(4, 7, 'switch', 7, pickDistance)).toBe(0);
    expect(meetHunch(4, 7, 'keep', 7, pickDistance)).toBe(-1);
  });
  it('you and the crowd agree: nothing to choose, Hunch 0 either way', () => {
    expect(meetHunch(7, 7, 'keep', 7, pickDistance)).toBe(0);
    expect(meetHunch(4, 4, 'keep', 7, pickDistance)).toBe(0);
  });
});
