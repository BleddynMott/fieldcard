// G-02b, his fourth reply (27 Nov): R-22 Pair as one pick, R-23 Count's look at five, R-21's
// simulated peek. By hand from tasks/G-02b.md "His fourth reply".
import { describe, expect, it } from 'vitest';
import { identicalPairs } from '../src/lib/events/pair';
import { fieldsFor, openStopField, peekField, simPeekLine, thinnestSpots } from '../src/lib/rules/fields';
import { isTrap } from '../src/lib/rules/layers';
import { config } from '../src/lib/config';
import { badChoices, rules } from '../src/lib/rules/params';
import { openStopPoints, repeatScore } from '../src/lib/rules/dare';
import { values } from '../src/lib/rules/field';
import { countLooks, doubleOn, lookFor, lookLine, pairPickCard, pairPickScore, wrongFeature } from '../src/lib/rules/pick';

const cards = Array.from({ length: 60 }, (_, i) => i + 1);
const key = (s: { form: number; kit: number; style: number }) => `${s.form}.${s.kit}.${s.style}`;

describe('R-22: Pair, one pick', () => {
  it('the lit shape and its twin are the one identical pair; the same twice', () => {
    for (const c of cards) {
      const p = pairPickCard(c, ['kit', 'kit', 'form']);
      expect(key(p.shapes[p.lit])).toBe(key(p.shapes[p.twin]));
      expect(p.lit).not.toBe(p.twin);
      expect(identicalPairs(p.shapes)).toHaveLength(1);
      expect(JSON.stringify(pairPickCard(c, ['kit', 'kit', 'form']))).toBe(JSON.stringify(p));
    }
  });
  it("on a trap day, a decoy differs from the lit shape only in yesterday's most-fooling feature", () => {
    const traps = cards.filter((c) => isTrap(c, 'pair'));
    expect(traps.length).toBeGreaterThan(0);
    let decoys = 0;
    for (const c of traps) {
      const p = pairPickCard(c, ['style', 'kit', 'kit', 'other']);
      expect(p.trapFeature).toBe('kit');
      expect(p.decoy).not.toBeNull(); // made today, or already on the board (K05 round 5, 9)
      expect(wrongFeature(p.shapes[p.lit], p.shapes[p.decoy as number])).toBe('kit');
      expect([p.lit, p.twin]).not.toContain(p.decoy);
      if (p.made) decoys++;
    }
    expect(decoys).toBeGreaterThan(0);
  });
  it('no decoy off a trap day or with no single-feature wrong picks; "other" is left out first (K05 round 5, 8)', () => {
    for (const c of cards.filter((c) => !isTrap(c, 'pair'))) expect(pairPickCard(c, ['kit']).decoy).toBeNull();
    for (const c of cards.filter((c) => isTrap(c, 'pair'))) {
      expect(pairPickCard(c, []).decoy).toBeNull();
      expect(pairPickCard(c, ['other', 'other']).decoy).toBeNull();
      expect(pairPickCard(c, ['other', 'other', 'kit']).trapFeature).toBe('kit');
      expect(pairPickCard(c, ['other', 'style']).trapFeature).toBe('style');
    }
  });
  it('wrongFeature, by hand', () => {
    const L = { form: 0, kit: 0, style: 0 };
    expect(wrongFeature(L, { form: 1, kit: 0, style: 0 })).toBe('form');
    expect(wrongFeature(L, { form: 0, kit: 2, style: 0 })).toBe('kit');
    expect(wrongFeature(L, { form: 0, kit: 0, style: 1 })).toBe('style');
    expect(wrongFeature(L, { form: 1, kit: 1, style: 0 })).toBe('other');
    expect(wrongFeature(L, L)).toBe('other');
  });
  it('the score, by hand', () => {
    // right in 3 s: beats the wrong one and the 4 s, ties the 3 s, not the 2 s: 2.5 of 4
    expect(pairPickScore(true, 3000, [null, 4000, 3000, 2000])).toBe(63); // 62.5, rounded
    expect(pairPickScore(false, 1000, [null, 4000])).toBe(0);
    expect(pairPickScore(true, 1000, [])).toBe(50);
    expect(() => pairPickScore(true, NaN, [1])).toThrow();
    expect(() => pairPickScore(true, -1, [1])).toThrow();
    expect(() => pairPickScore(true, 1, [NaN])).toThrow();
  });
});

describe("R-23: Count's look at five", () => {
  it('about half the days, seeded', () => {
    const year = Array.from({ length: 365 }, (_, i) => i + 1);
    const share = year.filter((c) => countLooks(c)).length / year.length;
    expect(share).toBeGreaterThan(0.4);
    expect(share).toBeLessThan(0.6);
    for (const c of cards) expect(countLooks(c)).toBe(countLooks(c));
    expect(countLooks(3, { share: 0, others: 5, minGroup: 5 })).toBe(false);
    expect(countLooks(3, { share: 1, others: 5, minGroup: 5 })).toBe(true);
    for (const c of cards) expect(doubleOn(c).includes('count')).toBe(!countLooks(c));
    for (const c of cards) expect(doubleOn(c)).toEqual(expect.arrayContaining(['pair', 'sort', 'hideSeek']));
  });
  it('five distinct players, seeded per player', () => {
    const a = lookFor(4, 'alice', 500);
    expect(new Set(a).size).toBe(5);
    for (const i of a) expect(i >= 0 && i < 500).toBe(true);
    expect(lookFor(4, 'alice', 500)).toEqual(a);
    expect(lookFor(4, 'bob', 500)).not.toEqual(a);
    expect(lookFor(4, 'alice', 3).sort()).toEqual([0, 1, 2]);
    expect(() => lookFor(4, 'alice', 2.5)).toThrow(); // K05 round 7, 7
    expect(() => lookFor(4, 'alice', -1)).toThrow();
  });
  it('the reveal line, by hand', () => {
    const r = (looked: boolean, changed: boolean, better: boolean) => ({ looked, changed, better });
    // 10 players: 6 looked, 3 of them changed, 2 of those got closer
    const recs = [r(true, true, true), r(true, true, true), r(true, true, false), r(true, false, false), r(true, false, false), r(true, false, false), r(false, false, false), r(false, false, false), r(false, false, false), r(false, false, false)];
    const one = { share: 0.5, others: 5, minGroup: 1 };
    expect(lookLine(recs, one)).toEqual({ players: 10, looked: 6, changed: 3, better: 2, lookedPct: 60, changedPct: 50, betterPct: 67 });
    // with minGroup 5: 6 lookers give a percent, 3 changers don't
    expect(lookLine(recs, { ...one, minGroup: 5 })).toMatchObject({ changedPct: 50, betterPct: null });
    expect(lookLine([r(false, false, false)], one)).toMatchObject({ lookedPct: 0, changedPct: null, betterPct: null });
    expect(lookLine([r(true, false, false)], { ...one, minGroup: 5 })).toMatchObject({ lookedPct: null });
    expect(lookLine([])).toBeNull();
    expect(() => lookLine([r(false, true, false)])).toThrow();
    expect(() => lookLine([r(true, false, true)])).toThrow();
  });
});

describe('R-21: the simulated peek', () => {
  it('the open track is the same built fresh as cached, cards ask in any order; bad cards throw', () => {
    for (const c of [9, 2, 5]) expect(JSON.stringify(openStopField(c, true))).toBe(JSON.stringify(openStopField(c)));
    expect(() => openStopField(0)).toThrow();
    expect(() => openStopField(1.5)).toThrow();
    expect(Object.isFrozen(openStopField(3).places[0])).toBe(true);
    expect(config.crowd.size).toBeLessThanOrEqual(rules().field.size); // K05 round 6, 18
  });
  it('nobody peeks on card 1, and there is nothing to peek at', () => {
    expect(openStopField(1).peeked.every((p) => !p)).toBe(true);
    expect(peekField(1)).toBeNull();
  });
  it('from card 2 about sim.peek.share peek; the field carries it; the peek shows yesterday', () => {
    for (const c of [2, 7, 30]) {
      const o = openStopField(c);
      const share = o.peeked.filter(Boolean).length / o.peeked.length;
      expect(Math.abs(share - rules().sim.peek.share)).toBeLessThan(0.08);
      expect(fieldsFor(c).openStop.places.map((g) => g.map((e) => e.value.place))).toEqual(o.places);
      for (const g of fieldsFor(c).openStop.places) expect(g.map((e) => e.value.peeked)).toEqual(o.peeked);
      expect(peekField(c)).toEqual(openStopField(c - 1).places.flat());
      for (const go of o.places) for (const x of go) expect(x >= 0 && x <= 1).toBe(true);
    }
  });
  it("followers aim at the thinnest spots of what the peek shows (K05 round 5, 1)", () => {
    for (const c of [3, 5, 9]) {
      const thin = thinnestSpots(peekField(c) as number[]);
      const o = openStopField(c);
      const near = (x: number) => thin.some((t) => Math.abs(x - t) <= 0.05);
      const share = (who: boolean) => {
        const xs = o.places[0].filter((_, k) => o.peeked[k] === who);
        return xs.filter(near).length / xs.length;
      };
      expect(share(true)).toBeGreaterThan(share(false) + 0.15);
    }
  });
  it('over 60 cards, the open track and Repeat score 0 to 100 on the simulated fields, the same twice', () => {
    for (const c of cards) {
      const f = fieldsFor(c);
      const gos = f.openStop.places.map((g) => values(g).map((e) => e.place));
      for (const at of [[0], [0.5], [1], [0.95]]) { // one go since G-20 ruling 180
        const pts = openStopPoints(at, gos);
        expect(pts >= 0 && pts <= 100).toBe(true);
        expect(openStopPoints(at, gos)).toBe(pts);
      }
      const r = repeatScore(5, 'banked', values(f.repeat.longest));
      expect(r >= 0 && r <= 100).toBe(true);
    }
  });
  it('the simulated line exists from card 2, in range', () => {
    for (const c of [2, 7, 30]) {
      const l = simPeekLine(c);
      expect(l).not.toBeNull();
      expect(l!.peekers >= 0 && l!.peekers <= 100 && l!.rest >= 0 && l!.rest <= 100).toBe(true);
    }
  });
  it('thinnestSpots, by hand: an empty track ties everywhere, so the middle first', () => {
    const t = thinnestSpots([]);
    expect(t).toHaveLength(rules().sim.peek.thinnest);
    expect(t).toEqual([0.5, 0.45, 0.55]);
    // K05 round 6, 3: a symmetric track ties 0.3 and 0.7; "then the lower" picks 0.3
    const sym = [0.35, 0.4, 0.45, 0.5, 0.55, 0.6, 0.65].flatMap((x) => Array(20).fill(x));
    expect(thinnestSpots(sym)).toEqual([0.3, 0.7, 0.25]);
    // a track crowded at the middle: the middle isn't among the thinnest
    expect(thinnestSpots(Array(50).fill(0.5))).not.toContain(0.5);
  });
  it('badChoices catches the new numbers', () => {
    const r = rules();
    expect(badChoices(r)).toEqual([]);
    expect(badChoices({ ...r, peek: { minGroup: 0 } })).toContain('peek.minGroup');
    expect(badChoices({ ...r, countLook: { share: 1.2, others: 5, minGroup: 5 } })).toContain('countLook.share');
    expect(badChoices({ ...r, countLook: { share: 0.5, others: 2.5, minGroup: 5 } })).toContain('countLook.others');
    expect(badChoices({ ...r, countLook: { share: 0.5, others: 5, minGroup: 0 } })).toContain('countLook.minGroup');
    expect(badChoices({ ...r, sim: { ...r.sim, peek: { ...r.sim.peek, share: 2 } } })).toContain('sim.peek.share');
    expect(badChoices({ ...r, sim: { ...r.sim, peek: { ...r.sim.peek, spots: 1 } } })).toContain('sim.peek.spots');
    expect(badChoices({ ...r, sim: { ...r.sim, peek: { ...r.sim.peek, thinnest: 30 } } })).toContain('sim.peek.thinnest');
    expect(badChoices({ ...r, sim: { ...r.sim, peek: { ...r.sim.peek, follow: -0.1 } } })).toContain('sim.peek.follow');
  });
});
