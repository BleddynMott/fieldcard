// Stop on the open track for the screens: the signed rules (dare.ts R-19, fields.ts R-21), with
// the two things a screen needs on top of them. No longer a stand-in: the rules session's work
// was merged on 27 Nov, and the scoring here is theirs, re-exported so the screens' imports hold.
import { openStopPoints, openStopScore, openStopScoresWithin, openStopSides, peekLine, type PeekRecord } from './dare';
import { openStopField, peekField } from './fields';

export { openStopPoints, openStopScore, openStopScoresWithin, openStopSides, peekField, peekLine, type PeekRecord };

/** Today's open-track field for scoring: one list of places (0 to 1) per go. */
export function stopFields(card: number): number[][] {
  return openStopField(card).places.map((go) => [...go]);
}

/** Each simulated player's open-track points today (0 to 100), in the field's order. */
export function simStopPoints(card: number): number[] {
  const goes = stopFields(card).map((go) => openStopScoresWithin(go));
  const n = goes[0]?.length ?? 0;
  return Array.from({ length: n }, (_, i) => Math.round(goes.reduce((s, g) => s + g[i], 0) / goes.length));
}

/** Today's peekers line from the simulated field with you in it (fields.ts simPeekLine is the
 *  same line without you). Who peeked is the field's own record: from card 2 a share of simulated
 *  players peek and half of them follow yesterday's emptiest spots (R-21). null if either group
 *  is under rules.peek.minGroup. */
export function simPeekLine(card: number, you: PeekRecord | null = null) {
  const points = simStopPoints(card);
  const records: PeekRecord[] = openStopField(card).peeked.map((peeked, k) => ({ peeked, points: points[k] }));
  if (you) records.push(you);
  return peekLine(records);
}

/** G-24 1d (ruling 259, revised after review 1): the reveal's headline, from which side most of the
 *  test 100 stopped on: somewhere busier than you, somewhere quieter, or as many each way. Ties at
 *  your busyness count on neither side, so the line is true where the score's half-points are not
 *  a majority. The empty field says nobody else played. */
export function stopHeadline(pos: number, field: number[]): string[] {
  if (field.length === 0) return ['Nobody else', 'played today.'];
  const { busier, quieter } = openStopSides(pos, field);
  if (busier > quieter) return ['More stopped', 'somewhere busier.'];
  if (quieter > busier) return ['More stopped', 'somewhere quieter.'];
  return ['As many busier', 'as quieter.'];
}
