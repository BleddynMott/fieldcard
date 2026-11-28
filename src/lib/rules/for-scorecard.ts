// What the scorecard says, from the day's record: the footlights (one a game, with what it paid),
// the personality line, and the share text. Nothing here scores anything: the record is fixed when
// the card is finished (for-day.ts dayRecord) and these functions only read it, with the stored
// results for what the record does not hold (a left step, a dare that did not come off). Pure.
// Rulings 110 to 118 in tasks/G-16-scorecard.md.
import { dayScore, doubles, STEPS, type CardStep, type DayRecord, type StepId, type StepResult } from './for-day';
import { findCaption } from './for-find';
import type { Personality } from './layers';

/** A game's name on its footlight: six letters at most, so the card's games fit across a phone
 *  (ruling 110; eight since G-20). */
export const SHORT: Record<StepId, string> = {
  stop: 'STOP',
  count: 'COUNT',
  repeat: 'REPEAT',
  jump: 'JUMP',
  hideseek: 'HIDE',
  pair: 'PAIR',
  sort: 'SORT',
  read: 'GRAPH',
  ink: 'INK',
  find: 'FIND',
};

/** Under the scorecard's number, what you said on Find yourself and how far off (G-18 F2): Find
 *  asked for that number, so the scorecard answers it. null where Find was left or not played, or
 *  where its truth is not the scorecard's number (a card finished before F2, scored on the old
 *  truth: the line would not add up under the sentence). */
export function saidLine(r: StepResult | undefined, better: number): string | null {
  const p = r?.play as { guess?: unknown; gap?: unknown; truth?: unknown } | undefined;
  if (!r || r.abandoned || typeof p?.guess !== 'number' || typeof p.gap !== 'number' || p.truth !== better) return null;
  const cap = findCaption(p.gap);
  return cap === 'SPOT ON' ? `YOU SAID ${p.guess} · SPOT ON` : `YOU SAID ${p.guess} · ${Math.abs(p.gap)} ${cap}`;
}

/** Each game's stage light (DESIGN.md), as a token name; the graph read uses the game it reads. */
export const LIGHT: Record<StepId, string> = { stop: 'stop', count: 'count', repeat: 'repeat', jump: 'jump', hideseek: 'hide', pair: 'pair', sort: 'sort', read: 'repeat', ink: 'ink', find: 'find' };

/** One of the small footlights on a game's stage edge (G-18 S1), one a game of the card: where
 *  you are in it. */
export interface RailLamp {
  step: StepId;
  name: string;
  /** the game on the stage now */
  current: boolean;
  /** played today (it has a result) */
  played: boolean;
  paid: number;
  text: string;
  state: LampState;
}

/** The card's small footlights, from the results so far: the scorecard's lamps, before the card is
 *  finished. at: the game on the stage (null on Home: none). A game not yet played is dark with
 *  no number. */
export function railLamps(results: Partial<Record<StepId, StepResult>>, at: StepId | null): RailLamp[] {
  const paidOf = dayScore(results).paid;
  return STEPS.map((step) => {
    const r = results[step];
    const paid = paidOf[step] ?? 0;
    const state: LampState = r ? lampState(step, r, paid) : 'dark';
    return { step, name: SHORT[step], current: step === at, played: !!r, paid, text: r ? signed(paid) : '', state };
  });
}

/** G-18 FL3: the card's games in three acts, in the card's order: 3, 3 and 2 since G-20 (ruling
 *  184: INK and Find yourself are act III). */
export const ACT_SIZES = [3, 3, 2];
export const ACTS: CardStep[][] = ACT_SIZES.map((_, a) => STEPS.slice(ACT_SIZES.slice(0, a).reduce((x, y) => x + y, 0), ACT_SIZES.slice(0, a + 1).reduce((x, y) => x + y, 0)));
export const ACT_NAME = ['I', 'II', 'III'];
/** Which act a game is in, 0 to 2; -1 for a step off the card. */
export const actOf = (step: StepId): number => ACTS.findIndex((a) => (a as StepId[]).includes(step));

/** The interval after an act (FL3): that act's three lamps with what they paid, the points so far
 *  (the day's points from what is played; never your place, which Find yourself asks for), and
 *  the next act's games by name. act: 0 or 1 (after the third act comes the scorecard). */
export function interval(results: Partial<Record<StepId, StepResult>>, act: 0 | 1): { lamps: RailLamp[]; points: number; next: string[] } {
  const all = railLamps(results, null);
  return { lamps: all.filter((l) => (ACTS[act] as StepId[]).includes(l.step)), points: dayScore(results).points, next: ACTS[act + 1].map((s) => SHORT[s]) };
}

/** What a game's sign says under its name: which act and which of its games (G-18 FL3; 3, 3 and 2 since G-20; FL1 said
 *  GAME n OF 9 · n TO GO). */
export function signSub(step: StepId): string {
  const a = actOf(step);
  if (a < 0) return '';
  return `ACT ${ACT_NAME[a]} · ${(ACTS[a] as StepId[]).indexOf(step) + 1} OF ${ACTS[a].length}`;
}

/** A number with a real minus sign, as the look writes a loss ("−10"). */
export const signed = (n: number): string => (n < 0 ? `−${Math.abs(n)}` : String(n));

/** lit: it paid something. dark: it paid nothing, or less than nothing. lost: a wrong double took
 *  points away. left: the step was left before it finished. */
export type LampState = 'lit' | 'dark' | 'lost' | 'left';

export interface Footlight {
  step: StepId;
  name: string;
  paid: number;
  text: string; // paid, as it is written on the lamp's window
  state: LampState;
}

/** A wrong double on a step that offers double or bank: a dare taken that did not come off, and
 *  points taken away (ruling 112). */
function wrongDouble(step: StepId, r: StepResult | undefined, paid: number): boolean {
  if (!r?.dares || paid >= 0 || !doubles(step)) return false;
  return r.dares.taken > r.dares.cameOff;
}

/** A lamp's state from what its step stored and paid: the one rule for the scorecard's footlights
 *  and the small ones on a game's stage edge (G-18 review of C1, 26). */
function lampState(step: StepId, r: StepResult | undefined, paid: number): LampState {
  return r?.abandoned ? 'left' : paid > 0 ? 'lit' : wrongDouble(step, r, paid) ? 'lost' : 'dark';
}

/** One footlight for each step of the card, in card order (rulings 110 to 113). */
export function footlights(day: DayRecord, results: Partial<Record<StepId, StepResult>>): Footlight[] {
  return STEPS.map((step) => {
    const paid = day.score.paid[step] ?? 0;
    const r = results[step];
    return { step, name: SHORT[step], paid, text: signed(paid), state: lampState(step, r, paid) };
  });
}

const dares = (n: number) => (n === 1 ? 'dare' : 'dares');

/** The line under the personality word, built from the day's numbers. */
export function personalityLine(p: Personality): string {
  return `You took ${p.you.acts} ${dares(p.you.acts)} of ${p.you.chances}. Most take ${p.most.acts}.`;
}

/**
 * The share text (ruling 115): plain text, words and numbers only, no link, nothing about the
 * card's contents. Three lines (no personality word since G-18). While the field is
 * simulated the text says so.
 */
export function shareText(day: DayRecord, card: number): string {
  const s = day.score;
  const lines = [
    `Fieldcard ${card}`,
    `${signed(s.points)} ${Math.abs(s.points) === 1 ? 'point' : 'points'} · better than ${day.better} in 100${day.simulated ? ' · simulated crowd' : ''}`,
    `Hands ${signed(s.hands)} · Hunch ${signed(s.hunch)}`,
  ];
  // no personality word (G-18, his "161 no"): the scorecard shows none, so its text says none
  return lines.join('\n');
}
