// Dare's rules (G-00c round 4: V1, V2, V3, V4). Pure and seeded; every number in config "rules".
import { stopParams, type StopParams } from '../config';
import { generateStop, round, type StopCard } from '../events/stop';
import { clamp, sharesWithin } from '../stats';
import { rules } from './params';

// ---- V1, Stop: the field's stops set the price ---------------------------------------------

/** Floating-point slack at a window's edges, in the unit being compared (% of the track for
 *  stopPrice, 0 to 1 for the open track); not a game number. */
export const EDGE = 1e-9;

/**
 * Price of a stop, 0 or 1 to 5. you and field are signed offsets from the notch's centre, in % of
 * the track (as stopResult's offs); notchHalf is half the notch's width in the same unit.
 * R-2: the field's stops inside the notch, counted within +-window x notch width of yours (clipped
 * at the notch's edges), against what an even spread across the notch would put there.
 */
export function stopPrice(you: number, notchHalf: number, field: number[], p = rules().stopPrice): number {
  if (!(notchHalf > 0)) throw new Error('stopPrice: notchHalf must be positive');
  if (!(p.window > 0) || !(p.crowdedRatio > p.rareRatio)) throw new Error('stopPrice: window must be positive and crowdedRatio above rareRatio');
  if (Math.abs(you) > notchHalf) return 0;
  const inside = field.filter((f) => Math.abs(f) <= notchHalf);
  if (inside.length === 0) return p.maxPrice;
  const w = p.window * 2 * notchHalf;
  const lo = Math.max(-notchHalf, you - w);
  const hi = Math.min(notchHalf, you + w);
  // a hair of slack at the window's edges, so a stop exactly window away counts the same wherever
  // it is on the track (K05 round 3, 20: (0.53 - 0.5) x 100 is 3.0000000000000027)
  const near = inside.filter((f) => f >= lo - EDGE && f <= hi + EDGE).length;
  const expected = (inside.length * (hi - lo)) / (2 * notchHalf);
  const ratio = near / expected;
  if (ratio <= p.rareRatio) return p.maxPrice;
  if (ratio >= p.crowdedRatio) return p.minPrice;
  const t = (p.crowdedRatio - ratio) / (p.crowdedRatio - p.rareRatio);
  return Math.round(p.minPrice + (p.maxPrice - p.minPrice) * t);
}

/** R-14 (his "try 12%", 28 Nov): Dare's Stop uses Stop's goes with its own notch width, the same
 *  every day of the week. Only the width changes, so the goes match plain Stop's. */
export function dareStopParams(sp = stopParams(), p = rules().dareStop): StopParams {
  return { ...sp, notchWidthMonday: p.notchWidth, notchWidthStepPerDay: 0 };
}

export type DareStopCard = StopCard & { mode: 'notch' | 'open' };

/** Dare's Stop card: Stop's goes with the dare's notch width (R-14), and the mode. In 'open' mode
 *  there is no notch: the screen draws none and ignores notch and notchWidth. */
export function dareStopCard(card: number, p = rules().dareStop): DareStopCard {
  return { ...generateStop(card, dareStopParams(stopParams(), p)), mode: p.mode };
}

/** R-19 (his "Surely is just most to least", 27 Nov): open Stop's points are the average of the
 *  goes' openStopScore (one go since G-20 ruling 180; it was three), rounded, 0 to 100. places[i] is your stop on go i, fields[i] that
 *  go's field. (R-15b's 1-to-5 average is gone; openStopPrice stays for the probes.) */
export function openStopPoints(places: number[], fields: number[][], p = rules().dareStop): number {
  if (places.length === 0 || places.length !== fields.length) throw new Error('openStopPoints: one field per go');
  const sum = places.reduce((s, x, i) => s + openStopScore(x, fields[i], p), 0);
  return Math.round(sum / places.length);
}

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

/** How many of a sorted field lie within +-w of x, with EDGE's slack at the window's edges. */
function nearCount(x: number, sorted: number[], w: number): number {
  return cut(sorted, x + w + EDGE, true) - cut(sorted, x - w - EDGE, false);
}

/** R-19b (K05 round 5, 3): the window at an end of the track is part off it, so a count there is
 *  scaled up by the full window over the part on the track: the ends aren't empty by construction.
 *  Exactly 1 away from the ends, and the same at x and 1 - x (K05 round 6, 1 and 2). */
function endScale(x: number, w: number): number {
  const d = Math.min(x, 1 - x);
  return d >= w ? 1 : (2 * w) / (w + d);
}

/** A spot's business: the count times endScale, rounded to 1e-6 so equal counts at mirrored or
 *  far-apart spots compare equal, not by float noise (K05 round 6, 1 to 3). */
const business = (count: number, x: number, w: number) => Math.round(count * endScale(x, w) * 1e6) / 1e6;

const checkPos = (x: number, who: string) => {
  if (!(x >= 0 && x <= 1)) throw new Error(`${who}: places must be 0 to 1`);
};

const checkWindow = (w: number, who: string) => {
  if (!(w > 0 && w < 0.5)) throw new Error(`${who}: openWindow must be above 0 and under 0.5`);
};

/**
 * R-19: one go on the open track, "most to least", 0 to 100: the share of the go's field whose
 * spot was busier than yours, ties counting half. A spot's business is how many *other* players,
 * you included, stopped within +-openWindow of it (K05 round 5, 2: you and they are counted alike),
 * scaled at the ends (R-19b). An empty field scores 50, as shareBeaten does (R-10).
 */
export function openStopScore(pos: number, field: number[], p = rules().dareStop): number {
  checkPos(pos, 'openStopScore');
  field.forEach((x) => checkPos(x, 'openStopScore'));
  checkWindow(p.openWindow, 'openStopScore');
  if (field.length === 0) return 50;
  const w = p.openWindow;
  const sorted = field.slice().sort((a, b) => a - b);
  const mine = business(nearCount(pos, sorted, w), pos, w);
  let s = 0;
  for (const x of field) {
    // you are near x by x's own window, the same cut nearCount uses (K05 round 7, 1)
    const youNear = pos >= x - w - EDGE && pos <= x + w + EDGE ? 1 : 0;
    const theirs = business(nearCount(x, sorted, w) - 1 + youNear, x, w);
    if (theirs > mine) s += 1;
    else if (theirs === mine) s += 0.5;
  }
  return (s / field.length) * 100;
}

/** G-24 ruling 259 (revised after review 1): how many of one go's field stopped somewhere busier
 *  than you, as busy, and quieter, by openStopScore's own comparison, so a headline built on them
 *  says what the score counted: openStopScore = (busier + same / 2) / field.length x 100. */
export function openStopSides(pos: number, field: number[], p = rules().dareStop): { busier: number; same: number; quieter: number } {
  checkPos(pos, 'openStopSides');
  field.forEach((x) => checkPos(x, 'openStopSides'));
  checkWindow(p.openWindow, 'openStopSides');
  const w = p.openWindow;
  const sorted = field.slice().sort((a, b) => a - b);
  const mine = business(nearCount(pos, sorted, w), pos, w);
  const out = { busier: 0, same: 0, quieter: 0 };
  for (const x of field) {
    const youNear = pos >= x - w - EDGE && pos <= x + w + EDGE ? 1 : 0;
    const theirs = business(nearCount(x, sorted, w) - 1 + youNear, x, w);
    if (theirs > mine) out.busier += 1;
    else if (theirs === mine) out.same += 1;
    else out.quieter += 1;
  }
  return out;
}

/** R-19 for every member of one go's field at once, each against the others: exactly
 *  openStopScore(field[i], field without i), in one sort (for the peek line on the simulated field). */
export function openStopScoresWithin(field: number[], p = rules().dareStop): number[] {
  field.forEach((x) => checkPos(x, 'openStopScoresWithin'));
  checkWindow(p.openWindow, 'openStopScoresWithin');
  const w = p.openWindow;
  const sorted = field.slice().sort((a, b) => a - b);
  const busy = field.map((x) => business(nearCount(x, sorted, w) - 1, x, w));
  // lower business is better: rank each against the others, ties half
  return sharesWithin(busy.map((b) => [b]));
}

/** R-19's business for any spot on a track (the field's count near it, scaled at the ends): for
 *  the simulated peekers' thinnest spots. */
export function spotBusiness(x: number, track: number[], p = rules().dareStop): number {
  checkPos(x, 'spotBusiness');
  track.forEach((t) => checkPos(t, 'spotBusiness'));
  checkWindow(p.openWindow, 'spotBusiness');
  const sorted = track.slice().sort((a, b) => a - b);
  return business(nearCount(x, sorted, p.openWindow), x, p.openWindow);
}

// ---- R-21: the free peek at yesterday's open track ----------------------------------------

export interface PeekRecord {
  peeked: boolean;
  points: number; // the open track's points, 0 to 100
}

/** R-21: the open track's reveal line, from today's records: the peekers' average points and the
 *  rest's, rounded. null if either group has fewer than minGroup players: no line, rather than an
 *  average of two people. */
export function peekLine(records: PeekRecord[], p = rules().peek): { peekers: number; rest: number; peeked: number; others: number } | null {
  const a = records.filter((r) => r.peeked);
  const b = records.filter((r) => !r.peeked);
  if (a.length < p.minGroup || b.length < p.minGroup) return null;
  const avg = (rs: PeekRecord[]) => Math.round(rs.reduce((s, r) => s + r.points, 0) / rs.length);
  return { peekers: avg(a), rest: avg(b), peeked: a.length, others: b.length };
}

// ---- R-20: the day's points --------------------------------------------------------------

/** R-20: the day's Points, the sum of each event's points after its dare. Every event comes in
 *  whole (each is rounded before its dare); the rounding here is only a safety net. */
export function dayPoints(events: number[]): number {
  return Math.round(events.reduce((s, x) => s + x, 0));
}

/**
 * For the probes only since R-19 (the game scores openStopScore).
 * R-15, his open Stop (28 Nov: "pick the point to stop that least people have stopped before,
 * then you can see compared to distribution overlayed on top afterwards"). No notch: a stop
 * anywhere on the track pays 1 to 5 by how few of the field stopped near it, on the same go.
 * pos and field are places along the track, 0 to 1. It's stopPrice with the notch the whole
 * track and the window openWindow (a share of the track, each side). The field is hidden until
 * you stop; the reveal lays it over the track.
 */
export function openStopPrice(pos: number, field: number[], p = rules().dareStop, sp = rules().stopPrice): number {
  if (!(pos >= 0 && pos <= 1)) throw new Error('openStopPrice: pos must be 0 to 1');
  const toOff = (x: number) => (x - 0.5) * 100;
  return stopPrice(toOff(pos), 50, field.map(toOff), { ...sp, window: p.openWindow });
}

// ---- V1, Repeat: bank or go on ----------------------------------------------------------------

/** Each round's price: 1 / (share of the field who cleared it), to 0.1, clamped to 1..maxPrice. */
export function repeatPrices(fieldLongest: number[], roundLens: number[], p = rules().repeatBank): number[] {
  return roundLens.map((len) => {
    if (fieldLongest.length === 0) return p.maxPrice;
    const share = fieldLongest.filter((l) => l >= len).length / fieldLongest.length;
    if (share === 0) return p.maxPrice;
    return clamp(round(1 / share, p.decimals), 1, p.maxPrice);
  });
}

export type RepeatOutcome = 'banked' | 'failed' | 'finished';

/**
 * R-20: Repeat on the 0-to-100 scale, rounded (each event rounded before its dare). Banking (or finishing) scores the share of the field whose
 * longest run was shorter than the longest round you cleared (`clearedLen`, 0 if none), ties
 * counting half; failing scores 0. An empty field scores 50 (R-10).
 */
export function repeatScore(clearedLen: number, outcome: RepeatOutcome, fieldLongest: number[]): number {
  if (!(clearedLen >= 0)) throw new Error('repeatScore: clearedLen must be 0 or more');
  if (fieldLongest.some((l) => !(l >= 0))) throw new Error('repeatScore: field lengths must be 0 or more');
  if (outcome === 'failed') return 0;
  if (fieldLongest.length === 0) return 50;
  let s = 0;
  for (const l of fieldLongest) {
    if (l < clearedLen) s += 1;
    else if (l === clearedLen) s += 0.5;
  }
  return Math.round((s / fieldLongest.length) * 100);
}

/** For the probes only since R-20: banking (or clearing the last round) pays the sum of the cleared
 *  rounds' prices; failing pays 0. */
export function repeatPoints(prices: number[], cleared: number, outcome: RepeatOutcome, p = rules().repeatBank): number {
  if (cleared < 0 || cleared > prices.length) throw new Error('repeatPoints: cleared out of range');
  if (outcome === 'failed') return 0;
  if (outcome === 'finished' && cleared !== prices.length) throw new Error('repeatPoints: finished needs every round');
  return round(prices.slice(0, cleared).reduce((s, x) => s + x, 0), p.decimals);
}

// ---- V3, Long jump ----------------------------------------------------------------------------

/**
 * takeoff: distance behind the line (0 is on it); below 0 is over the line, a no-jump.
 * Score: share of the field beaten, 0 to 100; further back is worse, a field no-jump is beaten,
 * ties count half. A no-jump scores 0. An empty field scores 50, as shareBeaten does.
 */
export function longJumpScore(takeoff: number, field: number[]): number {
  if (takeoff < 0) return 0;
  if (field.length === 0) return 50;
  let s = 0;
  for (const f of field) {
    if (f < 0 || f > takeoff) s += 1;
    else if (f === takeoff) s += 0.5;
  }
  return (s / field.length) * 100;
}

// ---- V2, double or bank -----------------------------------------------------------------------

export type DareChoice = 'bank' | 'double';

/** Bank: base if right, 0 if wrong. Double: 2 x base if right, -base if wrong (C7, round 2). */
export function doubleOrBank(right: boolean, base: number, choice: DareChoice, p = rules().double): number {
  if (choice === 'bank') return right ? base * p.bankRight : 0;
  return right ? base * p.doubleRight : base * p.doubleWrong;
}

// ---- V4, hold your day ------------------------------------------------------------------------

/** The multiples the pot climbs through: 1, 1 + step, ... up to max. */
export function ropeLadder(p = rules().rope): number[] {
  const out: number[] = [];
  const n = Math.floor((p.max - 1) / p.step + 1e-9); // never past max (K05 16)
  for (let i = 0; i <= n; i++) out.push(round(1 + i * p.step, p.decimals));
  return out;
}

/** How many of the field the rope holds at multiple m, as a share: capacity / m, at most 1
 *  (R-13: at capacity 1.5 it holds all of it to x1.5, 3 in 4 at x2, half at x3). */
export function ropeHolds(m: number, p = rules().rope): number {
  return Math.min(1, p.capacity / m);
}

/** Share of the field still on the rope as it reaches m: records at m or above. */
export function stillOn(m: number, fieldRecords: number[]): number {
  if (fieldRecords.length === 0) return 0;
  return fieldRecords.filter((r) => r >= m).length / fieldRecords.length;
}

/**
 * The snap. Field entries are ropeRecord values. R-3: an empty field snaps at emptySnap.
 * - 'load' (R-13, his "rethink rope", 28 Nov; NOT SOUND, K05 round 3): the first rung above x1
 *   where more of the field is still on than the rope holds there, or the ceiling: one rung past
 *   the record where the bravest ceilingShare start (the 90th percentile at 0.1), whichever is
 *   lower. With no ceiling (0) and no rung overloaded, it never snaps: the snap is one step past
 *   max, so letting go at max banks it.
 * - 'median' (the signed V4 wording): the multiple by which half the field had let go, the lower
 *   median. It slides when players undercut it (probe A).
 * - 'medianPlus': one rung past the median. Steady, but the same best release every day (A3).
 */
export function snapPoint(fieldRecords: number[], p = rules().rope): number {
  if (p.snapRule === 'rarest') throw new Error("snapPoint: the 'rarest' rope has no snap (R-16); use ropeRarity");
  if (fieldRecords.length === 0) return p.emptySnap;
  const s = fieldRecords.slice().sort((a, b) => a - b);
  const median = s[Math.ceil(s.length / 2) - 1];
  if (p.snapRule === 'median') return median;
  if (p.snapRule === 'medianPlus') return Math.min(round(median + p.step, p.decimals), round(p.max + p.step, p.decimals));
  if (p.snapRule !== 'load') throw new Error(`snapPoint: unknown snapRule ${String(p.snapRule)}`);
  // 'load', with a ceiling one step past where all but ceilingShare had let go (0: no ceiling)
  const top = p.ceilingShare > 0 ? round(s[Math.max(0, Math.ceil(s.length * (1 - p.ceilingShare)) - 1)] + p.step, p.decimals) : Infinity;
  for (const m of ropeLadder(p)) {
    if (m <= 1) continue;
    if (m >= top || stillOn(m, fieldRecords) > ropeHolds(m, p)) return m;
  }
  return Math.min(top, round(p.max + p.step, p.decimals));
}

/**
 * What a player adds to the field: where they let go; if it snapped on them, R-8: one step above
 * the snap ('above'), since they were still holding. Recording them at the snap ('at', the signed
 * wording) makes every record at most the snap, so the lower median can never rise (K05 1).
 */
export function ropeRecord(release: number | null, snap: number, p = rules().rope): number {
  if (release !== null && release < snap) return release;
  // capped at the ladder's top, so holders can't lift the snap past x max (K05 round 2, 1)
  return p.snapped === 'above' ? Math.min(round(snap + p.step, p.decimals), p.max) : snap;
}

/**
 * R-16, his rope (28 Nov, "do mine": "pick the point to stop that least people have stopped
 * before, then you can see compared to distribution overlayed on top afterwards"). snapRule
 * 'rarest': no snap. You let go at a rung, and the price is how few of the field let go at that
 * same rung, against an even spread over the ladder's rungs. It uses the same rare and crowded
 * ratios and the same 1-to-5 price as Stop. You bank dayPoints x price x rarestScale (x0.5 to
 * x2.5 at 0.5). The multiple is only where you let go: paying it as well would make the empty top
 * rungs a sure jackpot. Field records are releases.
 */
export function ropeRarity(release: number, fieldRecords: number[], p = rules().rope, sp = rules().stopPrice): number {
  if (!(sp.crowdedRatio > sp.rareRatio)) throw new Error('ropeRarity: crowdedRatio must be above rareRatio');
  const ladder = ropeLadder(p);
  // rungs compared by index, not bit-exact value (K05 round 4, 8): 1 + 0.1 + 0.1 is 1.2000000000000002
  const rung = (x: number) => Math.round((x - 1) / p.step);
  const mine = rung(release);
  if (mine < 0 || mine >= ladder.length || Math.abs(release - ladder[mine]) > p.step / 4) throw new Error('ropeRarity: release must be a rung');
  if (fieldRecords.length === 0) return sp.maxPrice;
  const share = fieldRecords.filter((r) => rung(r) === mine).length / fieldRecords.length;
  const ratio = share * ladder.length;
  if (ratio <= sp.rareRatio) return sp.maxPrice;
  if (ratio >= sp.crowdedRatio) return sp.minPrice;
  return Math.round(sp.minPrice + ((sp.maxPrice - sp.minPrice) * (sp.crowdedRatio - ratio)) / (sp.crowdedRatio - sp.rareRatio));
}

export function ropeRarestPoints(dayPoints: number, release: number, fieldRecords: number[], p = rules().rope, sp = rules().stopPrice): number {
  return Math.round(dayPoints * ropeRarity(release, fieldRecords, p, sp) * p.rarestScale);
}

/** Letting go below the snap banks dayPoints x your multiple; otherwise you keep snapKeep of it.
 *  Snap rules only ('load', 'median', 'medianPlus'): the 'rarest' rope pays ropeRarestPoints. */
export function ropePoints(dayPoints: number, release: number | null, snap: number, p = rules().rope): number {
  if (release !== null && release < 1) throw new Error('ropePoints: the pot starts at x1');
  if (release !== null && release < snap) return Math.round(dayPoints * release);
  return Math.round(dayPoints * p.snapKeep);
}

/** "braver than N in 10": share of the field who let go before you (ties half), 0 to 100. */
export function braverThan(record: number, fieldRecords: number[]): number {
  if (fieldRecords.length === 0) return 50;
  let s = 0;
  for (const f of fieldRecords) {
    if (f < record) s += 1;
    else if (f === record) s += 0.5;
  }
  return (s / fieldRecords.length) * 100;
}
