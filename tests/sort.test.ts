// G-13: Sort's own rules (src/lib/rules/for-sort.ts). Worked examples by hand, and over 60 cards
// the same output twice and in range. Also: the pools' drawn areas are true to the blobs' areas.
import { describe, expect, it } from 'vitest';
import { blobPath, generateSort, pairsOut, sortResult } from '../src/lib/events/sort';
import { sortScore } from '../src/lib/rules/for-events';
import { dared, rightFor, stepResult } from '../src/lib/rules/for-day';
import { cardsUp, outOfPlace, perfectShare, sortField, truePlaces } from '../src/lib/rules/for-sort';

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
      for (const r of a) expect(outOfPlace(r.order).some(Boolean)).toBe(r.pairsOut > 0);
    }
  });

  it('a perfect, quick sort that doubles pays twice its base; one pair out that doubles loses its base', () => {
    for (const card of cards) {
      const field = sortField(card);
      const good = sortResult([0, 1, 2, 3, 4], 3000);
      const base = sortScore(good, field);
      expect(base).toBeGreaterThanOrEqual(0);
      expect(base).toBeLessThanOrEqual(100);
      expect(dared(base, rightFor('sort', { perfect: good.pairsOut === 0 }), 'double')).toBe(2 * base);
      expect(dared(base, rightFor('sort', { perfect: good.pairsOut === 0 }), 'bank')).toBe(base);
      const off = sortResult([0, 1, 3, 2, 4], 3000);
      const offBase = sortScore(off, field);
      expect(offBase).toBeLessThanOrEqual(base);
      const lost = dared(offBase, rightFor('sort', { perfect: off.pairsOut === 0 }), 'double');
      expect(lost).toBe(offBase === 0 ? 0 : -offBase);
      expect(stepResult('sort', lost).hands).toBe(lost);
      expect(stepResult('sort', lost).hunch).toBe(0);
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
