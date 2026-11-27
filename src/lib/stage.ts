// The drawing every screen shares: 390 by 720, as the picked page draws it (G-05 ruling 3).
// Geometry only; every colour, typeface and type size is a token (design/tokens.css).
import { mulberry32, type Rng } from './rng';

export const W = 390;
export const H = 720;
/** The middle of the stage: the vanishing point of its boards. */
export const VP = 195;
/** The thirteen columns of the house and of the bulb bar. */
export const CX = Array.from({ length: 13 }, (_, c) => 33 + c * 27);
/** Ten columns, for a small house under a question (the four, Repeat's bank). */
export const CX10 = Array.from({ length: 10 }, (_, c) => 33 + c * 36);

export type BulbKind = 'on' | 'you' | 'off' | 'dim' | 'trail';
export type Tone = 'you' | 'crowd' | 'cream' | 'amber' | 'mute' | 'truth' | 'lose' | 'sub' | 'you-dim';

/** A token as a paint value: tone('you') is var(--you). */
export const tone = (t: string) => `var(--${t})`;

export interface Who {
  top: string;
  hair: string;
  cut: number;
}

/** One member of the audience: which top and hair they have. Never a meaning, only variety. */
export function who(rng: Rng): Who {
  // the mock-up draws skin first; a head seen from behind does not show it, but the draw is kept
  // so the same seed seats the same house
  rng();
  return { top: `var(--top-${1 + Math.floor(rng() * 6)})`, hair: `var(--hair-${1 + Math.floor(rng() * 6)})`, cut: Math.floor(rng() * 5) };
}

export const seeded = (seed: number): Rng => mulberry32(seed);

/** A point on a half dial: 0 at the left, 100 at the right, 50 at the top. */
export function dialPoint(cx: number, cy: number, radius: number, v: number): [number, number] {
  const a = Math.PI * (1 - v / 100);
  return [cx + radius * Math.cos(a), cy - radius * Math.sin(a)];
}

/** Counts of a field in the house's columns: values are sorted into `cols` equal bins between
 *  from and to, then scaled so the tallest column is `rows` cards. One card is several people
 *  once the field is larger than the house; the screen says "simulated crowd" either way. */
export function columns(values: number[], from: number, to: number, cols = CX.length, rows = 9): number[] {
  if (!(to > from) || cols < 1 || rows < 1) throw new Error('columns: needs to > from, and at least one column and row');
  const bins = Array.from({ length: cols }, () => 0);
  for (const v of values) {
    if (!(v >= from && v <= to)) continue;
    bins[Math.min(cols - 1, Math.floor(((v - from) / (to - from)) * cols))]++;
  }
  const top = Math.max(...bins);
  if (top === 0) return bins;
  return bins.map((n) => (n === 0 ? 0 : Math.max(1, Math.round((n / top) * rows))));
}
