// G-07: what Stop's screen shows (src/lib/rules/for-stop-reveal.ts). Worked examples by hand, and
// over 60 cards the same output twice and in range.
import { describe, expect, it } from 'vitest';
import { columns } from '../src/lib/stage';
import { fieldsFor } from '../src/lib/rules/fields';
import { values } from '../src/lib/rules/field';
import { openStopPoints, openStopScore } from '../src/lib/rules/for-stop';
import { BAR, crowdedThird, goScores, stopColumn } from '../src/lib/rules/for-stop-reveal';

const cards = Array.from({ length: 60 }, (_, i) => i + 1);
const fieldsOf = (card: number) => fieldsFor(card).openStop.places.map((go) => values(go));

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
      // the event's points are the rules' own average, within rounding of the three shown
      const mean = a.reduce((x, y) => x + y, 0) / a.length;
      expect(Math.abs(openStopPoints(places, fields) - mean)).toBeLessThanOrEqual(1);
    }
  });
});

describe("the reveal's fact", () => {
  it('worked example: five of eight in the middle third', () => {
    // left: 0.1, 0.3. middle: 0.4, 0.45, 0.5, 0.55, 0.6. right: 0.9. Pooled over two goes.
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
