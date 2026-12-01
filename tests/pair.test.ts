// G-12: Pair as one pick. What a cut-out shows, the four, the reveal's fact; and that a play's
// stored result is what the rules return. Worked examples by hand, and properties over 60 cards.
import { describe, expect, it } from 'vitest';
import { config, pairParams } from '../src/lib/config';
import { dared, placeOf, rightFor, stepResult } from '../src/lib/rules/for-day';
import { foundIn100, fourTally, pairDares, lookKey, lookName, nearTwins, pairField, pairFound, pairLook, pairMeet, pairOutcome, pairPickCard, pairPickScore, pairStake, PAIR_BEADS_MAX, PAIR_FORMS, PAIR_STYLES } from '../src/lib/rules/for-pair';
import { dayOfCard, weekdayStep } from '../src/lib/card';
import { crowdFor } from '../src/lib/crowd';
import { screens } from '../src/lib/rules/for-screens';
import { majority } from '../src/lib/rules/read';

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
    expect(pairParams().shapes).toBe(20); // the screen hangs four rows of five (G-23 ruling 238)
    expect(pairParams().columns).toBe(5);
    expect(PAIR_FORMS).toEqual(['circle', 'square', 'triangle', 'diamond', 'star', 'cross']);
    expect(pairParams().forms).toBe(PAIR_FORMS.length);
    expect(pairParams().styles).toBe(PAIR_STYLES.length);
    expect(config.kits.length).toBe(PAIR_BEADS_MAX + 1);
    expect(pairLook({ form: 4, kit: 0, style: 0 }).form).toBe('star');
    expect(pairLook({ form: 5, kit: 0, style: 0 }).form).toBe('cross');
    expect(() => pairLook({ form: 6, kit: 0, style: 0 })).toThrow();
    expect(() => pairLook({ form: 0, kit: 4, style: 0 })).toThrow();
    expect(() => pairLook({ form: 0, kit: 0, style: 3 })).toThrow();
    expect(() => pairLook({ form: 0, kit: 1.5, style: 0 })).toThrow();
  });

  it('every shape that differs in any feature looks different (all 72)', () => {
    const keys = new Set<string>();
    for (let form = 0; form < 6; form++) for (let kit = 0; kit < 4; kit++) for (let style = 0; style < 3; style++) keys.add(lookKey(pairLook({ form, kit, style })));
    expect(keys.size).toBe(72);
  });

  it('over 60 cards: only the twin looks like the lit shape, and no other two look alike', () => {
    for (const c of cards) {
      const b = pairPickCard(c);
      const keys = b.shapes.map((s) => lookKey(pairLook(s)));
      expect(keys).toHaveLength(20);
      const same = keys.map((k, i) => (k === keys[b.lit] ? i : -1)).filter((i) => i >= 0);
      expect(same).toEqual([b.lit, b.twin].sort((x, y) => x - y));
      expect(new Set(keys).size).toBe(19);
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

describe('a play adds up from the rules (worked by hand; G-23 ruling 245, revised: your own tap, no Hunch)', () => {
  const field = [2000, null, 4000, 3000];
  it('right in 3000 ms, doubled: 2 x 63, and nothing else', () => {
    const base = pairPickScore(true, 3000, field);
    expect(base).toBe(63);
    const points = dared(base, rightFor('pair', { twin: true, base }), 'double');
    expect(points).toBe(126);
    expect(stepResult('pair', points)).toEqual({ hands: 126, hunch: 0 });
  });
  it('a miss pays nothing, banked or doubled', () => {
    expect(pairPickScore(false, 3000, field)).toBe(0);
    expect(rightFor('pair', { twin: false, base: 0 })).toBe(false);
    expect(dared(0, false, 'double') === 0).toBe(true);
    expect(dared(0, false, 'bank')).toBe(0);
  });
  it('by hand through pairOutcome on card 21: a wrong tap the four would have fixed is still wrong (a wrong double costs the stake)', () => {
    const b = pairPickCard(21);
    const meet = { ...pairMeet(21, 'key-a'), crowd: b.twin };
    const wrong = b.shapes.findIndex((_, i) => i !== b.lit && i !== b.twin);
    for (const kept of [true, false]) {
      const o = pairOutcome(21, { blind: wrong, ms: 600, meet, kept }, 'double');
      expect([o.base, o.place, o.right, o.paid]).toEqual([0, 0, false, -o.stake]);
      expect(o.stake).toBe(pairStake(21, 600));
      expect(o.stake).toBeGreaterThan(0);
    }
  });
});

describe('harder still (G-23 ruling 238, his "more near twins and more shapes"): the board by hand, and the crowd over 60 cards', () => {
  it('the params by hand: twenty shapes; near-twins 8 on Monday, 9 on Tuesday, 10 (all there are) from Wednesday', () => {
    const p = pairParams();
    expect([p.shapes, p.nearShareMonday, p.nearShareStepPerDay]).toEqual([20, 0.44, 0.05]);
    // eighteen shapes beside the two the same; a near-twin differs in one feature, and with six
    // forms there are 5 forms + 3 kits + 2 styles = 10 of those to choose from (G-20 had 8):
    // round(0.44 x 18) = 8, round(0.49 x 18) = 9, then 10 or more wanted, capped at the 10 there are
    expect(p.forms - 1 + (config.kits.length - 1) + (p.styles - 1)).toBe(10);
    const want = [8, 9, 10, 10, 10, 10, 10]; // Monday to Sunday (G-20: 6, 7, 8, 8, 8, 8, 8)
    for (const c of cards) {
      // the random rest of the board can add a near-twin by chance, never take one away
      expect(nearTwins(c)).toBeGreaterThanOrEqual(want[weekdayStep(dayOfCard(c))]);
    }
  });

  it('the field: a player the old model has wrong taps wrong; one it has right is fooled by a near-twin at 1 - (1 - 0.055)^near', () => {
    expect(screens().sim.pairNearFool).toBe(0.055);
    for (const c of cards.slice(0, 20)) {
      const f = pairField(c);
      const b = pairPickCard(c);
      const L = b.shapes[b.lit];
      const one = (i: number) => (['form', 'kit', 'style'] as const).filter((k) => b.shapes[i][k] !== L[k]).length === 1;
      const old = crowdFor(c).players.map((pl) => pl.results.pair);
      old.forEach((r, i) => {
        if (r.wrong > 0) expect(f.ms[i]).toBeNull();
        if (f.ms[i] !== null) expect([f.picks[i], f.ms[i]]).toEqual([b.twin, r.ms]);
        else expect(f.picks[i]).not.toBe(b.twin);
      });
      // every player the old model had right and who missed here tapped a near-twin
      old.forEach((r, i) => {
        if (r.wrong === 0 && f.ms[i] === null) expect(one(f.picks[i])).toBe(true);
      });
    }
  });

  it('over 60 cards: the crowd finds the twin about two fifths less often than the old 75 in 100, every weekday', () => {
    const by: number[][] = Array.from({ length: 7 }, () => []);
    for (const c of cards) {
      const f = pairField(c);
      by[weekdayStep(dayOfCard(c))].push(f.ms.filter((x) => x !== null).length / f.ms.length);
    }
    const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
    // by hand: 0.75 found it in the old model; 0.75 x 0.945^8 = 0.48 on a Monday, x 0.945^10 = 0.43
    // on 10 (G-20: 0.53 on a Monday, 0.48 at most)
    expect(0.75 * 0.945 ** 8).toBeCloseTo(0.48, 2);
    expect(0.75 * 0.945 ** 10).toBeCloseTo(0.43, 2);
    for (const day of by) {
      expect(mean(day)).toBeGreaterThan(0.75 * (1 - 0.5));
      expect(mean(day)).toBeLessThan(0.75 * (1 - 0.33));
    }
    expect(mean(by[0])).toBeLessThan(0.5); // under G-20's Monday, 0.53
  });
});

describe("Pair's lever (G-20 rulings 177, 178): it stakes what finding the twin pays at your time", () => {
  it('pairStake is the twin at your time against the field, worked by hand on card 30', () => {
    const f = pairField(30).ms;
    for (const ms of [1500, 4000, 9000, 60000]) {
      let beat = 0;
      for (const t of f) beat += t === null || t > ms ? 1 : t === ms ? 0.5 : 0;
      expect(pairStake(30, ms)).toBe(Math.round((beat / f.length) * 100));
    }
    // the slowest twin still beats every miss: about half the crowd today
    const misses = f.filter((t) => t === null).length;
    expect(pairStake(30, 600000)).toBe(Math.round((misses / f.length) * 100));
  });

  it('over 60 cards, for the twin and a wrong shape, bank and double: P, 2P, 0, -P; your own tap counts, no Hunch (G-23 ruling 245, revised)', () => {
    for (const c of cards) {
      const b = pairPickCard(c);
      const meet = pairMeet(c, 'key-a');
      const wrongShape = b.shapes.findIndex((_, i) => i !== b.lit && i !== b.twin);
      for (const blind of [b.twin, wrongShape]) {
        for (const ms of [2500, 8000]) {
          // Pair already scores how many in 100 you beat, so its number is its score (ruling 241)
          const P = pairStake(c, ms);
          expect(placeOf(c, 'pair', P)).toBe(P);
          for (const kept of [true, false]) {
            const offered = meet.crowd !== undefined && meet.crowd !== blind;
            // the tap you locked in scores, whatever the record says of keep (ruling 245, revised)
            const twin = blind === b.twin;
            const right = twin && P >= 50;
            const bank = pairOutcome(c, { blind, ms, meet, kept }, 'bank');
            const dbl = pairOutcome(c, { blind, ms, meet, kept }, 'double');
            const none = pairOutcome(c, { blind, ms, meet, kept }, null);
            expect([bank.base, bank.place, bank.right, bank.stake]).toEqual([twin ? P : 0, twin ? P : 0, right, P]);
            expect(bank.paid).toBe(right ? P : 0);
            expect(dbl.paid).toBe(right ? 2 * P : P === 0 ? 0 : -P);
            expect(none.paid).toBe(twin ? P : 0);
            expect(dbl.hunch).toBe(0);
            expect(dbl.result).toEqual({ hands: dbl.paid, hunch: 0, dares: pairDares('double', right), play: { blind, ms, four: meet.four, crowd: meet.crowd ?? null, offered, kept: offered ? kept : true, choice: 'double' } });
            expect(none.result.dares).toBeUndefined();
          }
        }
      }
    }
  });
});
