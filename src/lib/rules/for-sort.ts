// Sort's own small rules (G-13 ruling 85): the field Sort is scored against, the reveal's fact
// line, and which pools sit out of their true place. Pure; the score itself is sortScore
// (for-events.ts) and what it pays is paidFor (for-day.ts). No existing rule's numbers change.
import { crowdFor } from '../crowd';
import type { SortResult } from '../events/sort';
import type { DareChoice } from './dare';
import type { Dares } from './for-day';

/** The field for Sort: every simulated player's result on the same five pools. */
export const sortField = (card: number): SortResult[] => crowdFor(card).players.map((p) => p.results.sort);

/** How many in 100 of the field had nothing out of order, as a whole number. An empty field: 0.
 *  0 only if nobody did and 100 only if everybody did. */
export function perfectShare(field: SortResult[]): number {
  if (field.length === 0) return 0;
  const n = field.filter((r) => r.pairsOut === 0).length;
  if (n === 0) return 0;
  if (n === field.length) return 100;
  // never "nobody" when somebody did, never "everybody" when somebody did not
  return Math.min(99, Math.max(1, Math.round((n / field.length) * 100)));
}

function checked(order: number[], who: string): number[] {
  const seen = new Set(order);
  if (seen.size !== order.length || order.some((id) => !Number.isInteger(id) || id < 0 || id >= order.length)) throw new Error(`${who}: order must hold each of 0 to ${order.length - 1} once`);
  return order;
}

/** For each place, left to right: is the pool standing there out of its true place? order is the
 *  player's order as indexes into the blobs, which are in size order, so place i is true for blob i. */
export function outOfPlace(order: number[]): boolean[] {
  return checked(order, 'outOfPlace').map((id, at) => id !== at);
}

/** The true place of the pool standing at each place, counted from 1 (the smallest). */
export function truePlaces(order: number[]): number[] {
  return checked(order, 'truePlaces').map((id) => id + 1);
}

/** How many of `seats` people hold a card up for a share in 100: rounded, and never none when
 *  the share is above 0, never all unless it is 100. One card is several people. */
export function cardsUp(share: number, seats: number): number {
  if (!(share >= 0 && share <= 100)) throw new Error('cardsUp: share is 0 to 100');
  if (!Number.isInteger(seats) || seats < 1) throw new Error('cardsUp: seats must be a whole number, 1 or more');
  if (share === 0) return 0;
  if (share === 100) return seats;
  return Math.min(seats - 1, Math.max(1, Math.round((share / 100) * seats)));
}

/** Sort's one dare, for the day's tally: offered once; taken if you doubled; it came off if you
 *  doubled and were right. Banking is not a dare taken. */
export function sortDares(choice: DareChoice, right: boolean): Dares {
  const taken = choice === 'double' ? 1 : 0;
  return { taken, offered: 1, cameOff: taken === 1 && right ? 1 : 0 };
}
