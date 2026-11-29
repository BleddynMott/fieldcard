// G-13: Sort's own rules (src/lib/rules/for-sort.ts). Worked examples by hand, and over 60 cards
// the same output twice and in range. Also: the pools' drawn areas are true to the blobs' areas.
import { describe, expect, it } from 'vitest';
import { screens } from '../src/lib/rules/for-screens';
import { blobPath, generateSort, pairsOut, sortResult } from '../src/lib/events/sort';
import { sortScore } from '../src/lib/rules/for-events';
import { dared, rightFor, stepResult } from '../src/lib/rules/for-day';
import { cardsUp, outOfPlace, perfectShare, sortDares, sortField, sortOutcome, sortStake, truePlaces } from '../src/lib/rules/for-sort';

// Sort's lever as it was on G-19 (ruling 171): the lever is on Pair since G-20, and Sort is off
// the card, but its staked rule stays in the code and is tested on these settings
const STAKED = { ...screens().dares, stake: { sort: 'perfect' } };
const cards = Array.from({ length: 60 }, (_, i) => i + 1);

describe('perfectShare: how many in 100 had nothing out of order', () => {
  it('worked example: 3 of 8 perfect is 38 in 100', () => {
    const field = [0, 0, 0, 1, 1, 2, 4, 10].map((p) => ({ order: [], pairsOut: p, timeMs: 1000 }));
    expect(perfectShare(field)).toBe(38); // 37.5 rounds up
  });
  it('nobody, everybody and an empty field', () => {
    expect(perfectShare([{ order: [], pairsOut: 2, timeMs: 1 }])).toBe(0);
    expect(perfectShare([{ order: [], pairsOut: 0, timeMs: 1 }])).toBe(100);
    expect(perfectShare([])).toBe(0);
  });
  it('one in 400 is not nobody, and 399 in 400 is not everybody', () => {
    const f = (perfect: number) => Array.from({ length: 400 }, (_, i) => ({ order: [], pairsOut: i < perfect ? 0 : 3, timeMs: 1 }));
    expect(perfectShare(f(1))).toBe(1);
    expect(perfectShare(f(399))).toBe(99);
    expect(perfectShare(f(0))).toBe(0);
    expect(perfectShare(f(400))).toBe(100);
  });
});

describe('sortDares: the one dare Sort offers', () => {
  it('worked examples: only a double is a dare taken, and it comes off only if right', () => {
    expect(sortDares('bank', true)).toEqual({ taken: 0, offered: 1, cameOff: 0 });
    expect(sortDares('bank', false)).toEqual({ taken: 0, offered: 1, cameOff: 0 });
    expect(sortDares('double', true)).toEqual({ taken: 1, offered: 1, cameOff: 1 });
    expect(sortDares('double', false)).toEqual({ taken: 1, offered: 1, cameOff: 0 });
  });
});

describe('outOfPlace and truePlaces: the truth the reveal marks', () => {
  it('worked example: one pair swapped puts two pools out of place', () => {
    expect(outOfPlace([0, 1, 3, 2, 4])).toEqual([false, false, true, true, false]);
    expect(truePlaces([0, 1, 3, 2, 4])).toEqual([1, 2, 4, 3, 5]);
    expect(pairsOut([0, 1, 3, 2, 4])).toBe(1);
  });
  it('worked example: the largest put first moves all five, with 4 pairs out', () => {
    expect(outOfPlace([4, 0, 1, 2, 3])).toEqual([true, true, true, true, true]);
    expect(pairsOut([4, 0, 1, 2, 3])).toBe(4);
  });
  it('in order: nothing is marked', () => {
    expect(outOfPlace([0, 1, 2, 3, 4])).toEqual([false, false, false, false, false]);
    expect(truePlaces([0, 1, 2, 3, 4])).toEqual([1, 2, 3, 4, 5]);
  });
  it('an order that is not each pool once throws', () => {
    expect(() => outOfPlace([0, 0, 1, 2, 3])).toThrow();
    expect(() => truePlaces([0, 1, 2, 3, 5])).toThrow();
  });
  it('nothing is out of place exactly when no pair is out of order', () => {
    const perms: number[][] = [];
    const walk = (left: number[], done: number[]) => (left.length ? left.forEach((x, i) => walk([...left.slice(0, i), ...left.slice(i + 1)], [...done, x])) : perms.push(done));
    walk([0, 1, 2, 3, 4], []);
    expect(perms.length).toBe(120);
    for (const p of perms) expect(outOfPlace(p).some(Boolean)).toBe(pairsOut(p) > 0);
  });
});

describe('cardsUp: a share in 100 on a row of seats', () => {
  it('worked examples on 13 seats', () => {
    expect(cardsUp(41, 13)).toBe(5); // 5.33
    expect(cardsUp(50, 13)).toBe(7); // 6.5 rounds up
    expect(cardsUp(0, 13)).toBe(0);
    expect(cardsUp(100, 13)).toBe(13);
    expect(cardsUp(2, 13)).toBe(1); // some did, so one card
    expect(cardsUp(99, 13)).toBe(12); // not all did, so not every card
  });
  it('out of range throws', () => {
    expect(() => cardsUp(-1, 13)).toThrow();
    expect(() => cardsUp(101, 13)).toThrow();
    expect(() => cardsUp(50, 0)).toThrow();
  });
});

describe('over 60 cards', () => {
  it('the field is one result a player, the same twice, and its numbers are in range', () => {
    for (const card of cards) {
      const a = sortField(card);
      const b = sortField(card);
      expect(a).toEqual(b);
      expect(a.length).toBeGreaterThan(0);
      const share = perfectShare(a);
      expect(share).toBe(perfectShare(b));
      expect(Number.isInteger(share)).toBe(true);
      expect(share).toBeGreaterThanOrEqual(0);
      expect(share).toBeLessThanOrEqual(100);
      const up = cardsUp(share, 13);
      expect(up).toBeGreaterThanOrEqual(0);
      expect(up).toBeLessThanOrEqual(13);
      for (const r of a.slice(0, 40)) {
        expect(outOfPlace(r.order).some(Boolean)).toBe(r.pairsOut > 0);
        expect(outOfPlace(r.order)).toEqual(outOfPlace(r.order));
        const t = truePlaces(r.order);
        expect(t).toEqual(truePlaces(r.order));
        expect([...t].sort()).toEqual([1, 2, 3, 4, 5]);
      }
      for (const seats of [8, 10, 13]) expect(cardsUp(share, seats)).toBeLessThanOrEqual(seats);
    }
  });

  it('double or bank on Sort: right is all five in order (G-18 ruling 164), and the signed rule pays', () => {
    for (const card of cards) {
      const field = sortField(card);
      for (const [order, ms] of [[[0, 1, 2, 3, 4], 3000], [[0, 1, 3, 2, 4], 3000], [[4, 3, 2, 1, 0], 30000]] as [number[], number][]) {
        const r = sortResult(order, ms);
        const base = sortScore(r, field);
        expect(base).toBeGreaterThanOrEqual(0);
        expect(base).toBeLessThanOrEqual(100);
        const right = rightFor('sort', { perfect: r.pairsOut === 0, base }, STAKED);
        expect(right).toBe(r.pairsOut === 0); // all five in order (G-18 ruling 164)
        // the stake is what all in order pays at the same time (G-19 rulings 171 and 174)
        const P = sortScore(sortResult([0, 1, 2, 3, 4], ms), field);
        expect(sortStake(card, ms)).toBe(P);
        if (right) expect(base).toBe(P);
        const bank = sortOutcome(card, r, 'bank', STAKED);
        const dbl = sortOutcome(card, r, 'double', STAKED);
        expect([bank.base, bank.right, bank.stake]).toEqual([base, right, P]);
        expect(bank.paid).toBe(right ? P : 0);
        expect(dbl.paid).toBe(right ? 2 * P : P === 0 ? 0 : -P);
        expect(Object.is(dbl.paid, -0)).toBe(false);
        expect(dbl.paid).toBe(dared(base, right, 'double', P) + 0);
        expect(dbl.result).toEqual(stepResult('sort', dbl.paid, { dares: sortDares('double', right), play: { order: r.order, timeMs: r.timeMs, pairsOut: r.pairsOut, choice: 'double' } }));
        expect(bank.result.dares).toEqual(sortDares('bank', right));
        // no lever: the base as it is
        const none = sortOutcome(card, r, null, STAKED);
        expect(none.paid).toBe(base);
        expect(none.result).toEqual(stepResult('sort', base, { play: { order: r.order, timeMs: r.timeMs, pairsOut: r.pairsOut } }));
      }
      // a quick perfect sort beats a quick sort with a pair out, which beats everything backwards and slow
      const b = (o: number[], ms: number) => sortScore(sortResult(o, ms), field);
      expect(b([0, 1, 2, 3, 4], 3000)).toBeGreaterThanOrEqual(b([0, 1, 3, 2, 4], 3000));
      expect(b([0, 1, 3, 2, 4], 3000)).toBeGreaterThanOrEqual(b([4, 3, 2, 1, 0], 30000));
      expect(b([4, 3, 2, 1, 0], 30000)).toBe(0);
    }
  });

  it('a pool drawn from blobPath at one scale has the area the blob says, so sizes on screen are true', () => {
    // the screen draws every pool as blobPath at the same scale; so drawn areas keep the blobs' ratios
    const area = (d: string) => {
      const pts = d.slice(1, -1).split('L').map((p) => p.split(' ').map(Number));
      let a = 0;
      for (let i = 0; i < pts.length; i++) {
        const [x1, y1] = pts[i];
        const [x2, y2] = pts[(i + 1) % pts.length];
        a += x1 * y2 - x2 * y1;
      }
      return Math.abs(a) / 2 / 10000; // as a share of the 100-unit square
    };
    for (const card of cards) {
      const { blobs } = generateSort(card);
      const drawn = blobs.map((b) => area(blobPath(b)));
      for (let i = 0; i < blobs.length; i++) expect(drawn[i] / blobs[i].area).toBeGreaterThan(0.985); // a 48-sided outline loses under 1.5%
      for (let i = 1; i < blobs.length; i++) {
        expect(drawn[i]).toBeGreaterThan(drawn[i - 1]);
        // the step between neighbours on screen is the step in the blobs, to within half a point in 100
        expect(Math.abs(drawn[i] / drawn[i - 1] - blobs[i].area / blobs[i - 1].area)).toBeLessThan(0.005);
      }
    }
  });
});

describe('the stake by hand (G-19 ruling 171)', () => {
  it('card 47 at 6 s: P is 88; in order pays 88 or 176; one pair out (50) pays 0 or -88', () => {
    // the crowd moved when Stop went to one go (G-20 ruling 180): P at 6 s was 90, one pair out 48
    expect(sortStake(47, 6000)).toBe(88);
    const inOrder = sortResult([0, 1, 2, 3, 4], 6000);
    expect(sortOutcome(47, inOrder, 'bank', STAKED)).toMatchObject({ base: 88, right: true, stake: 88, paid: 88 });
    expect(sortOutcome(47, inOrder, 'double', STAKED)).toMatchObject({ base: 88, right: true, stake: 88, paid: 176 });
    const onePair = sortResult([1, 0, 2, 3, 4], 6000);
    expect(sortOutcome(47, onePair, 'bank', STAKED)).toMatchObject({ base: 50, right: false, stake: 88, paid: 0 });
    expect(sortOutcome(47, onePair, 'double', STAKED)).toMatchObject({ base: 50, right: false, stake: 88, paid: -88 });
    // backwards scores 0, and a wrong double still costs P
    expect(sortOutcome(47, sortResult([4, 3, 2, 1, 0], 6000), 'double', STAKED)).toMatchObject({ base: 0, stake: 88, paid: -88 });
    // a slower perfect order is worth less: P falls with time, to the floor of all the perfect
    expect(sortStake(47, 10000)).toBe(66);
    expect(sortStake(47, 60000)).toBe(60);
    expect(() => sortStake(47, -1)).toThrow();
  });
});

describe("the gap between neighbouring pools, by weekday (G-18: closer, on his word)", () => {
  it('worked by hand from config: 8% on Monday, 0.8 of a point closer each day, 3.2% on Sunday', () => {
    const want = [0.08, 0.072, 0.064, 0.056, 0.048, 0.04, 0.032]; // Monday to Sunday
    const seen = new Set<number>();
    for (let card = 1; card <= 14; card++) {
      const c = generateSort(card);
      seen.add(c.step);
      for (let i = 1; i < c.blobs.length; i++) expect(c.blobs[i].area / c.blobs[i - 1].area - 1).toBeCloseTo(want[c.step], 4);
    }
    expect(seen.size).toBe(7);
  });
  it('the largest pool is the same size every day; only the steps down from it change', () => {
    for (let card = 1; card <= 14; card++) expect(generateSort(card).blobs[4].area).toBe(0.55);
  });
});

