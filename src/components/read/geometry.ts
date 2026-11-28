// Where the graph read's twelve bins sit in the 390 by 720 drawing, and how a finger's place in
// the drawing becomes the rule's stroke units. Geometry only (G-05 ruling 4); no colour or size.
import type { StrokePoint } from '../../lib/rules/read';

/** A seat's width: the house's own column step (lib/stage.ts CX), or the wider step of its
 *  ten-column house (CX10) when there are ten columns or fewer, so the seats still fill the house;
 *  five columns or fewer (the read on Repeat's rounds, G-19 ruling 173) stand 64 apart. */
export const STEP = 27;
export const stepOf = (bins: number): number => (bins <= 5 ? 64 : bins <= 10 ? 36 : STEP);
const MID = 195;

/** The middle of each bin's column: the bins centred on the stage (ruling 90). Twelve bins sit at
 *  46.5 to 343.5, so the notch (the join of the two middle bins) is the middle of the stage. */
export const binXs = (bins: number): number[] => Array.from({ length: bins }, (_, k) => MID + (k - (bins - 1) / 2) * stepOf(bins));

/** The two columns either side of the notch: the bulbs its ring goes round. */
export const notchCols = (bins: number): [number, number] => [Math.ceil(bins / 2) - 1, Math.floor(bins / 2)];

/** The part of the drawing a line is drawn in: left and right edges of the bins, the line's
 *  level over an empty column (top), and how far down the house a full column reaches (depth). */
export interface Frame {
  x0: number;
  x1: number;
  top: number;
  depth: number;
}

/** As the picked page's line10 has it: the line is 40 above a row's foot, a row lower a card. */
export const frameOf = (xs: number[], y0: number, dy: number, rows: number): Frame => {
  const half = (xs.length > 1 ? xs[1] - xs[0] : STEP) / 2;
  return { x0: xs[0] - half, x1: xs[xs.length - 1] + half, top: y0 - 40, depth: rows * dy };
};

const unit = (x: number) => Math.min(1, Math.max(0, x));

/** A point of the drawing in the rule's units: x 0 to 1 along the axis (early to late), y 0 to 1
 *  height, where height is how far down the house the cards reach (ruling 94). */
export const toRule = (f: Frame, sx: number, sy: number): StrokePoint => ({ x: unit((sx - f.x0) / (f.x1 - f.x0)), y: unit((sy - f.top) / f.depth) });

/** Where a height (0 to 1) is drawn. A line taller than the house stops at its last row. */
export const heightY = (f: Frame, h: number, max = 1): number => f.top + Math.min(max, Math.max(0, h)) * f.depth;

/** The picked page's line10: a smooth line through a point over each column, run out level to
 *  both sides. */
export function linePath(xs: number[], ys: number[]): string {
  const n = xs.length;
  const f = (v: number) => v.toFixed(1);
  let d = `M${f(xs[0] - 22)} ${f(ys[0])} L${f(xs[0])} ${f(ys[0])}`;
  for (let i = 0; i < n - 1; i++) d += ` Q${f(xs[i])} ${f(ys[i])} ${f((xs[i] + xs[i + 1]) / 2)} ${f((ys[i] + ys[i + 1]) / 2)}`;
  return d + ` L${f(xs[n - 1] + 22)} ${f(ys[n - 1])}`;
}

/** The same line closed back along its top: the light between the stage and your line. */
export const areaPath = (xs: number[], ys: number[], top: number): string => `${linePath(xs, ys)} V${top} H${(xs[0] - 22).toFixed(1)}Z`;
