// Repeat: a 3 by 3 grid lights a sequence; tap it back; it starts at 4 and grows by lengthStep to 10
// (rounds of 4, 6, 8 and 10: G-19 ruling 172, his word; 3, 6, 9 in G-18; it grew by one before); it ends at the first wrong tap
// (spec, Rules 2.3). Raw result: the longest sequence repeated (0 if the first is missed), ties by
// time. reach: how many lamps of the pattern were pressed right in the best go, 0 to maxLength.
import { dayOfCard, weekdayStep } from '../card';
import { config, repeatParams, type RepeatParams } from '../config';
import { stream } from '../rng';
import { pickIndex } from '../stats';

export interface RepeatCard {
  step: number;
  sequence: number[]; // cell indexes, length maxLength; a round plays the first roundLengths()[k] of them
  flashMs: number;
}

export interface RepeatResult {
  longest: number;
  timeMs: number;
  /** The simulated crowd only: lamps pressed right in a row in their best go. The graph read
   *  counted it in G-18; since G-19 ruling 173 it counts `longest`, and nothing reads this. */
  reach?: number;
}

export function generateRepeat(card: number, p: RepeatParams = repeatParams()): RepeatCard {
  const rng = stream(config.seedName, card, 'repeat');
  const step = weekdayStep(dayOfCard(card));
  const cells = p.grid * p.grid;
  const sequence: number[] = [];
  while (sequence.length < p.maxLength) {
    const c = pickIndex(rng, cells);
    if (c !== sequence[sequence.length - 1]) sequence.push(c); // never the same square twice running
  }
  return { step, sequence, flashMs: p.flashMsMonday + p.flashMsStepPerDay * step };
}

/** The lengths played, in order: 4, 6, 8, 10 (startLength, then lengthStep more each round, up to maxLength). */
export function roundLengths(p: RepeatParams = repeatParams()): number[] {
  if (!(p.lengthStep >= 1) || !Number.isInteger(p.lengthStep)) throw new Error('roundLengths: lengthStep must be a whole number, 1 or more');
  const out: number[] = [];
  for (let l = p.startLength; l <= p.maxLength; l += p.lengthStep) out.push(l);
  return out;
}
