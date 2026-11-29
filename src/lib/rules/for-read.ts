// The graph read's own rules (G-14): what the three forms need between the signed rules (read.ts)
// and the screen. How a share becomes cards in a column, how a finger's line becomes the stroke
// the rule scores, the fact line's number, and each form's score, which is always the signed
// rule's own. Pure and seeded. Rulings 90 to 99 in tasks/G-14-read.md.
import { readAdjust, readAxis, readDrawings, readForm, readPile, selectScore } from './for-day';
import type { ReadForm } from './for-screens';
import { rules } from './params';
import { adjustScore, adjustShift, averageDrawing, drawResult, selectPiles, strokeToBins, type StrokePoint } from './read';

export type Tier = 'up' | 'down';

export interface ReadSetup {
  form: ReadForm;
  /** The real pile: the share of the crowd whose longest round cleared in Repeat was none, 4, 6, 8
   *  or 10 lamps (G-19 ruling 173), fewest on the left. */
  pile: number[];
  /** Select: the two crowds. The rule's left pile is upstairs (ruling 92). */
  select?: { up: number[]; down: number[]; real: Tier };
  /** Adjust: how many bins out of place the crowd is shown. */
  shift?: number;
}

/** What today's read is. null if there is no field to read. If Select cannot make a fake that
 *  differs enough (selectPiles throws, R-4b), the day's form is Draw instead (ruling 97). */
export function readSetup(card: number): ReadSetup | null {
  const pile = readPile(card);
  if (!pile) return null;
  const form = readForm(card);
  if (form === 'select') {
    try {
      const s = selectPiles(card, pile);
      return { form, pile, select: { up: s.left, down: s.right, real: s.realSide === 'left' ? 'up' : 'down' } };
    } catch {
      return { form: 'draw', pile };
    }
  }
  if (form === 'adjust') return { form, pile, shift: adjustShift(card, readAdjust()) };
  return { form, pile };
}

/** The rule's side for a tier (ruling 92: left is upstairs). */
export const sideOf = (t: Tier): 'left' | 'right' => (t === 'up' ? 'left' : 'right');

// ---- the house is the graph -------------------------------------------------------------------

/** Shares as heights in rows: the share `top` (the pile's tallest, unless given) is `rows` high. */
export function pileHeights(shares: number[], rows: number, top = Math.max(...shares)): number[] {
  if (!(top > 0)) return shares.map(() => 0);
  return shares.map((s) => (Math.max(0, s) / top) * rows);
}

/** Cards up in each column: the heights to the nearest card, never above the rows. A column with
 *  too few people for half a card shows none (ruling 91). */
export function pileCards(shares: number[], rows: number, top = Math.max(...shares)): number[] {
  return pileHeights(shares, rows, top).map((h) => Math.min(rows, Math.round(h)));
}

/** The same columns moved `by` whole columns (right is positive); what leaves the house is gone. */
export function shiftCols(cols: number[], by: number): number[] {
  const out = cols.map(() => 0);
  cols.forEach((n, i) => {
    const j = i + by;
    if (j >= 0 && j < cols.length) out[j] = n;
  });
  return out;
}

/** The fact line's number: the share whose column is the middle one or further right (the
 *  share that cleared 6 lamps or more, of NONE, 4, 6, 8, 10), and that column's name on the axis. */
export function readFact(pile: number[], axis = readAxis()): { column: number; lamps: string; share: number } {
  if (axis.length !== pile.length) throw new Error('readFact: one name a column');
  const column = Math.floor(pile.length / 2);
  return { column, lamps: axis[column], share: Math.round(pile.reduce((s, x, i) => s + (i >= column ? x : 0), 0)) };
}

// ---- Draw ---------------------------------------------------------------------------------------

/** Your line as the screen keeps it: a height (0 to 1) for each column drawn over, null elsewhere. */
export type Line = (number | null)[];

export const emptyLine = (bins = rules().draw.bins): Line => new Array<number | null>(bins).fill(null);

const unit = (x: number) => Math.min(1, Math.max(0, x));
/** The column a place along the axis (0 to 1) is in, as strokeToBins sorts it. */
export const binOf = (x: number, bins = rules().draw.bins): number => Math.min(bins - 1, Math.max(0, Math.floor(unit(x) * bins)));

/** The finger moved from `from` to `to` (rule units; from is null where it first touched): every
 *  column it passed over takes the line's height there; coming back over a column replaces it
 *  (ruling 93). */
export function paintLine(line: Line, from: StrokePoint | null, to: StrokePoint): Line {
  const out = line.slice();
  const bins = out.length;
  const b = binOf(to.x, bins);
  out[b] = unit(to.y);
  if (!from) return out;
  const a = binOf(from.x, bins);
  out[a] = out[a] ?? unit(from.y);
  const step = b > a ? 1 : -1;
  for (let i = a + step; i !== b && a !== b; i += step) out[i] = unit(from.y) + ((unit(to.y) - unit(from.y)) * (i - a)) / (b - a);
  return out;
}

/** The stroke the rule scores and the day stores: one point a drawn column, at its middle. */
export function strokeOf(line: Line): StrokePoint[] {
  const out: StrokePoint[] = [];
  line.forEach((h, i) => {
    if (h !== null) out.push({ x: (i + 0.5) / line.length, y: h });
  });
  return out;
}

/** The line as the rule reads the stroke (gaps filled, nothing outside it), back in heights of
 *  0 to 1, so what you see is what is scored. null while there is no drawing. */
export function drawnHeights(stroke: StrokePoint[], bins = rules().draw.bins): number[] | null {
  const shares = strokeToBins(stroke, bins);
  if (!shares) return null;
  const top = Math.max(...stroke.map((p) => unit(p.y)));
  return pileHeights(shares, top);
}

/** D2 (G-18): the faint cards under your line while you draw, one per row it reaches in that
 *  column. drawn is drawnHeights' 0 to 1 per column (how far down the house the line runs). Not a
 *  score: it only shows the line in people. */
export function drawnCards(drawn: number[] | null, rows: number): number[] | null {
  return drawn ? drawn.map((h) => Math.min(rows, Math.max(0, Math.round(h * rows)))) : null;
}

/** Everyone's drawings, exactly as fieldDay scores the field's Draw. */
export const drawField = (card: number): number[][] => readDrawings(card);

export interface DrawScore {
  mine: number[]; // your drawing as shares
  average: number[] | null; // everyone's average drawing
  score: number;
  crowdScore: number | null; // what everyone's average drawing scores
  crowdPoints: number | null; // the same as whole points, for the reveal's line
  badge: boolean;
}

/** Draw's score for a stroke: the signed drawResult. null if the stroke is no drawing. */
export function scoreDraw(card: number, stroke: StrokePoint[], real: number[]): DrawScore | null {
  const mine = strokeToBins(stroke, real.length);
  if (!mine) return null;
  const everyone = drawField(card);
  const r = drawResult(mine, real, everyone);
  return { mine, average: averageDrawing(everyone), ...r, crowdPoints: r.crowdScore === null ? null : Math.round(r.crowdScore) };
}

// ---- Select -------------------------------------------------------------------------------------

export function scoreSelect(real: Tier, picked: Tier): { right: boolean; score: number } {
  const right = picked === real;
  return { right, score: selectScore(right) };
}

// ---- Adjust -------------------------------------------------------------------------------------

/** How far the lamp slides either way, in bins: the signed range shrunk to the read's columns. */
export const slideLimit = (): number => readAdjust().maxShift;
export const clampSlide = (n: number): number => Math.min(slideLimit(), Math.max(-slideLimit(), Math.round(n)));

/** Adjust's score, and how far out of place you left the crowd: `out` signed (right is positive),
 *  `seats` how many. */
export function scoreAdjust(shift: number, slide: number): { out: number; seats: number; score: number } {
  // scored on the signed range, so a column out still costs a third (G-19 ruling 176); only the
  // slide and the puzzle's shift are kept to readAdjust's range
  return { out: shift + slide, seats: Math.abs(shift + slide), score: adjustScore(shift, slide) };
}
