// G-10: Long jump's picture and fact line (src/lib/rules/for-jump.ts). Worked examples by hand,
// and properties over 60 cards.
import { describe, expect, it } from 'vitest';
import { values } from '../src/lib/rules/field';
import { fieldsFor } from '../src/lib/rules/fields';
import { jumpRun, jumpScore, takeoffAt } from '../src/lib/rules/for-events';
import { jumpCrowd, jumpFact } from '../src/lib/rules/for-jump';

const cards = Array.from({ length: 60 }, (_, i) => i + 1);

describe('jumpCrowd: cards for people, in ranks beside the runway', () => {
  it('worked example: ranks 2 deep, six cards at most, from the back to the edge', () => {
    // 12 people in 0 to 2, 6 in 2 to 4, 1 in 8 to 10, 3 over the edge
    const field = [...Array(12).fill(1), ...Array(6).fill(2.5), 9.9, -1, -0.1, -5];
    const c = jumpCrowd(field, { rank: 2, cap: 6 });
    expect(c.per).toBe(2); // the fullest group is 12 people: 12 / 6
    expect(c.ranks).toEqual([
      { at: 9, people: 1, cards: 1 }, // one person still has a card
      { at: 3, people: 6, cards: 3 },
      { at: 1, people: 12, cards: 6 },
    ]);
    expect(c.over).toEqual({ people: 3, cards: 2 }); // 3 / 2 = 1.5, rounded to 2
  });

  it('cards are people over per, rounded to the nearest, not up or down', () => {
    // the fullest group is 30, so a card is 5 people: 7 is 1.4 cards (1), 13 is 2.6 (3), 2 is 0.4 (still 1)
    const field = [...Array(30).fill(1), ...Array(7).fill(3), ...Array(13).fill(5), 7, 7];
    const c = jumpCrowd(field, { rank: 2, cap: 6 });
    expect(c.per).toBe(5);
    expect(c.ranks.map((r) => [r.at, r.cards])).toEqual([[7, 1], [5, 3], [3, 1], [1, 6]]);
    // 13 people at six a rank: a card is 3 people, and the fullest rank is 4 cards, under the cap
    expect(jumpCrowd(Array(13).fill(1), { rank: 2, cap: 6 }).ranks[0].cards).toBe(4);
  });

  it('a take-off on a boundary stands in the rank behind it; 0 is on the stage; 100 is the last rank', () => {
    const c = jumpCrowd([0, 2, 100], { rank: 2, cap: 6 });
    expect(c.ranks.map((r) => r.at)).toEqual([99, 3, 1]);
    expect(c.over.people).toBe(0);
  });

  it('a small field is one card a person, and an empty one is empty', () => {
    expect(jumpCrowd([1, 1, 3]).per).toBe(1);
    expect(jumpCrowd([1, 1, 3]).ranks.map((r) => r.cards)).toEqual([1, 2]);
    expect(jumpCrowd([])).toEqual({ per: 1, ranks: [], over: { people: 0, cards: 0 } });
  });

  it('the no-jumpers can be the fullest group, and set the scale', () => {
    const c = jumpCrowd([...Array(30).fill(-1), 1, 1, 1, 1, 1], { rank: 2, cap: 6 });
    expect(c.per).toBe(5);
    expect(c.over.cards).toBe(6);
    expect(c.ranks[0].cards).toBe(1);
  });

  it('refuses numbers that are not take-offs', () => {
    expect(() => jumpCrowd([Number.NaN])).toThrow();
    expect(() => jumpCrowd([101])).toThrow();
    expect(() => jumpCrowd([1], { rank: 0, cap: 6 })).toThrow();
  });

  it('over 60 cards: the same twice, everyone counted, capped, and more people never fewer cards', () => {
    for (const card of cards) {
      const field = values(fieldsFor(card).longJump.takeoffs);
      const c = jumpCrowd(field);
      expect(jumpCrowd(field)).toEqual(c);
      expect(c.ranks.reduce((a, r) => a + r.people, 0) + c.over.people).toBe(field.length);
      const groups = [...c.ranks, c.over];
      for (const g of groups) {
        expect(g.cards).toBeGreaterThanOrEqual(g.people > 0 ? 1 : 0);
        expect(g.cards).toBeLessThanOrEqual(6);
        for (const o of groups) if (g.people > o.people) expect(g.cards).toBeGreaterThanOrEqual(o.cards);
      }
      // ranks run from the back to the edge, each at its own place on the runway
      for (let i = 1; i < c.ranks.length; i++) expect(c.ranks[i].at).toBeLessThan(c.ranks[i - 1].at);
      for (const r of c.ranks) expect(r.at).toBeGreaterThan(0);
    }
  });
});

describe('jumpFact: the reveal line adds up to the score', () => {
  // ten players: two over the edge, three further back than 3, one level at 3, four later than 3
  const field = [-1, -2, 8, 6, 5, 3, 2, 1, 1, 0.5];

  it('worked example: a jump at 3 beats the two over and the three behind, and half the one level', () => {
    // (2 + 3 + 0.5) / 10 = 55
    expect(jumpFact(3, field)).toEqual({ noJump: false, points: 55, over: 20, later: 35, band: 'ahead' });
  });

  it('the bands: late, ahead, early', () => {
    // at 0.2: beats 2 over and 8 on the stage: 100; later than 80
    expect(jumpFact(0.2, field)).toEqual({ noJump: false, points: 100, over: 20, later: 80, band: 'late' });
    // at 9: beats only the two over
    expect(jumpFact(9, field)).toEqual({ noJump: false, points: 20, over: 20, later: 0, band: 'early' });
  });

  it('the edges of the bands, and the share over the edge rounded to the nearest', () => {
    // eight players, three over (37.5 in 100, told as 38), one behind 2: (3 + 1) / 8 = 50 exactly
    const eight = [-1, -1, -1, 5, 1, 1, 1, 1];
    expect(jumpFact(2, eight)).toEqual({ noJump: false, points: 50, over: 38, later: 12, band: 'ahead' });
    // nine players, one over (11.1, told as 11), three behind: 4 / 9 = 44
    expect(jumpFact(2, [-1, 5, 5, 5, 1, 1, 1, 1, 1])).toEqual({ noJump: false, points: 44, over: 11, later: 33, band: 'early' });
    expect(() => jumpFact(2, [1, Number.NaN])).toThrow();
  });

  it('a no-jump has beaten nobody; 0 is still on the stage', () => {
    expect(jumpFact(-0.1, field)).toEqual({ noJump: true, points: 0, over: 20, later: 0, band: 'over' });
    expect(jumpFact(-14, field).noJump).toBe(true);
    expect(jumpFact(0, field).noJump).toBe(false);
    expect(jumpFact(0, field).points).toBe(100);
  });

  it('an empty field scores 50 with nobody over, and a take-off must be a number', () => {
    expect(jumpFact(3, [])).toEqual({ noJump: false, points: 50, over: 0, later: 50, band: 'late' });
    expect(() => jumpFact(Number.NaN, field)).toThrow();
  });

  it('over 60 cards: the same twice, in range, the score is jumpScore, and the line adds up', () => {
    for (const card of cards) {
      const field = values(fieldsFor(card).longJump.takeoffs);
      const run = jumpRun(card);
      for (const t of [0, 0.4, 0.7, 0.8, 0.85, 0.9, 1].map((f) => f * run.runMs)) {
        const takeoff = takeoffAt(t, run);
        const f = jumpFact(takeoff, field);
        expect(jumpFact(takeoff, field)).toEqual(f);
        expect(f.points).toBe(jumpScore(takeoff, field));
        expect(f.noJump).toBe(takeoff < 0);
        for (const n of [f.points, f.over, f.later]) {
          expect(Number.isInteger(n)).toBe(true);
          expect(n).toBeGreaterThanOrEqual(0);
          expect(n).toBeLessThanOrEqual(100);
        }
        if (f.noJump) expect([f.points, f.later, f.band]).toEqual([0, 0, 'over']);
        else expect(f.over + f.later).toBe(f.points);
      }
    }
  });
});
