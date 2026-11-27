// Pair as one pick (R-22): one shape is lit and you tap its twin; then the four's picks, and keep
// or switch (R-7). STAND-IN (G-05 ruling 6): pairPickScore matches the rules session's
// function (g02b-rules, not merged here); pairPickCard is the smallest version (no trap-day decoy: nothing feeds it yet).
import { config, pairParams } from '../config';
import { crowdFor } from '../crowd';
import { generatePair, type Shape } from '../events/pair';
import { stream } from '../rng';
import type { DareChoice } from './dare';
import { screens } from './for-screens';
import { fourFor, majority } from './read';

export interface PairPickCard {
  shapes: Shape[];
  lit: number; // the shape shown lit; you tap its twin
  twin: number; // the right answer
}

/** G-02's Pair board with one of the identical two lit (seeded); the answer is the other.
 *  The signature is the rules session's (yesterday's wrong picks feed its trap-day decoy); they
 *  are not used here yet. The shapes are a copy, so a caller cannot change the day's board. */
export function pairPickCard(card: number, _yesterdayWrong: number[] = [], pp = pairParams()): PairPickCard {
  const base = generatePair(card, pp);
  const [a, b] = base.pair;
  const lit = stream(config.seedName, card, 'pair-pick')() < 0.5 ? a : b;
  return { shapes: base.shapes.map((s) => ({ ...s })), lit, twin: lit === a ? b : a };
}

/** R-22: the blind tap's score, 0 to 100, rounded. Wrong scores 0. Right scores the share of the
 *  field's blind taps beaten by time: a wrong one (null) is beaten, a slower one is beaten, ties
 *  count half. An empty field scores 50. Switching afterwards cannot buy it. */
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

const differs = (a: Shape, b: Shape) => Number(a.form !== b.form) + Number(a.kit !== b.kit) + Number(a.style !== b.style);

/**
 * The simulated field's blind taps on today's board, in the field's order: which shape each
 * tapped, and how long a right tap took (null for a wrong one). Built from the old crowd model:
 * a player who made a wrong tap there taps wrong here, mostly on a near-twin of the lit shape.
 */
export function pairField(card: number, p = screens().sim): { picks: number[]; ms: (number | null)[] } {
  const board = pairPickCard(card);
  const rng = stream(config.seedName, card, 'pair-field');
  const L = board.shapes[board.lit];
  const others = board.shapes.map((_, i) => i).filter((i) => i !== board.lit && i !== board.twin);
  const near = others.filter((i) => differs(L, board.shapes[i]) === 1);
  const picks: number[] = [];
  const ms: (number | null)[] = [];
  for (const pl of crowdFor(card).players) {
    const r = pl.results.pair;
    if (r.wrong > 0) {
      const pool = near.length > 0 && rng() < p.pairNear ? near : others;
      picks.push(pool[Math.min(pool.length - 1, Math.floor(rng() * pool.length))]);
      ms.push(null);
    } else {
      picks.push(board.twin);
      ms.push(r.ms);
    }
  }
  return { picks, ms };
}

// ---- G-12: what a cut-out shows, the four, and the reveal's fact (rulings 70 to 79) ----------

export const PAIR_FORMS = ['circle', 'square', 'triangle', 'diamond'] as const;
export const PAIR_STYLES = ['solid', 'outline', 'hole'] as const;

/** What one cut-out shows on the shadow screen. A shadow has no colour, so the kit is the number
 *  of beads threaded on its rod: kit 0 has none, kit 3 has three (ruling 72). */
export interface PairLook {
  form: (typeof PAIR_FORMS)[number];
  style: (typeof PAIR_STYLES)[number];
  beads: number;
}

/** The most beads a rod carries. A board with more kits than this plus one cannot be drawn. */
export const PAIR_BEADS_MAX = 3;

/** The drawn look of a shape. Throws for a form, style or kit the screen has no drawing for, so a
 *  change to the board's numbers can never make two different shapes look the same. */
export function pairLook(s: Shape): PairLook {
  const whole = (n: number, max: number) => Number.isInteger(n) && n >= 0 && n <= max;
  if (!whole(s.form, PAIR_FORMS.length - 1)) throw new Error(`pairLook: no drawing for form ${s.form}`);
  if (!whole(s.style, PAIR_STYLES.length - 1)) throw new Error(`pairLook: no drawing for style ${s.style}`);
  if (!whole(s.kit, PAIR_BEADS_MAX)) throw new Error(`pairLook: no drawing for kit ${s.kit}`);
  return { form: PAIR_FORMS[s.form], style: PAIR_STYLES[s.style], beads: s.kit };
}

/** Two cut-outs look the same exactly when their keys are equal. */
export const lookKey = (l: PairLook): string => `${l.form}.${l.style}.${l.beads}`;

/** How a cut-out is read out: "circle, outline, 2 beads". */
export const lookName = (l: PairLook): string => `${l.form}, ${l.style === 'hole' ? 'with a hole' : l.style}, ${l.beads === 0 ? 'no beads' : l.beads === 1 ? '1 bead' : `${l.beads} beads`}`;

export interface PairMeet {
  who: number[]; // the four's places in the field
  four: number[]; // the shape each of them tapped
  crowd: number | undefined; // their majority: the crowd's answer (undefined for an empty field)
}

/** The four you meet after your blind tap (R-11: seeded by card and your own key), what each
 *  tapped, and their majority. */
export function pairMeet(card: number, playerKey: string): PairMeet {
  const field = pairField(card);
  const who = fourFor(card, playerKey, field.picks.length);
  const four = who.map((i) => field.picks[i]);
  return { who, four, crowd: majority(four) };
}

/** The four's title, as counts: how many of them tapped the shape you did, and how many another. */
export function fourTally(four: number[], mine: number): { same: number; others: number; of: number } {
  const same = four.filter((p) => p === mine).length;
  return { same, others: four.length - same, of: four.length };
}

/** How many in 100 of these taps were the twin, rounded. null for no taps. */
export function foundIn100(picks: number[], twin: number): number | null {
  if (picks.length === 0) return null;
  return Math.round((picks.filter((p) => p === twin).length / picks.length) * 100);
}

/** The reveal's fact: how many in 100 of the field tapped the twin blind. null for an empty field. */
export const pairFound = (card: number): number | null => foundIn100(pairField(card).picks, pairPickCard(card).twin);

/** The step's dares for the day's tally: one lever offered; taken if you doubled; it came off if
 *  you doubled and were right. */
export function pairDares(choice: DareChoice, right: boolean): { taken: number; offered: number; cameOff: number } {
  const taken = choice === 'double' ? 1 : 0;
  return { taken, offered: 1, cameOff: taken === 1 && right ? 1 : 0 };
}
