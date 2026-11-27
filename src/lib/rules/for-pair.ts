// Pair as one pick (R-22): one shape is lit and you tap its twin; then the four's picks, and keep
// or switch (R-7). STAND-IN (G-05 ruling 6): pairPickScore matches the rules session's
// function (g02b-rules, not merged here); pairPickCard is the smallest version (no trap-day decoy: nothing feeds it yet).
import { config, pairParams } from '../config';
import { crowdFor } from '../crowd';
import { generatePair, type Shape } from '../events/pair';
import { stream } from '../rng';
import { screens } from './for-screens';

export interface PairPickCard {
  shapes: Shape[];
  lit: number; // the shape shown lit; you tap its twin
  twin: number; // the right answer
}

/** G-02's Pair board with one of the identical two lit (seeded); the answer is the other. */
export function pairPickCard(card: number, pp = pairParams()): PairPickCard {
  const base = generatePair(card, pp);
  const [a, b] = base.pair;
  const lit = stream(config.seedName, card, 'pair-pick')() < 0.5 ? a : b;
  return { shapes: base.shapes, lit, twin: lit === a ? b : a };
}

/** R-22: the blind tap's score, 0 to 100, rounded. Wrong scores 0. Right scores the share of the
 *  field's blind taps beaten by time: a wrong one (null) is beaten, a slower one is beaten, ties
 *  count half. An empty field scores 50. Switching afterwards cannot buy it. */
export function pairPickScore(right: boolean, ms: number, field: (number | null)[]): number {
  if (!(Number.isFinite(ms) && ms >= 0)) throw new Error('pairPickScore: ms must be 0 or more');
  if (field.some((f) => f !== null && !(Number.isFinite(f) && f >= 0))) throw new Error('pairPickScore: field times must be 0 or more, or null');
  if (!right) return 0;
  if (field.length === 0) return 50;
  let s = 0;
  for (const f of field) {
    if (f === null || f > ms) s += 1;
    else if (f === ms) s += 0.5;
  }
  return Math.round((s / field.length) * 100);
}

const differs = (a: Shape, b: Shape) => Number(a.form !== b.form) + Number(a.kit !== b.kit) + Number(a.style !== b.style);

/**
 * The simulated field's blind taps on today's board, in the field's order: which shape each
 * tapped, and how long a right tap took (null for a wrong one). Built from the old crowd model:
 * a player who made a wrong tap there taps wrong here, mostly on a near-twin of the lit shape.
 */
export function pairField(card: number, p = screens().sim): { picks: number[]; ms: (number | null)[] } {
  const board = pairPickCard(card);
  const rng = stream(config.seedName, card, 'pair-field');
  const L = board.shapes[board.lit];
  const others = board.shapes.map((_, i) => i).filter((i) => i !== board.lit && i !== board.twin);
  const near = others.filter((i) => differs(L, board.shapes[i]) === 1);
  const picks: number[] = [];
  const ms: (number | null)[] = [];
  for (const pl of crowdFor(card).players) {
    const r = pl.results.pair;
    if (r.wrong > 0) {
      const pool = near.length > 0 && rng() < p.pairNear ? near : others;
      picks.push(pool[Math.min(pool.length - 1, Math.floor(rng() * pool.length))]);
      ms.push(null);
    } else {
      picks.push(board.twin);
      ms.push(r.ms);
    }
  }
  return { picks, ms };
}
