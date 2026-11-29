// Hide and Seek (G-00c V3; G-00d Q5). One playground a day; Hide is played first and both reveals
// stay sealed until both are played (the screens' job). In Dare the scores are points, in Read Hunch.
import { config } from '../config';
import { stream, type Rng } from '../rng';
import { rules } from './params';

export interface Spot {
  id: number;
  kind: number; // index into config rules.hideSeek.kinds
  x: number; // 0..1 across the playground
  y: number; // 0..1 down it
}

export interface Point {
  x: number;
  y: number;
}

const dist = (a: Point, b: Point) => Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y));

/** Today's playground: `spots` spots of different kinds, kept `minGap` apart, new every card. */
export function generatePlayground(card: number, p = rules().hideSeek): Spot[] {
  if (p.spots > p.kinds.length) throw new Error('hideSeek: more spots than kinds');
  const rng = stream(config.seedName, card, 'playground');
  const kinds = order(rng, p.kinds.length).slice(0, p.spots);
  const spots: Spot[] = [];
  for (const kind of kinds) {
    let placed: Spot | null = null;
    for (let t = 0; t < p.placeTries && !placed; t++) {
      const c = { x: p.edge + rng() * (1 - 2 * p.edge), y: p.edge + rng() * (1 - 2 * p.edge) };
      if (spots.every((s) => dist(s, c) >= p.minGap)) placed = { id: spots.length, kind, ...c };
    }
    if (!placed) throw new Error(`hideSeek: could not place ${p.spots} spots ${p.minGap} apart on card ${card}`);
    spots.push(placed);
  }
  return spots;
}

function order(rng: Rng, n: number): number[] {
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.min(i, Math.floor(rng() * (i + 1)));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Hide: share of the field's seeks that would NOT have found your spot, 0 to 100. */
export function hideScore(spot: Point, fieldSeeks: Point[], p = rules().hideSeek): number {
  if (fieldSeeks.length === 0) return 50;
  const missed = fieldSeeks.filter((s) => dist(s, spot) > p.seekRadius).length;
  return (missed / fieldSeeks.length) * 100;
}

/** Seek: share of the field's hiders within seekRadius of your tap, 0 to 100. */
export function seekScore(tap: Point, fieldHides: Point[], p = rules().hideSeek): number {
  if (fieldHides.length === 0) return 50;
  const found = fieldHides.filter((h) => dist(h, tap) <= p.seekRadius).length;
  return (found / fieldHides.length) * 100;
}

// ---- G-23 ruling 233: each half against the best there was that day ---------------------------
// The raw shares above stay as facts for the plates; the points are these. The raw Seek share
// could never pass about 15 (the busiest piece holds about 15 in 100), so the event sat near 55.

/** How many of the points lie within seekRadius of q. */
const within = (q: Point, pts: Point[], r: number) => pts.filter((s) => dist(s, q) <= r).length;

/** The most of these points one tap could have lit: the best disc of radius r. A best disc can
 *  always be moved until a point sits at its centre or two sit on its rim, so those centres are
 *  enough. Points at the same place (hiders stand on a piece) are tried once. */
export function mostOneTapFinds(pts: Point[], p = rules().hideSeek): number {
  const r = p.seekRadius;
  const at = [...new Map(pts.map((q) => [`${q.x},${q.y}`, q])).values()];
  const cands: Point[] = [...at];
  for (let i = 0; i < at.length; i++)
    for (let j = i + 1; j < at.length; j++) {
      const a = at[i];
      const b = at[j];
      const d = dist(a, b);
      if (d === 0 || d > 2 * r) continue;
      const h = Math.sqrt(Math.max(0, r * r - (d / 2) * (d / 2)));
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;
      const ux = (b.x - a.x) / d;
      const uy = (b.y - a.y) / d;
      cands.push({ x: mx - uy * h, y: my + ux * h }, { x: mx + uy * h, y: my - ux * h });
    }
  // a hair of slack for the two on the rim; the count itself is the rule's (<= r)
  return Math.max(0, ...cands.map((c) => within(c, pts, r + 1e-9)));
}

/** Seek, ruling 233: the hiders your tap lit over the most one tap could have lit, 0 to 100.
 *  Lighting the biggest crowd there was pays 100; an empty piece pays 0. */
export function seekPoints(tap: Point, fieldHides: Point[], p = rules().hideSeek): number {
  if (fieldHides.length === 0) return 50;
  const found = within(tap, fieldHides, p.seekRadius);
  const best = Math.max(found, mostOneTapFinds(fieldHides, p));
  return best === 0 ? 0 : (found / best) * 100;
}

/** Hide, ruling 233: 100 behind the piece the fewest looks reached that day, 0 behind the piece
 *  the most reached, in between by looks. Looks spill onto a piece from its neighbours, so even
 *  the quietest piece is rarely missed by all; it is still the best hiding place there was. */
export function hidePoints(spot: Point, fieldSeeks: Point[], playground: Point[], p = rules().hideSeek): number {
  if (fieldSeeks.length === 0) return 50;
  const looked = within(spot, fieldSeeks, p.seekRadius);
  const each = playground.map((s) => within(s, fieldSeeks, p.seekRadius));
  const most = Math.max(looked, ...each);
  const least = Math.min(looked, ...each);
  return most === least ? 100 : ((most - looked) / (most - least)) * 100;
}

/** The spots that lie within seekRadius of a tap: what the reveal rings. */
export function spotsFound(tap: Point, spots: Spot[], p = rules().hideSeek): number[] {
  return spots.filter((s) => dist(s, tap) <= p.seekRadius).map((s) => s.id);
}
