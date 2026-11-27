// Where the playground lies on the boarded stage (G-11 ruling 60). The rules measure in the
// playground's 0..1 square; this lays that square on the floor: further back (smaller y) is
// higher on the screen, narrower and smaller, converging as the boards themselves do. Geometry
// only: no score is computed here.
import { VP } from '../../lib/stage';
import type { Point } from '../../lib/rules/hideseek';

/** The stage this game stands on: its horizon and its front edge (Boards' hz and front). */
export const HZ = 196;
export const FRONT = 536;
/** The playground's back and front edges on the screen, its width at the stage front, and the
 *  size of a piece of scenery standing at the stage front. */
export const BACK_Y = 222;
export const FRONT_Y = 496;
export const SPAN = 380;
export const SIZE = 1.25;

/** How much narrower the floor is at this height than at the stage front: the boards run from
 *  0.55 at the horizon to 1 at the front (Boards.svelte). */
export const narrow = (Y: number): number => 0.55 + (0.45 * (Y - HZ)) / (FRONT - HZ);

export interface OnStage {
  x: number;
  y: number;
  s: number; // how big a piece standing there is drawn
}

/** A place on the playground, as a place on the stage floor. */
export function toStage(p: Point): OnStage {
  const y = BACK_Y + p.y * (FRONT_Y - BACK_Y);
  const k = narrow(y);
  return { x: VP + (p.x - 0.5) * SPAN * k, y, s: SIZE * k };
}

/** A piece of scenery `h` tall whose place is p: its middle is drawn on its place, so the
 *  follow spot's pool is on a piece when it is round the piece's middle (the picked page measures
 *  from the middle too). foot: where it stands on the boards. */
export function standing(p: Point, h: number): OnStage & { foot: number } {
  const at = toStage(p);
  return { ...at, foot: at.y + (h * at.s) / 2 };
}

/** A place on the screen, as a place on the playground (not clamped: it may lie off the square). */
export function toFloor(X: number, Y: number): Point {
  return { x: 0.5 + (X - VP) / (SPAN * narrow(Y)), y: (Y - BACK_Y) / (FRONT_Y - BACK_Y) };
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
/** The nearest place on the playground, to four decimals (what is stored). */
export const onPlayground = (p: Point): Point => ({ x: Math.round(clamp01(p.x) * 1e4) / 1e4, y: Math.round(clamp01(p.y) * 1e4) / 1e4 });

/** How many sides the pool's outline is drawn with. */
export const RING_SIDES = 96;

/** The outline, on the stage, of the floor places `radius` from `c`: the follow spot's pool,
 *  as a many-sided shape. A piece's place is inside it when the rule finds it, to within a hair
 *  at the very edge (which pieces are lit is the rule's own answer, not this drawing's). */
export function ringPoints(c: Point, radius: number, n = RING_SIDES): [number, number][] {
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const q = toStage({ x: c.x + radius * Math.cos(a), y: c.y + radius * Math.sin(a) });
    return [q.x, q.y] as [number, number];
  });
}

export const ringPath = (c: Point, radius: number, n = RING_SIDES): string =>
  ringPoints(c, radius, n)
    .map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`)
    .join('') + 'Z';

/** Is a stage point inside an outline? (For the tests: the pool against the rule.) */
export function inside(poly: [number, number][], X: number, Y: number): boolean {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > Y !== yj > Y && X < ((xj - xi) * (Y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}
