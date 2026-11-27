// Stop on the open track, scored "most to least", 0 to 100 (R-19), and the free peek (R-21).
// STAND-IN (G-05 ruling 6): the rules session has these on its own branch (g02b-rules, 1996e59:
// dare.ts, fields.ts), not merged here. The names and meanings here match theirs, so merging is a swap of
// imports. The signed 1-to-5 price (openStopPrice) is untouched and stays for the probes.
import { config } from '../config';
import { stream } from '../rng';
import { sharesWithin } from '../stats';
import { fieldsFor } from './fields';
import { values } from './field';
import { screens } from './for-screens';
import { rules } from './params';

const EDGE = 1e-9; // floating-point slack, share of the track; not a game number

/** The first index in sorted whose value is above v (strict) or at least v (not strict). */
function cut(sorted: number[], v: number, strict: boolean): number {
  let lo = 0;
  let hi = sorted.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (strict ? sorted[mid] <= v : sorted[mid] < v) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

const nearCount = (x: number, sorted: number[], w: number) => cut(sorted, x + w + EDGE, true) - cut(sorted, x - w - EDGE, false);

/** R-19b: at an end of the track part of the window is off it, so a count there is scaled up by
 *  the full window over the part on the track. Exactly 1 away from the ends. */
function endScale(x: number, w: number): number {
  const d = Math.min(x, 1 - x);
  return d >= w ? 1 : (2 * w) / (w + d);
}

const business = (count: number, x: number, w: number) => Math.round(count * endScale(x, w) * 1e6) / 1e6;

function check(pos: number, field: number[], w: number, who: string) {
  if (!(pos >= 0 && pos <= 1) || field.some((x) => !(x >= 0 && x <= 1))) throw new Error(`${who}: places must be 0 to 1`);
  if (!(w > 0 && w < 0.5)) throw new Error(`${who}: openWindow must be above 0 and under 0.5`);
}

/**
 * R-19: one go on the open track, 0 to 100: the share of that go's field whose spot was busier
 * than yours, ties counting half. A spot's business is how many others (you included, for them)
 * stopped within +-openWindow of it, scaled at the ends. An empty field scores 50.
 */
export function openStopScore(pos: number, field: number[], p = rules().dareStop): number {
  const w = p.openWindow;
  check(pos, field, w, 'openStopScore');
  if (field.length === 0) return 50;
  const sorted = field.slice().sort((a, b) => a - b);
  const mine = business(nearCount(pos, sorted, w), pos, w);
  let s = 0;
  for (const x of field) {
    const youNear = pos >= x - w - EDGE && pos <= x + w + EDGE ? 1 : 0; // the same cut as nearCount
    const theirs = business(nearCount(x, sorted, w) - 1 + youNear, x, w);
    if (theirs > mine) s += 1;
    else if (theirs === mine) s += 0.5;
  }
  return (s / field.length) * 100;
}

/** R-19: the event's points, the average of the three goes' scores, rounded, 0 to 100. */
export function openStopPoints(places: number[], fields: number[][], p = rules().dareStop): number {
  if (places.length === 0 || places.length !== fields.length) throw new Error('openStopPoints: one field per go');
  return Math.round(places.reduce((s, x, i) => s + openStopScore(x, fields[i], p), 0) / places.length);
}

/** R-19 for every member of one go's field, each against the others. */
export function openStopScoresWithin(field: number[], p = rules().dareStop): number[] {
  const w = p.openWindow;
  check(0, field, w, 'openStopScoresWithin');
  const sorted = field.slice().sort((a, b) => a - b);
  return sharesWithin(field.map((x) => [business(nearCount(x, sorted, w) - 1, x, w)]));
}

/** R-21: what the peek shows: yesterday's three goes, pooled, as places 0 to 1. null on card 1. */
export function peekField(card: number): number[] | null {
  if (card < 2) return null;
  return fieldsFor(card - 1).openStop.places.flatMap((go) => values(go));
}

export interface PeekRecord {
  peeked: boolean;
  points: number; // the open track's points, 0 to 100
}

/** R-21: the reveal's line: the peekers' average points and the rest's, rounded. null if either
 *  group is under minGroup, so no line shows rather than an average of two people. */
export function peekLine(records: PeekRecord[], p = screens().peek): { peekers: number; rest: number; peeked: number; others: number } | null {
  const a = records.filter((r) => r.peeked);
  const b = records.filter((r) => !r.peeked);
  if (a.length < p.minGroup || b.length < p.minGroup) return null;
  const avg = (rs: PeekRecord[]) => Math.round(rs.reduce((s, r) => s + r.points, 0) / rs.length);
  return { peekers: avg(a), rest: avg(b), peeked: a.length, others: b.length };
}

/** Each simulated player's open-track points today (0 to 100), in the field's order. */
export function simStopPoints(card: number): number[] {
  const goes = fieldsFor(card).openStop.places.map((go) => openStopScoresWithin(values(go)));
  const n = goes[0]?.length ?? 0;
  return Array.from({ length: n }, (_, i) => Math.round(goes.reduce((s, g) => s + g[i], 0) / goes.length));
}

/** Today's peekers line from the simulated field, with you in it. Simulated players are flagged
 *  as peekers at random (screens.peek.simShare) and play the same habits either way, so the two
 *  averages differ by chance only, until the rules session's followers are merged. */
export function simPeekLine(card: number, you: PeekRecord | null = null, p = screens().peek) {
  const rng = stream(config.seedName, card, 'peekers');
  const records: PeekRecord[] = card < 2 ? [] : simStopPoints(card).map((points) => ({ peeked: rng() < p.simShare, points }));
  if (you) records.push(you);
  return peekLine(records, p);
}
