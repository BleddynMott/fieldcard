// G-07: what Stop's screen shows (src/lib/rules/for-stop-reveal.ts). Worked examples by hand, and
// over 60 cards the same output twice and in range.
import { describe, expect, it } from 'vitest';
import { columns } from '../src/lib/stage';
import { openStopPoints, openStopScore, openStopSides, stopFields, stopHeadline } from '../src/lib/rules/for-stop';
import { BAR, crowdedThird, goScores, stopColumn } from '../src/lib/rules/for-stop-reveal';

const cards = Array.from({ length: 60 }, (_, i) => i + 1);
const fieldsOf = (card: number) => stopFields(card);

describe('the bulb a place lights', () => {
  it('worked examples: thirteen equal cells', () => {
    expect(stopColumn(0)).toBe(0);
    expect(stopColumn(1 / 13 - 0.001)).toBe(0);
    expect(stopColumn(1 / 13 + 0.001)).toBe(1);
    expect(stopColumn(0.5)).toBe(6); // 6.5 cells along: the seventh bulb, the middle one
    expect(stopColumn(0.999)).toBe(12);
    expect(stopColumn(1)).toBe(12); // the far end is the last bulb, not a fourteenth
  });

  it('a place off the track throws', () => {
    expect(() => stopColumn(-0.01)).toThrow();
    expect(() => stopColumn(1.01)).toThrow();
    expect(() => stopColumn(Number.NaN)).toThrow();
  });

  it("is the house's own cut: a lone card goes up in the column of the bulb", () => {
    for (let k = 0; k <= 400; k++) {
      const x = k / 400;
      const house = columns([x], 0, 1, BAR, 8);
      // a lone card is the tallest pile, so it stands the full height, in one column only
      expect(house.indexOf(8)).toBe(stopColumn(x));
      expect(house.filter((n) => n > 0).length).toBe(1);
    }
  });
});

describe('the bulb a place lights, over 60 cards', () => {
  it("every stop of the crowd lights one of the thirteen, the same twice, and the piles are the house's", () => {
    for (const card of cards) {
      const all = fieldsOf(card).flat();
      const cols = all.map((x) => stopColumn(x));
      expect(cols).toEqual(fieldsOf(card).flat().map((x) => stopColumn(x)));
      const n = Array.from({ length: BAR }, () => 0);
      for (const c of cols) {
        expect(Number.isInteger(c) && c >= 0 && c < BAR).toBe(true);
        n[c]++;
      }
      const top = Math.max(...n);
      expect(columns(all, 0, 1, BAR, 8)).toEqual(n.map((k) => (k === 0 ? 0 : Math.max(1, Math.round((k / top) * 8)))));
    }
  });
});

describe("each go's own number", () => {
  it('worked example: the empty end and the pile', () => {
    // nine stopped together at 0.5, one alone at 0.2 (the worked example of tests/day.test.ts):
    // alone at 0.8 beats the nine and ties the loner, 9.5 in 10; in the pile, 4.5 in 10.
    const f = [0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.2];
    expect(goScores([0.8, 0.5], [f, f])).toEqual([95, 45]);
  });

  it('needs a field for each go', () => {
    expect(() => goScores([0.5, 0.5], [[0.5]])).toThrow();
  });

  it('over 60 cards: openStopScore rounded, 0 to 100, the same twice', () => {
    for (const card of cards) {
      const fields = fieldsOf(card);
      const places = fields.map((_, i) => ((card * 37 + i * 211) % 1000) / 1000);
      const a = goScores(places, fields);
      expect(a).toEqual(goScores(places, fieldsOf(card)));
      a.forEach((s, i) => {
        expect(Number.isInteger(s)).toBe(true);
        expect(s).toBeGreaterThanOrEqual(0);
        expect(s).toBeLessThanOrEqual(100);
        expect(s).toBe(Math.round(openStopScore(places[i], fields[i])));
      });
      // the event's points are the rules' own average, within rounding of each go's shown (one go since G-20)
      const mean = a.reduce((x, y) => x + y, 0) / a.length;
      expect(Math.abs(openStopPoints(places, fields) - mean)).toBeLessThanOrEqual(1);
    }
  });
});

describe("the reveal's fact", () => {
  it('worked example: five of eight in the middle third', () => {
    // left: 0.1, 0.3. middle: 0.4, 0.45, 0.5, 0.55, 0.6. right: 0.9. Pooled over two goes (the rule pools any number; the card plays one since G-20).
    expect(crowdedThird([[0.1, 0.4, 0.45, 0.5], [0.3, 0.55, 0.6, 0.9]])).toEqual({ third: 'middle', share: 63 });
  });

  it('worked examples: an end, the edges of a third, a tie and an empty field', () => {
    expect(crowdedThird([[0.7, 0.8, 1, 0.2]])).toEqual({ third: 'right', share: 75 });
    expect(crowdedThird([[0, 0.1, 0.5]])).toEqual({ third: 'left', share: 67 });
    // 0.34 is in the middle third, 0.33 in the left
    expect(crowdedThird([[0.34, 0.35, 0.33]])).toEqual({ third: 'middle', share: 67 });
    // one each: the tie goes to the middle; left against right goes to the left
    expect(crowdedThird([[0.1, 0.5, 0.9]])).toEqual({ third: 'middle', share: 33 });
    expect(crowdedThird([[0.1, 0.9]])).toEqual({ third: 'left', share: 50 });
    expect(crowdedThird([[], []])).toBeNull();
    expect(() => crowdedThird([[1.5]])).toThrow();
  });

  it('over 60 cards: a third and a share of at least a third, the same twice', () => {
    for (const card of cards) {
      const a = crowdedThird(fieldsOf(card));
      expect(a).toEqual(crowdedThird(fieldsOf(card)));
      expect(a).not.toBeNull();
      expect(['left', 'middle', 'right']).toContain(a!.third);
      expect(a!.share).toBeGreaterThanOrEqual(33);
      expect(a!.share).toBeLessThanOrEqual(100);
    }
  });
});

describe("G-24 1d: the reveal's headline says which side more of the test 100 stopped on (ruling 259, revised after review 1)", () => {
  it('by hand: busier, quieter, and as many each way, with ties on neither side', () => {
    // a field bunched at 0.5: you alone at 0.05 are quieter than all of them
    const bunch = Array.from({ length: 20 }, () => 0.5);
    expect(openStopSides(0.05, bunch)).toEqual({ busier: 20, same: 0, quieter: 0 });
    expect(stopHeadline(0.05, bunch)).toEqual(['More stopped', 'somewhere busier.']);
    // you in the bunch: everyone as busy as you; the score's half-points make 50, the headline says neither
    expect(openStopSides(0.5, bunch)).toEqual({ busier: 0, same: 20, quieter: 0 });
    expect(Math.round(openStopScore(0.5, bunch))).toBe(50);
    expect(stopHeadline(0.5, bunch)).toEqual(['As many busier', 'as quieter.']);
    // nobody else played
    expect(stopHeadline(0.5, [])).toEqual(['Nobody else', 'played today.']);
    // the window is 0.03 (config games.json openWindow), so these clumps do not touch each other
    const at = (x: number, n: number) => Array.from({ length: n }, () => x);
    // you in a clump of 10 at 0.5; ten others alone, spread out: as busy as you 10, quieter 10
    const quiet = [...at(0.5, 10), 0.2, 0.25, 0.3, 0.35, 0.4, 0.6, 0.65, 0.7, 0.75, 0.8];
    expect(openStopSides(0.5, quiet)).toEqual({ busier: 0, same: 10, quieter: 10 });
    expect(Math.round(openStopScore(0.5, quiet))).toBe(25); // (0 + 10 / 2) / 20
    expect(stopHeadline(0.5, quiet)).toEqual(['More stopped', 'somewhere quieter.']);
    // the ruling's tie case: 4 busier, 2 as busy, 4 quieter scores 50 and says neither side
    const even = [...at(0.5, 2), ...at(0.8, 4), 0.1, 0.2, 0.3, 0.4];
    expect(openStopSides(0.5, even)).toEqual({ busier: 4, same: 2, quieter: 4 });
    expect(Math.round(openStopScore(0.5, even))).toBe(50);
    expect(stopHeadline(0.5, even)).toEqual(['As many busier', 'as quieter.']);
    // 6 busier, 4 as busy, 3 quieter: busier
    const busy = [...at(0.5, 4), ...at(0.8, 6), ...at(0.2, 3)];
    expect(openStopSides(0.5, busy)).toEqual({ busier: 6, same: 4, quieter: 3 });
    expect(stopHeadline(0.5, busy)).toEqual(['More stopped', 'somewhere busier.']);
  });

  it('over 60 cards: the sides add up to the field, and the score is (busier + same / 2) over the field', () => {
    for (let card = 1; card <= 60; card++) {
      const field = stopFields(card)[0];
      for (const pos of [0.03, 0.27, 0.5, 0.81, 0.99]) {
        const s = openStopSides(pos, field);
        expect(s.busier + s.same + s.quieter).toBe(field.length);
        expect(openStopScore(pos, field)).toBeCloseTo(((s.busier + s.same / 2) / field.length) * 100, 9);
        const h = stopHeadline(pos, field);
        expect(h).toEqual(s.busier > s.quieter ? ['More stopped', 'somewhere busier.'] : s.quieter > s.busier ? ['More stopped', 'somewhere quieter.'] : ['As many busier', 'as quieter.']);
      }
    }
  });
});
