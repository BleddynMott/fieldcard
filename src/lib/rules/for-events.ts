// Count, Repeat, Sort, Long jump and Hide and Seek on the 0-to-100 scale (R-20: every event 0 to
// 100 before its dare, each rounded). STAND-IN (G-05 ruling 6): repeatScore matches the rules
// session's uncommitted function of that name. The signed rules they sit on are untouched.
import { dayOfCard, weekdayStep } from '../card';
import { config } from '../config';
import { round } from '../events/stop';
import type { SortResult } from '../events/sort';
import { rankKey } from '../results';
import { between, stream } from '../rng';
import { shareBeaten } from '../stats';
import { longJumpScore, type RepeatOutcome } from './dare';
import { screens } from './for-screens';

/** Count: the share of the field your answer beats on distance from the truth, ties half. */
export function countScore(answer: number, truth: number, fieldAnswers: number[]): number {
  if (!Number.isFinite(answer) || !Number.isFinite(truth) || fieldAnswers.some((a) => !Number.isFinite(a))) throw new Error('countScore: answer, truth and the field must be numbers');
  return Math.round(shareBeaten([Math.abs(answer - truth)], fieldAnswers.map((a) => [Math.abs(a - truth)])));
}

/** R-20: Repeat. Banking (or finishing) scores the share of the field whose longest run was
 *  shorter than the longest round you cleared (clearedLen, 0 if none), ties half. Failing a round
 *  you chose to try scores 0. An empty field scores 50. */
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

/** Sort: the share of the field beaten on pairs out of order, then time (G-02's rank key). */
export function sortScore(mine: SortResult, field: SortResult[]): number {
  return Math.round(shareBeaten(rankKey('sort', mine), field.map((r) => rankKey('sort', r))));
}

/** Long jump, rounded (the rule itself is dare.ts longJumpScore). */
export function jumpScore(takeoff: number, field: number[]): number {
  if (!Number.isFinite(takeoff)) throw new Error('jumpScore: the take-off must be a number');
  return Math.round(longJumpScore(takeoff, field));
}

/** Hide and Seek is one event: the mean of its two halves, each 0 to 100, rounded. */
export function hideSeekPoints(hide: number, seek: number): number {
  if (!(hide >= 0 && hide <= 100 && seek >= 0 && seek <= 100)) throw new Error('hideSeekPoints: each half is 0 to 100');
  return Math.round((hide + seek) / 2);
}

export interface JumpRun {
  runMs: number; // from the back of the stage to the end of the overrun
  ease: number;
  overrun: number; // how far past the edge the light runs before the go ends, % of the runway
}

/** Today's run for Long jump: seeded, faster through the week (config/screens.json). */
export function jumpRun(card: number, p = screens().jump): JumpRun {
  const rng = stream(config.seedName, card, 'jump');
  const base = Math.max(p.runMsFloor, p.runMsMonday + p.runMsStepPerDay * weekdayStep(dayOfCard(card)));
  return { runMs: Math.round(base * between(rng, 1 - p.runMsJitter, 1 + p.runMsJitter)), ease: p.ease, overrun: p.overrun };
}

/** Where the light is t ms into the run: 100 at the back, 0 on the edge, below 0 past it. It
 *  speeds up as it comes (the slow half of Stop's shape, run backwards). */
export function lightAt(t: number, run: JumpRun): number {
  const f = Math.min(1, Math.max(0, t / run.runMs));
  // slow at the back, fast at the edge: even speed blended with a square
  const along = (1 - run.ease) * f + run.ease * f * f;
  return 100 - (100 + run.overrun) * along;
}

/** Where on the runway (100 at the back, 0 the edge) a take-off in the rule's units stands. */
export const lightOf = (takeoff: number, p = screens().jump): number => (takeoff * 100) / p.span;

/** A take-off at time t: how far behind the edge the light was, in the rule's units (the runway
 *  is `span` of them; below 0: over the edge, a no-jump). */
export function takeoffAt(t: number, run: JumpRun, p = screens().jump): number {
  const x = (lightAt(t, run) * p.span) / 100;
  const r = round(x, p.decimals);
  // over the edge stays over it: a hair past must not round back onto the line
  return x < 0 && !(r < 0) ? -1 / Math.pow(10, p.decimals) : r;
}
