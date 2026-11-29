// Find yourself on the meter (G-15): what the screen needs that is not a score. The score itself is
// for-day.ts placeOf on findBaseOf against dayBeforeFind (G-23 rulings 241, 243); nothing here changes a number of theirs.
// Pure; rulings 101 to 104 in tasks/G-15-find.md.

/** How many cards can stand in each tenth of the rim, two abreast, before the stack leaves the
 *  390-wide drawing: the stacks at LAST and BEST lean out sideways, so they are shorter. */
export const RIM_FIT = [6, 8, 12, 12, 12, 12, 12, 12, 8, 6];

/**
 * Everyone's guesses as cards on the rim: how many cards stand in each tenth (0 to 9, 10 to 19, ...
 * 90 to 100). One card is one person while everyone fits; with more people, one card is several,
 * scaled by one factor for the whole rim so the fullest stack still fits and the pile keeps its
 * shape. A tenth that anyone guessed keeps at least one card; an empty tenth has none.
 */
export function rimCards(guesses: number[], fit: number[] = RIM_FIT): number[] {
  const n = fit.map(() => 0);
  for (const g of guesses) {
    if (!(g >= 0 && g <= 100)) continue;
    n[Math.min(fit.length - 1, Math.floor((g / 100) * fit.length))]++;
  }
  let scale = 1;
  n.forEach((people, i) => {
    if (people > 0) scale = Math.min(scale, fit[i] / people);
  });
  return n.map((people, i) => (people === 0 ? 0 : Math.min(fit[i], Math.max(1, Math.round(people * scale)))));
}

/** The fact line's number: thoughtAboveMiddle's share as a whole per cent; null with no field. */
export function wholeShare(share: number | null): number | null {
  return share === null || !Number.isFinite(share) ? null : Math.min(100, Math.max(0, Math.round(share)));
}

export type FindCaption = 'TOO PROUD' | 'TOO MODEST' | 'SPOT ON';

/** What the gap means, in two words. gap is findYourself's: guess minus truth, a whole number.
 *  Spot on is 0 only, so the caption never contradicts the number above it (ruling 102). */
export function findCaption(gap: number): FindCaption {
  if (!Number.isFinite(gap)) throw new Error('findCaption: not a number');
  return gap > 0 ? 'TOO PROUD' : gap < 0 ? 'TOO MODEST' : 'SPOT ON';
}

/** A score with its sign, for the big number: -13 is drawn with a true minus sign; 0 has none. */
export function signed(points: number): string {
  if (!Number.isFinite(points)) throw new Error('signed: not a number');
  const p = Math.round(points);
  return p < 0 ? `−${-p}` : p > 0 ? `+${p}` : '0';
}

/** Where a finger is on the dial, as a value: the other way round from stage.ts dialPoint. 0 at
 *  the left, 100 at the right, 50 at the top; below the dial's foot it is the nearer end. */
export function dialValue(cx: number, cy: number, x: number, y: number): number {
  if (y >= cy) return x < cx ? 0 : 100;
  const a = Math.atan2(cy - y, x - cx);
  return Math.min(100, Math.max(0, Math.round(100 * (1 - a / Math.PI))));
}

/** One step of the needle from a key: arrows by 1, with Shift or the Page keys by 10, Home and End
 *  to the ends. null: not a key the needle answers. */
export function needleKey(value: number, key: string, shift: boolean): number | null {
  const big = 10;
  const by = (d: number) => Math.min(100, Math.max(0, value + d));
  switch (key) {
    case 'ArrowRight':
    case 'ArrowUp':
      return by(shift ? big : 1);
    case 'ArrowLeft':
    case 'ArrowDown':
      return by(shift ? -big : -1);
    case 'PageUp':
      return by(big);
    case 'PageDown':
      return by(-big);
    case 'Home':
      return 0;
    case 'End':
      return 100;
    default:
      return null;
  }
}
