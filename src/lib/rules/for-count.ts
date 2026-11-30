// Count's own helpers (G-08): the day's truth and crowd, the 13 numbers of the rail laid straight,
// the crowd's hill under them, and the one place Count's result is put together from the rules
// (countScore, placeOf, rightFor, paidFor, stepResult). Nothing here sets a number of its own:
// every score comes from the functions it calls. Pure and seeded; rulings 34 to 36 in
// tasks/G-08-count.md.
import { countParams } from '../config';
import type { DareChoice } from './dare';
import { values } from './field';
import { fieldsFor } from './fields';
import { paidFor, placeOf, rightFor, stepResult, type StepResult } from './for-day';
import { countScore } from './for-events';
import { countPeak, type Meet } from './read';

/** How many numbers the rail laid straight shows: one for each column of the house. */
export const RAIL_SLOTS = 13;

export interface CountDay {
  truth: number;
  /** The crowd's answer, the hill's peak; null for an empty field. */
  crowd: number | null;
  answers: number[];
  /** The highest answer the rail takes. */
  max: number;
}

export function countDay(card: number): CountDay {
  const f = fieldsFor(card).count;
  const answers = values(f.answers);
  return { truth: f.truth, crowd: countPeak(answers) ?? null, answers, max: countParams().guessMax };
}

/**
 * The 13 numbers under the rail laid straight, rising, holding every number in `must` (one to
 * three whole numbers, 0 or more). When they sit within 12 of each other the rail is 13 whole
 * numbers in a row with them in the middle (never below 0; never past max, given max is 12 or
 * more and none of them is past it). When they are further
 * apart the first is at the left end, the last at the right end, any third as near its true place
 * as leaves room, and the numbers between are spread evenly and rounded.
 */
export function railNumbers(must: number[], max = countParams().guessMax): number[] {
  const m = [...new Set(must)].sort((a, b) => a - b);
  if (m.length < 1 || m.length > 3) throw new Error('railNumbers: one to three numbers');
  if (m.some((v) => !Number.isInteger(v) || v < 0)) throw new Error('railNumbers: whole numbers, 0 or more');
  const last = RAIL_SLOTS - 1;
  const lo = m[0];
  const hi = m[m.length - 1];
  const span = hi - lo;
  if (span <= last) {
    const start = Math.max(0, Math.min(Math.floor((lo + hi) / 2) - last / 2, Math.max(hi, max) - last));
    return Array.from({ length: RAIL_SLOTS }, (_, k) => start + k);
  }
  // anchors: [slot, number]. The ends are fixed; a middle number keeps at least as many whole
  // numbers either side of it as there are slots, so no number is shown twice.
  const anchors: [number, number][] = [[0, lo]];
  if (m.length === 3) {
    const v = m[1];
    const want = Math.round(((v - lo) / span) * last);
    // at least slot 1 and at most slot 11; no more slots to its left than whole numbers down to
    // lo (v - lo), and no more to its right than whole numbers up to hi (so at least 12 - (hi - v))
    anchors.push([Math.min(Math.min(v - lo, last - 1), Math.max(want, 1, last - (hi - v))), v]);
  }
  anchors.push([last, hi]);
  const out: number[] = [];
  for (let a = 0; a + 1 < anchors.length; a++) {
    const [s0, v0] = anchors[a];
    const [s1, v1] = anchors[a + 1];
    for (let k = s0; k < s1; k++) out.push(Math.round(v0 + ((v1 - v0) * (k - s0)) / (s1 - s0)));
  }
  out.push(hi);
  return out;
}

/**
 * The crowd's hill: how many cards stand under each number of the rail. An answer stands under
 * the number nearest it (a tie goes to the lower); answers off either end are not shown. Scaled
 * so the tallest column is `rows` cards: one card is several people once the field is larger
 * than the house, and the screen says "simulated crowd".
 */
export function hill(answers: number[], numbers: number[], rows = 8): number[] {
  const bins = numbers.map(() => 0);
  if (numbers.length === 0) return bins;
  for (const a of answers) {
    if (!(a >= numbers[0] && a <= numbers[numbers.length - 1])) continue;
    let best = 0;
    for (let i = 1; i < numbers.length; i++) if (Math.abs(numbers[i] - a) < Math.abs(numbers[best] - a)) best = i;
    bins[best]++;
  }
  const top = Math.max(...bins);
  if (top === 0) return bins;
  return bins.map((n) => (n === 0 ? 0 : Math.max(1, Math.round((n / top) * rows))));
}

/** What Count stores of the play. crowd is the crowd's answer (the hill's peak); offer is the
 *  number Switch offered: the crowd's answer, or, when that is yours, its next most-said answer
 *  (G-19 ruling 170); null when there was nothing to switch to. kept is true when you kept your
 *  number or nothing was offered. */
export interface CountPlay {
  blind: number;
  crowd: number | null;
  offer: number | null;
  final: number;
  kept: boolean;
  /** The lever, or null on a day Count offers none (G-18: one lever a day, on Pair since G-20 ruling 178). */
  choice: DareChoice | null;
  truth: number;
}

export interface CountOutcome {
  play: CountPlay;
  /** Count's own score, 0 to 100 (countScore): what the number is ranked on. */
  base: number;
  /** The number (G-23 ruling 241): how many in 100 of the crowd the base beats. */
  place: number;
  /** What "right" would mean for the lever, as rightFor rules it (G-06 ruling 11: the number is
   *  50 or more); worked out on a day with no lever too, where it changes nothing paid. */
  right: boolean;
  /** What the step pays in Hands: after the dare, or the base as it is with no lever (paidFor). */
  points: number;
  /** Keep or switch's Hunch: 0 since G-23 ruling 245 (it was meetHunch's +2 or -1). */
  hunch: number;
  result: StepResult;
}

/**
 * The number Switch offers when you meet the crowd (G-19 ruling 170: keep or switch every day).
 * The crowd's answer, the hill's peak, when it is not yours; when it is yours, the crowd's next
 * most-said answer: the peak of every answer but yours, by countPeak's own tie rule. Null when
 * there is no crowd, or when everyone said your number.
 */
export function countOffer(day: CountDay, blind: number): number | null {
  if (day.crowd === null) return null;
  if (day.crowd !== blind) return day.crowd;
  return countPeak(day.answers.filter((a) => a !== blind)) ?? null;
}

/** Your number after meeting the crowd. agreed: the crowd's answer is yours (keep or switch is
 *  still asked, against offer). With nothing offered you are taken to have kept. */
export function countFinal(day: CountDay, blind: number, meet: Meet): { agreed: boolean; offer: number | null; kept: boolean; final: number } {
  const agreed = day.crowd === blind;
  const offer = countOffer(day, blind);
  const kept = offer === null || meet === 'keep';
  return { agreed, offer, kept, final: kept ? blind : (offer as number) };
}

/**
 * Count's result, from the rules. blind: the number you locked in. meet: what you did when you
 * met the crowd, against countOffer's number (ignored when nothing is offered). choice: the lever,
 * or null where Count offers none (doubles('count') is false): then the base is paid as it is
 * and no dare is stored.
 */
export function countOutcome(card: number, blind: number, meet: Meet, choice: DareChoice | null): CountOutcome {
  const day = countDay(card);
  if (!Number.isInteger(blind) || blind < 0 || blind > day.max) throw new Error('countOutcome: blind must be a whole number on the rail');
  const { offer, kept, final } = countFinal(day, blind, meet);
  // G-23 ruling 245: keep or switch pays no Hunch; your final number is what counts
  const hunch = 0;
  const base = countScore(final, day.truth, day.answers);
  // ruling 241: the number is how many in 100 of the crowd that base beats
  const place = placeOf(card, 'count', base);
  const right = rightFor('count', { exact: final === day.truth, base: place });
  const points = paidFor(place, right, choice) + 0; // + 0: a lost double of nothing is 0, not -0
  const play: CountPlay = { blind, crowd: day.crowd, offer, final, kept, choice, truth: day.truth };
  const result = stepResult('count', points, {
    ...(choice ? { dares: { taken: choice === 'double' ? 1 : 0, offered: 1, cameOff: choice === 'double' && right ? 1 : 0 } } : {}),
    play,
  });
  return { play, base, place, right, points, hunch, result };
}

/** The numbers under the rail when you meet the crowd: yours and theirs, never the truth's. */
export const meetRail = (blind: number, crowd: number, max?: number): number[] => railNumbers([blind, crowd], max);

/** The numbers under the reveal's rail: the ones you met the crowd on if the truth and the crowd's
 *  answer are among them (the reveal is on the picture you answered on); otherwise a rail that
 *  holds your final number, the crowd's and the truth (the number offered may drop off). */
export function revealRail(play: CountPlay, max?: number): number[] {
  if (play.crowd === null) return railNumbers([play.final, play.truth], max);
  if (play.offer !== null) {
    const met = meetRail(play.blind, play.offer, max);
    if (met.includes(play.truth) && met.includes(play.crowd)) return met;
  }
  return railNumbers([play.final, play.crowd, play.truth], max);
}

/** How far an answer was from the truth: above 0 is over, below 0 is under, 0 is the truth itself. */
export const crowdOff = (crowd: number, truth: number): number => crowd - truth;

/** Every answer the test 100 gave most often, rising (one, or several when they tie). */
export function mostSaid(answers: number[]): number[] {
  const tally = new Map<number, number>();
  for (const a of answers) tally.set(a, (tally.get(a) ?? 0) + 1);
  const top = Math.max(0, ...tally.values());
  return top === 0 ? [] : [...tally.entries()].filter(([, c]) => c === top).map(([v]) => v).sort((a, b) => a - b);
}

/**
 * Keep or switch's title (G-24 2b, ruling 287; review 1 of B2): what the test 100 said most, true
 * on a tie too: countPeak picks one tied answer for the offer, but the line names them all.
 * "too" when your number is the one answer said most.
 */
export function meetTitle(answers: number[], yours: number): [string, string] {
  const top = mostSaid(answers);
  if (top.length === 0) return ['The test 100', 'gave no answer.'];
  if (top.length > 1) return ['The test 100', `said ${top.slice(0, -1).join(', ')} and ${top[top.length - 1]} most.`];
  return ['The test 100', yours === top[0] ? `said ${yours} most, too.` : `said ${top[0]} most.`];
}
