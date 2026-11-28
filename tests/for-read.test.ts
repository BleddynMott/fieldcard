// G-14: the graph read's own functions (src/lib/rules/for-read.ts, src/components/read/geometry.ts),
// by hand and over 60 cards. The signed rules they call are tested in tests/read.test.ts.
import { describe, expect, it } from 'vitest';
import { areaPath, binXs, frameOf, heightY, linePath, notchCols, toRule } from '../src/components/read/geometry';
import { factLine } from '../src/components/read/words';
import { overlap } from '../src/lib/reads';
import { values } from '../src/lib/rules/field';
import { crowdFor } from '../src/lib/crowd';
import { roundLengths } from '../src/lib/events/repeat';
import { fieldsFor } from '../src/lib/rules/fields';
import { fieldDay, readAdjust, readAxis, readBins, readDrawings, readForm, readPile, readRounds, selectScore } from '../src/lib/rules/for-day';
import {
  binOf,
  clampSlide,
  drawField,
  drawnCards,
  drawnHeights,
  emptyLine,
  paintLine,
  pileCards,
  pileHeights,
  readFact,
  readSetup,
  scoreAdjust,
  scoreDraw,
  scoreSelect,
  shiftCols,
  sideOf,
  slideLimit,
  strokeOf,
} from '../src/lib/rules/for-read';
import { rules } from '../src/lib/rules/params';
import { adjustScore, adjustShift, drawResult, selectPiles, strokeToBins } from '../src/lib/rules/read';

const cards = Array.from({ length: 60 }, (_, i) => i + 1);
const BINS = readBins(); // one column for none, then one a round: NONE, 4, 6, 8, 10 (G-19 ruling 173)

describe('twelve bins in the house (ruling 90)', () => {
  it('sit centred on the stage, a seat apart, inside the house', () => {
    const xs = binXs(12);
    expect(xs).toHaveLength(12);
    expect(xs[0]).toBe(46.5);
    expect(xs[11]).toBe(343.5);
    expect(xs[5]).toBe(181.5);
    expect(xs[6]).toBe(208.5);
    expect((xs[5] + xs[6]) / 2).toBe(195); // the notch is the middle of the stage
    xs.slice(1).forEach((x, i) => expect(x - xs[i]).toBe(27));
    expect(binXs(13)[6]).toBe(195);
  });
  it("the notch's ring goes round the two middle bulbs", () => {
    expect(notchCols(12)).toEqual([5, 6]);
    expect(notchCols(13)).toEqual([6, 6]);
  });
});

describe('a share becomes cards (ruling 91)', () => {
  it('the tallest column fills the rows; the rest to the nearest card', () => {
    expect(pileHeights([10, 20, 40, 30], 8)).toEqual([2, 4, 8, 6]);
    expect(pileCards([10, 20, 40, 30], 8)).toEqual([2, 4, 8, 6]);
    expect(pileCards([1, 2, 40, 57], 9)).toEqual([0, 0, 6, 9]); // 0.16, 0.32, 6.3, 9
    expect(pileCards([0, 0, 0], 9)).toEqual([0, 0, 0]);
  });
  it('on a shared scale a flatter pile is lower, and nothing stands above the rows', () => {
    expect(pileCards([25, 25, 25, 25], 4, 50)).toEqual([2, 2, 2, 2]);
    expect(pileCards([10, 90], 4, 50)).toEqual([1, 4]);
  });
  it('moves by whole columns and drops what leaves the house', () => {
    expect(shiftCols([1, 2, 3, 0], 1)).toEqual([0, 1, 2, 3]);
    expect(shiftCols([1, 2, 3, 0], -2)).toEqual([3, 0, 0, 0]);
    expect(shiftCols([1, 2, 3, 4], 0)).toEqual([1, 2, 3, 4]);
  });
  it('over 60 cards: 0 to rows, the tallest is the rows, the same twice', () => {
    for (const card of cards) {
      const pile = readPile(card)!;
      for (const rows of [4, 7, 9]) {
        const c = pileCards(pile, rows);
        expect(c).toHaveLength(BINS);
        expect(Math.max(...c)).toBe(rows);
        c.forEach((n) => {
          expect(Number.isInteger(n)).toBe(true);
          expect(n).toBeGreaterThanOrEqual(0);
          expect(n).toBeLessThanOrEqual(rows);
        });
        expect(pileCards(readPile(card)!, rows)).toEqual(c);
      }
    }
  });
});

describe('the fact line', () => {
  it('the axis is NONE and the four rounds; the fact is the share that cleared the middle one or more', () => {
    expect(readAxis()).toEqual(['NONE', '4', '6', '8', '10']);
    expect(BINS).toBe(5);
    // the middle column of five is the third, 6 lamps: 30 + 15 + 5
    expect(readFact([10, 40, 30, 15, 5])).toEqual({ column: 2, lamps: '6', share: 50 });
    expect(factLine([10, 40, 30, 15, 5])).toBe('50% cleared 6 lamps or more.');
    expect(readFact([10, 29, 30, 31], ['A', 'B', 'C', 'D'])).toEqual({ column: 2, lamps: 'C', share: 61 });
    expect(() => readFact([50, 50])).toThrow(); // one name a column
  });
  it('the five columns by hand from the crowd: each simulated player in the column of the longest round they cleared', () => {
    for (const card of cards) {
      const pile = readPile(card)!;
      expect(pile).toHaveLength(BINS);
      expect(pile.reduce((a, b) => a + b, 0)).toBeCloseTo(100, 6);
      const longest = crowdFor(card).players.map((p) => p.results.repeat.longest);
      const col = { 0: 0, 4: 1, 6: 2, 8: 3, 10: 4 } as Record<number, number>;
      expect(readRounds(card)).toEqual(longest.map((l) => col[l]));
      // the share in each column, counted here
      [0, 4, 6, 8, 10].forEach((len, k) => expect(pile[k]).toBeCloseTo((longest.filter((l) => l === len).length / longest.length) * 100, 6));
      const f = readFact(pile);
      expect(f.lamps).toBe('6');
      expect(f.share).toBe(Math.round(((longest.filter((l) => l >= 6).length / longest.length) * 100)));
      expect(readPile(card)).toEqual(pile);
    }
  });
  it('agrees with Repeat\'s own "in ten cleared it": the share that cleared a round is the pile from its column on', () => {
    for (const card of cards.slice(0, 20)) {
      const pile = readPile(card)!;
      const longest = values(fieldsFor(card).repeat.longest);
      roundLengths().forEach((len, k) => {
        const cleared = longest.filter((l) => l >= len).length / longest.length;
        expect(pile.slice(k + 1).reduce((a, b) => a + b, 0)).toBeCloseTo(cleared * 100, 6);
      });
    }
  });
  it('five columns stand 64 apart, centred; ten columns (or eight) sit wider, so the house stays full; twelve keep the house\'s own step', () => {
    expect(binXs(5)).toEqual([67, 131, 195, 259, 323]);
    expect(frameOf(binXs(5), 300, 37, 9)).toEqual({ x0: 35, x1: 355, top: 260, depth: 333 });
    expect(binXs(8)).toEqual([69, 105, 141, 177, 213, 249, 285, 321]);
    expect(frameOf(binXs(8), 300, 37, 9)).toEqual({ x0: 51, x1: 339, top: 260, depth: 333 });
    expect(binXs(10)).toEqual([33, 69, 105, 141, 177, 213, 249, 285, 321, 357]);
    expect(frameOf(binXs(10), 300, 37, 9)).toEqual({ x0: 15, x1: 375, top: 260, depth: 333 });
  });
});

describe("the stroke's screen-to-rule units (ruling 94)", () => {
  const xs = binXs(12);
  const f = frameOf(xs, 300, 37, 9);
  it('the frame is the bins edge to edge and the house top to its last row', () => {
    expect(f).toEqual({ x0: 33, x1: 357, top: 260, depth: 333 });
  });
  it('x runs 0 to 1 early to late; y is 0 at the stage and 1 at the last row', () => {
    expect(toRule(f, 33, 260)).toEqual({ x: 0, y: 0 });
    expect(toRule(f, 357, 593)).toEqual({ x: 1, y: 1 });
    expect(toRule(f, 195, 426.5)).toEqual({ x: 0.5, y: 0.5 });
    expect(toRule(f, -40, 100)).toEqual({ x: 0, y: 0 }); // off the house is the nearest edge
    expect(toRule(f, 900, 900)).toEqual({ x: 1, y: 1 });
  });
  it("a column's middle lands in that column's bin, and comes back to the same place", () => {
    xs.forEach((x, i) => expect(binOf(toRule(f, x, 300).x, 12)).toBe(i));
    expect(binOf(toRule(f, 194, 300).x, 12)).toBe(5);
    expect(binOf(toRule(f, 196, 300).x, 12)).toBe(6);
    expect(heightY(f, 0)).toBe(260);
    expect(heightY(f, 1)).toBe(593);
    expect(heightY(f, 3)).toBe(593); // a line taller than the house stops at its last row
    expect(heightY(f, toRule(f, 100, 400).y)).toBeCloseTo(400, 9);
  });
  it('the line runs through a point over each column and out to both sides', () => {
    expect(linePath([10, 20, 30], [1, 2, 3])).toBe('M-12.0 1.0 L10.0 1.0 Q10.0 1.0 15.0 1.5 Q20.0 2.0 25.0 2.5 L52.0 3.0');
    expect(areaPath([10, 20, 30], [1, 2, 3], 0)).toBe('M-12.0 1.0 L10.0 1.0 Q10.0 1.0 15.0 1.5 Q20.0 2.0 25.0 2.5 L52.0 3.0 V0 H-12.0Z');
  });
});

describe('your line (ruling 93)', () => {
  const p = (bin: number, y: number) => ({ x: (bin + 0.5) / 12, y });
  it('a touch sets one column; a move fills every column passed, in a straight line', () => {
    let line = paintLine(emptyLine(12), null, p(2, 0.2));
    expect(strokeOf(line)).toEqual([p(2, 0.2)]);
    line = paintLine(line, p(2, 0.2), p(6, 1));
    expect(line.slice(2, 7).map((h) => +(h as number).toFixed(3))).toEqual([0.2, 0.4, 0.6, 0.8, 1]);
    expect(line[1]).toBeNull();
    expect(line[7]).toBeNull();
  });
  it('drawing back over a column replaces it, right to left too', () => {
    let line = paintLine(emptyLine(12), null, p(8, 0.9));
    line = paintLine(line, p(8, 0.9), p(5, 0.3));
    expect(line.slice(5, 9).map((h) => +(h as number).toFixed(3))).toEqual([0.3, 0.5, 0.7, 0.9]);
    line = paintLine(line, null, p(6, 0.1));
    expect(line[6]).toBe(0.1);
  });
  it('the stroke is one point a drawn column, and the rule reads it back as drawn', () => {
    let line = paintLine(emptyLine(12), null, p(3, 0.5));
    expect(drawnHeights(strokeOf(line))).toBeNull(); // one point is no drawing (minPoints 2)
    line = paintLine(line, p(3, 0.5), p(5, 1));
    const stroke = strokeOf(line);
    expect(stroke).toHaveLength(3);
    const h = drawnHeights(stroke)!;
    expect(h.map((x) => +x.toFixed(3))).toEqual([0, 0, 0, 0.5, 0.75, 1, 0, 0, 0, 0, 0, 0]);
    expect(strokeToBins(stroke)!.map((x) => +x.toFixed(2))).toEqual([0, 0, 0, 22.22, 33.33, 44.44, 0, 0, 0, 0, 0, 0]);
  });
  it('a gap between two strokes is filled as the rule fills it; a flat line at nothing is no drawing', () => {
    let line = paintLine(emptyLine(12), null, p(1, 0.4));
    line = paintLine(line, null, p(5, 0.8));
    expect(drawnHeights(strokeOf(line))!.slice(1, 6).map((x) => +x.toFixed(3))).toEqual([0.4, 0.5, 0.6, 0.7, 0.8]);
    let flat = paintLine(emptyLine(12), null, p(1, 0));
    flat = paintLine(flat, p(1, 0), p(9, 0));
    expect(drawnHeights(strokeOf(flat))).toBeNull();
  });
});

describe('the three scores are the signed rules', () => {
  it('Draw: scoreDraw is drawResult on strokeToBins, against the field fieldDay scores', () => {
    for (const card of cards) {
      const real = readPile(card)!;
      const everyone = readDrawings(card);
      expect(everyone).toHaveLength(fieldsFor(card).repeat.longest.length);
      everyone.forEach((d) => expect(d).toHaveLength(BINS));
      expect(readDrawings(card)).toEqual(everyone);
      expect(drawField(card)).toEqual(everyone);
      // a hill drawn late of the notch
      let line = paintLine(emptyLine(BINS), null, { x: 0.3, y: 0.05 });
      line = paintLine(line, { x: 0.3, y: 0.05 }, { x: 0.62, y: 0.9 });
      line = paintLine(line, { x: 0.62, y: 0.9 }, { x: 0.95, y: 0.1 });
      const stroke = strokeOf(line);
      const s = scoreDraw(card, stroke, real)!;
      const by = drawResult(strokeToBins(stroke, BINS)!, real, everyone);
      expect(s.score).toBe(by.score);
      expect(s.badge).toBe(by.badge);
      expect(s.crowdScore).toBe(by.crowdScore);
      expect(s.crowdPoints).toBe(Math.round(by.crowdScore!));
      expect(s.score).toBeGreaterThanOrEqual(0);
      expect(s.score).toBeLessThanOrEqual(100);
      expect(scoreDraw(card, stroke, real)).toEqual(s);
      expect(scoreDraw(card, stroke.slice(0, 1), real)).toBeNull();
      if (readForm(card) === 'draw') {
        // the reveal's crowd and the scorecard's field agree: the field's own Draw is these drawings
        expect(fieldDay(card).paid.read[0]).toBe(Math.round(overlap(everyone[0], real)));
      }
    }
  });
  it('Select: upstairs is the left pile, and the right pick is the real side', () => {
    expect(sideOf('up')).toBe('left');
    expect(sideOf('down')).toBe('right');
    expect(scoreSelect('up', 'up')).toEqual({ right: true, score: selectScore(true) });
    expect(scoreSelect('up', 'down')).toEqual({ right: false, score: 0 });
    expect(selectScore(true)).toBe(100);
  });
  it('Adjust: on five columns the slide reaches 2 either way (G-19 ruling 173); back by the shift is 100; each column out still costs a third (ruling 176)', () => {
    expect(rules().adjust.maxShift).toBe(3); // the signed range, still what a column out costs
    expect(readAdjust().maxShift).toBe(2); // floor((5 - 1) / 2)
    expect(slideLimit()).toBe(2);
    expect(scoreAdjust(2, -2)).toEqual({ out: 0, seats: 0, score: 100 });
    expect(scoreAdjust(2, -1).out).toBe(1);
    expect(scoreAdjust(2, -1).score).toBeCloseTo(66.667, 2);
    expect(scoreAdjust(-1, -1).out).toBe(-2);
    expect(scoreAdjust(-1, -1).score).toBeCloseTo(33.333, 2);
    expect(scoreAdjust(2, 2).score).toBe(0); // four out
    expect(clampSlide(9)).toBe(2);
    expect(clampSlide(-9)).toBe(-2);
    expect(clampSlide(1.4)).toBe(1);
    for (let shift = -2; shift <= 2; shift++) for (let slide = -2; slide <= 2; slide++) expect(scoreAdjust(shift, slide).score).toBe(adjustScore(shift, slide));
  });
});

describe('the day’s read, over 60 cards', () => {
  it('has a pile and what its form needs, the same twice', () => {
    for (const card of cards) {
      const s = readSetup(card)!;
      expect(s).not.toBeNull();
      expect(readSetup(card)).toEqual(s);
      expect(s.pile).toEqual(readPile(card));
      expect(s.pile).toHaveLength(BINS);
      if (s.form === 'select') {
        const by = selectPiles(card, s.pile);
        expect(s.select!.up).toEqual(by.left);
        expect(s.select!.down).toEqual(by.right);
        expect(s.select!.real).toBe(by.realSide === 'left' ? 'up' : 'down');
        expect(s.select![s.select!.real]).toEqual(s.pile);
      } else if (s.form === 'adjust') {
        expect(s.shift).toBe(adjustShift(card, readAdjust()));
        expect(Math.abs(s.shift!)).toBeGreaterThanOrEqual(1);
        expect(Math.abs(s.shift!)).toBeLessThanOrEqual(slideLimit());
        expect(scoreAdjust(s.shift!, -s.shift!).score).toBe(100); // the lamp can always reach the truth
      } else {
        expect(readForm(card)).toBe('draw');
      }
    }
  });
  it('cards 43, 44 and 45 are Draw, Select and Adjust (the play test uses them)', () => {
    expect([43, 44, 45, 46].map((c) => readSetup(c)!.form)).toEqual(['draw', 'select', 'adjust', 'draw']);
  });
});

describe('D2: the faint cards under your line (G-18)', () => {
  it('one per row the line reaches, by hand, never past the house', () => {
    expect(drawnCards([0, 0.5, 1, 0.06, 0.95], 9)).toEqual([0, 5, 9, 1, 9]); // 4.5 rounds up, 0.54 to 1, 8.55 to 9
    expect(drawnCards([1.4, -0.2], 9)).toEqual([9, 0]);
    expect(drawnCards(null, 9)).toBeNull();
  });
});
