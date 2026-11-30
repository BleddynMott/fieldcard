// G-24 ruling 278 (his "M1 but improved to make fabric flow better and a bit thicker"): the house
// curtains as heavy cloth drawn back to the wings. One half is modelled; the other is its mirror.
//
// Each fold edge k (0 at the wing, n at the middle edge) is a chain of points from the top of the
// stage to the hem. The top point is drawn to the wing on the curtain's easing, the middle edge
// first and the cloth near the wing last, so the folds bunch as the edge reaches them. Every point
// below follows the one above it on a spring and is pulled towards the line between its
// neighbours, so an edge bends in an S and a wave runs down it; the hem trails and swings. The
// weighted hem lifts a little as it swings. Stepped at a fixed rate, so the cloth moves the same
// whatever the frame rate (a test holds this).

export type ClothPoint = { x: number; y: number; v: number };
export type ClothFrame = {
  /** edges[k][j]: fold edge k (0 wing … n middle), point j (0 top … p − 1 hem), in the left half's x */
  edges: ClothPoint[][];
  /** bunch[i], 0 to 1: how far fold i (between edges i and i + 1) has bunched from its width at rest */
  bunch: number[];
  /** the edge's shadow, 1 while closed to 0 once all of the middle edge has left the stage */
  shade: number;
  /** every point is past the wing, off the stage, or travel + trail has run out */
  done: boolean;
  /** once done, why: 'gone' (all of it off the stage) or 'cap' (the time ran out with cloth still on) */
  ended: 'gone' | 'cap' | null;
};
export type ClothOptions = {
  /** folds a half */
  n?: number;
  /** points down a fold edge, top and hem included */
  p?: number;
  /** a half's width at rest (it overlaps the other half a little at the middle) */
  half?: number;
  /** the stage's height */
  height?: number;
  /** the width the cloth bunches to at the wing (--curtain-gather, via packFrom); 0 when unknown */
  pack?: number;
  /** ms for the top of the middle edge to reach the wing (--dur-curtain); held to at least one step */
  travel: number;
  /** ms the cloth by the wing waits before it moves (--dur-curtain-stagger); held to at most 90 % of travel */
  stagger: number;
  /** ms after travel by which the cloth counts as gone, however it still swings (--dur-curtain-trail) */
  trail: number;
  /** the easing of the top's travel, 0..1 → 0..1 */
  ease: (u: number) => number;
};

// The cloth's physics, per second squared: how hard a point follows the one above it, how hard it
// is pulled straight between its neighbours, and its damping. Tuned by eye on the options page
// (design/directions/engage-g24b.html, M1′): heavier than M1, whose hem trailed ~250 px.
const FOLLOW = 120;
const STRAIGHT = 70;
const DAMP = 15;
/** the step, in ms (240 a second) */
const STEP = 1000 / 240;
/** how far past the wing the bunched cloth ends, so none of it is left on the stage */
const PAST = 26;
/** the hem's lift as it swings: px per (px/s) of its speed, at most HEM_LIFT_MAX */
const HEM_LIFT = 0.03;
const HEM_LIFT_MAX = 22;
/** the width of the soft shadow band the middle edge casts on the stage beside it */
export const SHADOW = 30;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function makeCloth(o: ClothOptions) {
  const n = o.n ?? 6;
  const p = o.p ?? 6;
  const half = o.half ?? 198;
  const height = o.height ?? 720;
  if (n < 1 || p < 2) throw new Error('makeCloth: needs a fold and two points down it');
  // the gather and the timings come from tokens: a bad value must not stop a game opening (review 1,
  // finding 4; review 2, E), so they are held in range rather than refused: the gather between none
  // and the whole half, a travel of at least one step, the stagger at most 90 % of it, the trail ≥ 0
  const fin = (v: number | undefined, or: number) => (Number.isFinite(v) ? (v as number) : or);
  const pack = Math.min(half, Math.max(0, fin(o.pack, 0)));
  const travel = Math.max(STEP, fin(o.travel, 0));
  const stagger = Math.min(Math.max(0, fin(o.stagger, 0)), travel * 0.9);
  const trail = Math.max(0, fin(o.trail, 0));
  const rest = (k: number) => (k * half) / n;
  const packed = (k: number) => -pack - PAST + (k * pack) / n;
  const top = (k: number, t: number) => {
    const start = ((n - k) / n) * stagger;
    return lerp(rest(k), packed(k), o.ease(clamp01((t - start) / (travel - start))));
  };
  const edges: ClothPoint[][] = Array.from({ length: n + 1 }, (_, k) => Array.from({ length: p }, (_, j) => ({ x: rest(k), y: (j * height) / (p - 1), v: 0 })));
  let now = 0;

  function frame(t: number): ClothFrame {
    const bunch = Array.from({ length: n }, (_, i) => clamp01(1 - (edges[i + 1][0].x - edges[i][0].x) / (half / n)));
    const gone = edges.every((e) => e.every((q) => q.x < -PAST / 4));
    // the edge's shadow fades as the edge draws back, measured from its furthest point (the hem
    // trails the top), so it stays while any of the edge is on the stage and has gone when all of it
    // has left: nothing snaps away at the wings (review 1, finding 6; review 2, A)
    const far = Math.max(...edges[n].map((q) => q.x));
    const drawn = clamp01((rest(n) - far) / (rest(n) + PAST / 4));
    const done = t > 0 && (gone || t >= travel + trail);
    return { edges, bunch, shade: 1 - drawn, done, ended: done ? (gone ? 'gone' : 'cap') : null };
  }

  return {
    n,
    p,
    /** the cloth at t ms after it starts to move (t never goes back) */
    step(t: number): ClothFrame {
      // past travel + trail the cloth counts as done anyway: a page hidden mid-open (frames paused)
      // must not come back to an hour of steps (review 1, finding 5)
      t = Math.min(t, travel + trail + STEP);
      const h = STEP / 1000;
      // whole steps only, so the cloth at t is the same however the frames fell
      while (now + STEP <= t) {
        now += STEP;
        for (let k = 0; k <= n; k++) {
          const e = edges[k];
          e[0].x = top(k, now);
          for (let j = 1; j < p; j++) {
            const q = e[j];
            const up = e[j - 1].x;
            const mid = j < p - 1 ? (e[j - 1].x + e[j + 1].x) / 2 : up;
            q.v += (FOLLOW * (up - q.x) + STRAIGHT * (mid - q.x) - DAMP * q.v) * h;
            q.x += q.v * h;
          }
          const foot = e[p - 1];
          foot.y = height - Math.min(HEM_LIFT_MAX, Math.abs(foot.v) * HEM_LIFT);
        }
      }
      return frame(t);
    },
  };
}

/** A smooth SVG path through points (Catmull-Rom as cubic Béziers): "M…" when first, else "L…". */
export function smooth(pts: { x: number; y: number }[], first: boolean): string {
  const f = (v: number) => v.toFixed(1);
  let d = `${first ? 'M' : ' L'}${f(pts[0].x)} ${f(pts[0].y)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    d += ` C${f(p1.x + (p2.x - p0.x) / 6)} ${f(p1.y + (p2.y - p0.y) / 6)} ${f(p2.x - (p3.x - p1.x) / 6)} ${f(p2.y - (p3.y - p1.y) / 6)} ${f(p2.x)} ${f(p2.y)}`;
  }
  return d;
}

/** The SVG for one half at a frame: each fold's outline, the hem along the feet, and the soft
 *  shadow band beside the middle edge. mirror draws the right half (x → width − x). */
export function halfPaths(fr: ClothFrame, mirror: boolean, width = 390, shadow = SHADOW) {
  const mx = (x: number) => (mirror ? width - x : x);
  const B = fr.edges.map((pts) => pts.map((q) => ({ x: mx(q.x), y: q.y })));
  const folds: { d: string; bunch: number }[] = [];
  let hem = '';
  for (let i = 0; i < B.length - 1; i++) {
    const a = B[i];
    const b = B[i + 1];
    const fa = a[a.length - 1];
    const fb = b[b.length - 1];
    // the foot of a fold curls under: a scallop between the two feet, never deeper than the fold is wide
    const cy = Math.max(fa.y, fb.y) + Math.min(5 + 9 * fr.bunch[i], Math.abs(fb.x - fa.x) * 0.3);
    const scallop = ` Q${((fa.x + fb.x) / 2).toFixed(1)} ${cy.toFixed(1)} ${fb.x.toFixed(1)} ${fb.y.toFixed(1)}`;
    folds.push({ d: smooth(a, true) + scallop + smooth(b.slice().reverse(), false) + 'Z', bunch: fr.bunch[i] });
    hem += (i === 0 ? `M${fa.x.toFixed(1)} ${fa.y.toFixed(1)}` : '') + scallop;
  }
  const lead = B[B.length - 1];
  const off = mirror ? -shadow : shadow;
  const shade = smooth(lead, true) + smooth(lead.map((q) => ({ x: q.x + off, y: q.y })).reverse(), false) + 'Z';
  return { folds, hem, shade };
}

/** CSS's cubic-bezier(x1, y1, x2, y2) as a function of 0..1 (Newton's method on x, as browsers do). */
export function cubicBezier(x1: number, y1: number, x2: number, y2: number): (u: number) => number {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;
  const X = (t: number) => ((ax * t + bx) * t + cx) * t;
  const Y = (t: number) => ((ay * t + by) * t + cy) * t;
  const dX = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
  return (u) => {
    if (u <= 0) return 0;
    if (u >= 1) return 1;
    let t = u;
    for (let i = 0; i < 8; i++) {
      const d = dX(t);
      if (Math.abs(d) < 1e-6) break;
      t = Math.max(0, Math.min(1, t - (X(t) - u) / d));
    }
    return Y(t);
  };
}

// CSS's named easings, as the spec defines them, so --ease-curtain may be written either way
const NAMED: Record<string, [number, number, number, number]> = {
  linear: [0, 0, 1, 1],
  ease: [0.25, 0.1, 0.25, 1],
  'ease-in': [0.42, 0, 1, 1],
  'ease-out': [0, 0, 0.58, 1],
  'ease-in-out': [0.42, 0, 0.58, 1],
};
/** A CSS easing ("cubic-bezier(.55, 0, .25, 1)" or a named one) → its function; null when it is
 *  neither (steps() and linear() lists are not read), so the caller can say so. */
export function easeFrom(css: string): ((u: number) => number) | null {
  const num = String.raw`\s*([-+]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[-+]?\d+)?)\s*`;
  const m = new RegExp(String.raw`^cubic-bezier\(${num},${num},${num},${num}\)$`, 'i').exec(css.trim());
  if (m) {
    const v = [Number(m[1]), Number(m[2]), Number(m[3]), Number(m[4])];
    // as CSS: four finite numbers, the two x within 0..1, or the easing is invalid (review 2, D)
    if (!v.every(Number.isFinite) || v[0] < 0 || v[0] > 1 || v[2] < 0 || v[2] > 1) return null;
    return cubicBezier(v[0], v[1], v[2], v[3]);
  }
  const k = NAMED[css.trim().toLowerCase()];
  return k ? cubicBezier(...k) : null;
}

/** The gather token (--curtain-gather: a share of the half as a fraction, .22, or as a percentage,
 *  22%) → the bunched width in px; null when it is neither, or outside 0..1, for the caller to say so. */
export function packFrom(raw: string, half: number): number | null {
  const m = /^(\+?(?:\d+(?:\.\d+)?|\.\d+)(?:e[-+]?\d+)?)(%?)$/i.exec(raw.trim());
  if (!m) return null;
  const share = Number(m[1]) / (m[2] ? 100 : 1);
  return Number.isFinite(share) && share >= 0 && share <= 1 ? share * half : null;
}
