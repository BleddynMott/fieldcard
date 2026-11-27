// R-22 (Pair as one pick) and R-23 (Count's look at five), his reply of 27 Nov. Pure and seeded;
// the numbers are in config "rules" (countLook, meet, traps).
import { config, pairParams } from '../config';
import { generatePair, type Shape } from '../events/pair';
import { stream } from '../rng';
import { isTrap, mostPickedWrong } from './layers';
import { rules } from './params';
import { drawSome } from './read';

// ---- R-22: Pair, one pick ---------------------------------------------------------------------

export type Feature = 'form' | 'kit' | 'style';
const FEATURES: Feature[] = ['form', 'kit', 'style'];
const keyOf = (s: Shape) => `${s.form}.${s.kit}.${s.style}`;

export interface PairPickCard {
  shapes: Shape[];
  lit: number; // the shape shown lit; you tap its twin
  twin: number; // the right answer
  decoy: number | null; // R-22's trap shape, on a trap day; null otherwise
  made: boolean; // the decoy was placed today (false: it was already on the board)
  trapFeature: Feature | null;
}

/** Which one feature a wrong pick differs from the lit shape in, or 'other' (two or more, or none). */
export function wrongFeature(lit: Shape, picked: Shape): Feature | 'other' {
  const diff = FEATURES.filter((f) => lit[f] !== picked[f]);
  return diff.length === 1 ? diff[0] : 'other';
}

/**
 * R-22: G-02's Pair board, with one of the identical two lit (seeded); the answer is the other.
 * On a Z1 trap day for Pair, the trap feature is the one yesterday's wrong picks most often
 * differed in alone ('other' left out first, K05 round 5, 8; a tie goes to the lowest key). One
 * shape that isn't a near-twin of the lit shape becomes one, differing only in that feature, with
 * a value not already on the board. If every such value is already on the board (G-02 builds the
 * board round near-twins), the trap is already there: decoy is that near-twin and `made` is false
 * (K05 round 5, 9). decoy is null only off a trap day, with no single-feature wrong picks
 * yesterday, or if no shape can carry it. yesterdayWrong is wrongFeature of yesterday's wrong
 * picks. Known gap (K05 round 5, 10): no simulated field feeds it yet; G-03 or the screen task does.
 */
export function pairPickCard(card: number, yesterdayWrong: (Feature | 'other')[] = [], pp = pairParams()): PairPickCard {
  const base = generatePair(card, pp);
  const rng = stream(config.seedName, card, 'pair-pick');
  const [a, b] = base.pair;
  const lit = rng() < 0.5 ? a : b;
  const twin = lit === a ? b : a;
  const shapes = base.shapes.map((s) => ({ ...s }));
  const none = { shapes, lit, twin, decoy: null, made: false, trapFeature: null };
  const feature = (mostPickedWrong(yesterdayWrong.filter((w) => w !== 'other')) ?? null) as Feature | null;
  if (!feature || !isTrap(card, 'pair')) return none;
  const L = shapes[lit];
  const sizes: Record<Feature, number> = { form: pp.forms, kit: config.kits.length, style: pp.styles };
  const onBoard = new Set(shapes.map(keyOf));
  const values = Array.from({ length: sizes[feature] }, (_, v) => v).filter((v) => v !== L[feature] && !onBoard.has(keyOf({ ...L, [feature]: v })));
  const far = shapes.map((_, i) => i).filter((i) => i !== lit && i !== twin && wrongFeature(L, shapes[i]) === 'other');
  if (values.length > 0 && far.length > 0) {
    const at = far[Math.floor(rng() * far.length)];
    shapes[at] = { ...L, [feature]: values[Math.floor(rng() * values.length)] };
    return { shapes, lit, twin, decoy: at, made: true, trapFeature: feature };
  }
  const already = shapes.map((_, i) => i).filter((i) => i !== lit && i !== twin && wrongFeature(L, shapes[i]) === feature);
  if (already.length === 0) return { ...none, trapFeature: feature };
  return { shapes, lit, twin, decoy: already[Math.floor(rng() * already.length)], made: false, trapFeature: feature };
}

/**
 * R-22: Pair's score, 0 to 100, rounded (R-20: each event rounded before its dare). It scores the
 * blind tap: its rightness and its time (K05 round 5, 11). Keep or switch after the four is
 * R-7's Hunch, scored apart, so switching to the four can't buy the score. Wrong scores 0. Right
 * scores the share of the field's blind taps beaten by time: a wrong one (null) is beaten, a
 * slower one is beaten, ties count half. An empty field scores 50 (R-10).
 */
export function pairPickScore(right: boolean, ms: number, field: (number | null)[]): number {
  if (!(Number.isFinite(ms) && ms >= 0)) throw new Error('pairPickScore: ms must be 0 or more');
  if (field.some((f) => f !== null && !(Number.isFinite(f) && f >= 0))) throw new Error('pairPickScore: field times must be 0 or more, or null');
  if (!right) return 0;
  if (field.length === 0) return 50;
  let s = 0;
  for (const f of field) {
    if (f === null || f > ms) s += 1;
    else if (f === ms) s += 0.5;
  }
  return Math.round((s / field.length) * 100);
}

// ---- R-23: Count's look at five ---------------------------------------------------------------

/** R-23: does Count offer the look on this card? Seeded, countLook.share of days. On those days
 *  Count has no double or bank. */
export function countLooks(card: number, p = rules().countLook): boolean {
  return stream(config.seedName, card, 'count-look')() < p.share;
}

export type DoubleEvent = 'count' | 'pair' | 'sort' | 'hideSeek'; // hideSeek is no G-02 EventId

/** R-23 (K05 round 5, 16): which events carry double or bank on a card. Pair, Sort and Hide and
 *  Seek always; Count only on a day it doesn't offer the look. */
export function doubleOn(card: number, p = rules().countLook): DoubleEvent[] {
  return countLooks(card, p) ? ['pair', 'sort', 'hideSeek'] : ['count', 'pair', 'sort', 'hideSeek'];
}

/** R-23: the field players whose answers one player sees, countLook.others of them, seeded by
 *  card and the player's own key (as R-11's four). */
export function lookFor(card: number, playerKey: string, fieldSize: number, p = rules().countLook): number[] {
  return drawSome(fieldSize, p.others, stream(config.seedName, card, `look:${playerKey}`));
}

export interface LookRecord {
  looked: boolean;
  changed: boolean; // changed their number after looking (needs looked)
  better: boolean; // the changed number was closer to the truth than the blind one (needs changed)
}

export interface LookLine {
  players: number;
  looked: number; // counts, as the spec says (K05 round 5, 18)
  changed: number;
  better: number;
  lookedPct: number | null; // null under countLook.minGroup players
  changedPct: number | null; // of the lookers; null under countLook.minGroup lookers
  betterPct: number | null; // of the changers; null under countLook.minGroup changers
}

/** R-23: Count's reveal line from today's records: how many looked, how many of the lookers
 *  changed, how many of the changers got closer, as counts and whole percents. A percent of fewer
 *  than countLook.minGroup players is null, as peekLine (one changer is no "100%"). An empty field
 *  gives no line. A record that changed without looking, or got better without changing, throws. */
export function lookLine(records: LookRecord[], p = rules().countLook): LookLine | null {
  if (records.some((r) => (r.changed && !r.looked) || (r.better && !r.changed))) throw new Error('lookLine: changed needs looked, better needs changed');
  if (records.length === 0) return null;
  const looked = records.filter((r) => r.looked).length;
  const changed = records.filter((r) => r.changed).length;
  const better = records.filter((r) => r.better).length;
  const pct = (k: number, n: number) => (n < p.minGroup ? null : Math.round((k / n) * 100));
  return { players: records.length, looked, changed, better, lookedPct: pct(looked, records.length), changedPct: pct(changed, looked), betterPct: pct(better, changed) };
}
