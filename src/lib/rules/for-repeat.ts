// Repeat's bank or go on, for its screen (G-09): what you hold after a round, what the next round
// would make it, how many in ten of the field cleared a round, and how the game ends. Every score
// here is for-events.ts repeatScore (R-20); this file only asks it the screen's questions, so the
// screen computes nothing. STAND-IN (G-05 ruling 6), rulings 40 to 49 in tasks/G-09-repeat.md.
// Pure and seeded.
import { config } from '../config';
import { roundLengths } from '../events/repeat';
import { stream } from '../rng';
import { shuffle } from '../stats';
import type { RepeatOutcome } from './dare';
import { values } from './field';
import { fieldsFor } from './fields';
import { repeatScore } from './for-events';
import { placeOf } from './for-day';

/** Repeat's number for a score (G-23 ruling 241): repeatScore is already how many in 100 of the
 *  crowd it beats, so placeOf only rounds it (Repeat is not RANKED). */
const placed = (card: number, score: number): number => placeOf(card, 'repeat', score);

/** Today's field for Repeat: each player's longest run. */
export const repeatField = (card: number): number[] => values(fieldsFor(card).repeat.longest);

/** The length of the longest round cleared after `cleared` rounds (0 if none). */
export function clearedLenOf(cleared: number, lengths = roundLengths()): number {
  if (!Number.isInteger(cleared) || cleared < 0 || cleared > lengths.length) throw new Error('clearedLenOf: cleared out of range');
  return cleared === 0 ? 0 : lengths[cleared - 1];
}

/** How many in ten of the field cleared a round of this length. 10 only if everyone did; a share
 *  under half a card is 0 (the screen then says "fewer than 1 in 10"). An empty field is 0. */
export function inTen(len: number, fieldLongest: number[]): number {
  if (fieldLongest.length === 0) return 0;
  const n = fieldLongest.filter((l) => l >= len).length;
  if (n === fieldLongest.length) return 10;
  return Math.min(9, Math.round((n / fieldLongest.length) * 10));
}

/** Which of the small house's ten seats hold a card up for a round: `up` of them, the same seats
 *  every time for a card and a round. spare: an empty seat for your own card (-1 if none is). */
export function seatsUp(card: number, round: number, up: number, cols = 10): { counts: number[]; spare: number } {
  if (!Number.isInteger(up) || up < 0 || up > cols) throw new Error('seatsUp: up out of range');
  const order = shuffle(stream(config.seedName, card, `repeat-seats:${round}`), Array.from({ length: cols }, (_, c) => c));
  const counts = Array.from({ length: cols }, () => 0);
  for (const c of order.slice(0, up)) counts[c] = 1;
  return { counts, spare: up < cols ? order[up] : -1 };
}

export interface RepeatOffer {
  round: number; // the round just cleared, from 1
  hold: number; // what banking now pays, 0 to 100
  nextRound: number;
  next: number; // what banking after the next round would pay
  inTen: number; // how many in ten of the field cleared the next round
  counts: number[]; // the small house: a card up in that many of ten seats
}

/** The dare after clearing `cleared` rounds (not offered after the last). */
export function repeatOffer(card: number, cleared: number, lengths = roundLengths()): RepeatOffer {
  if (!Number.isInteger(cleared) || cleared < 1 || cleared >= lengths.length) throw new Error('repeatOffer: no offer after that round');
  const field = repeatField(card);
  const up = inTen(lengths[cleared], field);
  return {
    round: cleared,
    hold: placed(card, repeatScore(lengths[cleared - 1], 'banked', field)),
    nextRound: cleared + 1,
    next: placed(card, repeatScore(lengths[cleared], 'banked', field)),
    inTen: up,
    counts: seatsUp(card, cleared + 1, up).counts,
  };
}

export interface RepeatEnd {
  outcome: RepeatOutcome;
  cleared: number; // rounds cleared
  clearedLen: number; // the longest round cleared, 0 if none
  points: number; // what Repeat paid, 0 to 100
  lost: number; // failed: what you held and lost (0 if you never held anything)
  round: number; // the round the crowd's line is about: the one you ended on, or the one you missed
  inTen: number; // how many in ten of the field cleared that round
  counts: number[];
  you: number[]; // the seat your own card stands in (none when you missed)
}

/** How Repeat ended, with what it paid. banked: you chose to; finished: the last round cleared;
 *  failed: a wrong press, in the first round or in one you chose to try. */
export function repeatEnd(card: number, cleared: number, outcome: RepeatOutcome, lengths = roundLengths()): RepeatEnd {
  const clearedLen = clearedLenOf(cleared, lengths);
  if (outcome === 'finished' && cleared !== lengths.length) throw new Error('repeatEnd: finished needs every round');
  if (outcome === 'banked' && (cleared < 1 || cleared >= lengths.length)) throw new Error('repeatEnd: nothing to bank after that round');
  if (outcome === 'failed' && cleared >= lengths.length) throw new Error('repeatEnd: no round left to miss');
  const field = repeatField(card);
  const points = placed(card, repeatScore(clearedLen, outcome, field));
  const failed = outcome === 'failed';
  const round = failed ? cleared + 1 : cleared;
  const up = inTen(lengths[round - 1], field);
  const seats = seatsUp(card, round, up);
  return {
    outcome,
    cleared,
    clearedLen,
    points,
    lost: failed && cleared > 0 ? placed(card, repeatScore(clearedLen, 'banked', field)) : 0,
    round,
    inTen: up,
    counts: seats.counts,
    you: failed ? [] : [seats.spare < 0 ? 0 : seats.spare],
  };
}
