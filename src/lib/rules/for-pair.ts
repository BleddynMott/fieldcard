// Pair as one pick (R-22): one shape is lit and you tap its twin; then the four's picks, shown,
// not offered (G-23 ruling 245, revised: R-7's keep or switch left Pair). The board and the score are the signed rules' (pick.ts, merged 27 Nov),
// re-exported so the screen's imports hold; the rest is what Pair's screen needs on top.
import { config } from '../config';
import { crowdFor } from '../crowd';
import type { Shape } from '../events/pair';
import { powInt } from '../dmath';
import { stream } from '../rng';
import type { DareChoice } from './dare';
import { paidFor, placeOf, rightFor, stakeFor, stepResult, type StepResult } from './for-day';
import { screens } from './for-screens';
import { pairPickCard, pairPickScore, type PairPickCard } from './pick';
import { fourFor, majority } from './read';

export { pairPickCard, pairPickScore, type PairPickCard };

const differs = (a: Shape, b: Shape) => Number(a.form !== b.form) + Number(a.kit !== b.kit) + Number(a.style !== b.style);

/**
 * The simulated field's blind taps on today's board, in the field's order: which shape each
 * tapped, and how long a right tap took (null for a wrong one). Built from the old crowd model:
 * a player who made a wrong tap there taps wrong here, mostly on a near-twin of the lit shape.
 * G-20 ruling 187: the old model misses at the same rate whatever the board, so each near-twin
 * on today's board is also a chance (sim.pairNearFool, made up) that a player who found the twin
 * there is fooled here and taps a near-twin instead.
 */
export function pairField(card: number, p = screens().sim): { picks: number[]; ms: (number | null)[] } {
  const board = pairPickCard(card);
  const rng = stream(config.seedName, card, 'pair-field');
  const L = board.shapes[board.lit];
  const others = board.shapes.map((_, i) => i).filter((i) => i !== board.lit && i !== board.twin);
  const near = others.filter((i) => differs(L, board.shapes[i]) === 1);
  const fooled = 1 - powInt(1 - p.pairNearFool, near.length);
  const one = (pool: number[]) => pool[Math.min(pool.length - 1, Math.floor(rng() * pool.length))];
  const picks: number[] = [];
  const ms: (number | null)[] = [];
  for (const pl of crowdFor(card).players) {
    const r = pl.results.pair;
    if (r.wrong > 0) {
      picks.push(one(near.length > 0 && rng() < p.pairNear ? near : others));
      ms.push(null);
    } else if (rng() < fooled) {
      picks.push(one(near));
      ms.push(null);
    } else {
      picks.push(board.twin);
      ms.push(r.ms);
    }
  }
  return { picks, ms };
}

/** How many of today's shapes are a near-twin of the lit one: differ from it in one feature. */
export function nearTwins(card: number): number {
  const board = pairPickCard(card);
  const L = board.shapes[board.lit];
  return board.shapes.filter((s, i) => i !== board.lit && i !== board.twin && differs(L, s) === 1).length;
}

// ---- G-12: what a cut-out shows, the four, and the reveal's fact (rulings 70 to 79) ----------

// G-23 ruling 238: star and cross join, so a board can hold ten near-twins (it held eight)
export const PAIR_FORMS = ['circle', 'square', 'triangle', 'diamond', 'star', 'cross'] as const;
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

/** What finding the twin pays on this card at this time: P, the stake of Pair's lever (G-20
 *  ruling 178, G-19 ruling 171 carried over). Pair scores the twin by the share of the field's
 *  blind taps beaten by time, so P depends on your time only, and says nothing of your tap. */
export function pairStake(card: number, ms: number, field: (number | null)[] = pairField(card).ms): number {
  return pairPickScore(true, ms, field);
}

export interface PairPlay {
  blind: number; // the shape you tapped and locked in
  ms: number; // how long that took
  meet: PairMeet; // the four you met
  kept: boolean; // always true since ruling 245, revised (kept in the record's shape)
}

export interface PairOutcome {
  /** Pair's own score, 0 to 100 (pairPickScore on the tap you locked in): what the number is ranked on. */
  base: number;
  /** The number (G-23 ruling 241): how many in 100 of the crowd the base beats; 0 for a miss. */
  place: number;
  /** The twin, and 50 or more (rightFor, kind 'half'). */
  right: boolean;
  /** What the lever stakes: the number finding the twin pays at your time (ruling 244). */
  stake: number;
  /** What the step pays into Hands (paidFor). */
  paid: number;
  /** Keep or switch's Hunch: 0 since G-23 ruling 245. */
  hunch: number;
  result: StepResult;
}

/** Pair's result from the rules: the one place it is put together (it was in the screen). choice
 *  null: no lever offered, the base as it is. */
export function pairOutcome(card: number, mine: PairPlay, choice: DareChoice | null): PairOutcome {
  const board = pairPickCard(card);
  const field = pairField(card).ms;
  const crowd = mine.meet.crowd;
  // offered: the four disagreed with you (stored as before; nothing is offered since ruling 245, revised)
  const offered = crowd !== undefined && crowd !== mine.blind;
  const kept = offered ? mine.kept : true;
  // G-23 ruling 245 (revised after review): the tap you locked in is your answer, at your time.
  // A switch that counted handed you the four's answer at your blind tap's time (a wrong tap at
  // 0.6 s then a switch paid 64 on average against the crowd's 34), so the screen offers none.
  const twin = mine.blind === board.twin;
  const base = pairPickScore(twin, mine.ms, field);
  const place = placeOf(card, 'pair', base);
  const right = rightFor('pair', { twin, base });
  const stake = stakeFor('pair', place, placeOf(card, 'pair', pairStake(card, mine.ms, field)));
  const paid = paidFor(place, right, choice, stake);
  const hunch = 0;
  const result = stepResult('pair', paid, {
    ...(choice ? { dares: pairDares(choice, right) } : {}),
    play: { blind: mine.blind, ms: mine.ms, four: mine.meet.four, crowd: crowd ?? null, offered, kept, ...(choice ? { choice } : {}) },
  });
  return { base, place, right, stake, paid, hunch, result };
}
