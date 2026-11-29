// What Stop's screen shows that it may not work out for itself (G-07 rulings 21, 23 and 24):
// which bulb a place lights, each go's own number, and the reveal's fact. Pure; the crowd comes
// in as plain places 0 to 1. No score is made here: the numbers are for-stop.ts's.
import { openStopScore } from './for-stop';

/** The bar's bulbs, and the house's columns. */
export const BAR = 13;

function onTrack(place: number, who: string) {
  if (!(place >= 0 && place <= 1)) throw new Error(`${who}: a place must be 0 to 1`);
}

/** The bulb a place lights: the track is cut into `cols` equal cells, a bulb in the middle of
 *  each. The same cut as columns() in lib/stage.ts, so your bulb, your card and the crowd whose
 *  places share your cell all stand in one column. */
export function stopColumn(place: number, cols = BAR): number {
  onTrack(place, 'stopColumn');
  return Math.min(cols - 1, Math.floor(place * cols));
}

/** Each go's own score, rounded for the number over its bulb: openStopScore, 0 to 100. */
export function goScores(places: number[], fields: number[][]): number[] {
  if (places.length !== fields.length) throw new Error('goScores: one field per go');
  return places.map((x, i) => Math.round(openStopScore(x, fields[i])));
}

export type Third = 'left' | 'middle' | 'right';
const THIRDS: Third[] = ['left', 'middle', 'right'];
const ORDER = [1, 0, 2]; // a tie goes to the middle, then the left

/** The reveal's fact: which third of the track held most of the crowd's stops (the goes pooled),
 *  and its share, 0 to 100, rounded. null when nobody stopped. */
export function crowdedThird(fields: number[][]): { third: Third; share: number } | null {
  const n = [0, 0, 0];
  let total = 0;
  for (const go of fields) {
    for (const x of go) {
      onTrack(x, 'crowdedThird');
      n[Math.min(2, Math.floor(x * 3))]++;
      total++;
    }
  }
  if (total === 0) return null;
  let best = ORDER[0];
  for (const k of ORDER) if (n[k] > n[best]) best = k;
  return { third: THIRDS[best], share: Math.round((n[best] / total) * 100) };
}
