// Long jump's screen (G-10): how the day's field stands beside the runway, and the reveal's fact
// line. Pure and tested (tests/jump.test.ts). The score itself is for-events.ts jumpScore; nothing
// here changes a rule's numbers (G-10 rulings 53 to 55).
import { jumpScore } from './for-events';

/** How long after the start a tap cannot be a take-off, in ms: the start's own double tap would
 *  otherwise spend the one go at the back of the stage (G-10 ruling 57). */
export const JUMP_ARM_MS = 350;

export interface JumpRank {
  /** The middle of the rank: how far behind the edge, in % of the runway. */
  at: number;
  people: number;
  cards: number;
}

export interface JumpCrowd {
  /** How many people one card stands for. */
  per: number;
  /** Ranks with anyone in them, from the back of the stage to the edge. */
  ranks: JumpRank[];
  /** Those who went over the edge (a take-off below 0). */
  over: { people: number; cards: number };
}

/** The numbers of the picture: how deep a rank is (% of the runway) and the most cards in one. */
export const JUMP_CROWD = { rank: 2, cap: 6 };

/** Sorts the field's take-offs into ranks `rank` deep, and the no-jumpers into one pile. One card
 *  is `per` people: the fewest that keeps the fullest group to `cap` cards or under. A group with anyone in it has
 *  at least one card, and a group with more people never has fewer cards. */
export function jumpCrowd(takeoffs: number[], p = JUMP_CROWD): JumpCrowd {
  if (!(p.rank > 0) || !(p.cap >= 1)) throw new Error('jumpCrowd: rank must be above 0 and cap at least 1');
  if (takeoffs.some((t) => !Number.isFinite(t) || t > 100)) throw new Error('jumpCrowd: a take-off is a number, 100 at most');
  const last = Math.ceil(100 / p.rank) - 1;
  const bins = new Map<number, number>();
  let over = 0;
  for (const t of takeoffs) {
    if (t < 0) over++;
    else {
      const i = Math.min(last, Math.floor(t / p.rank));
      bins.set(i, (bins.get(i) ?? 0) + 1);
    }
  }
  const most = Math.max(over, ...bins.values(), 0);
  const per = Math.max(1, Math.ceil(most / p.cap));
  const cards = (people: number) => (people === 0 ? 0 : Math.max(1, Math.round(people / per)));
  const ranks = [...bins.entries()]
    .sort((a, b) => b[0] - a[0])
    .map(([i, people]) => ({ at: (i + 0.5) * p.rank, people, cards: cards(people) }));
  return { per, ranks, over: { people: over, cards: cards(over) } };
}

export type JumpBand = 'over' | 'late' | 'ahead' | 'early';

export interface JumpFact {
  noJump: boolean;
  /** jumpScore: the share of the field beaten, 0 to 100. */
  points: number;
  /** The share of the field that went over the edge, in 100, rounded. */
  over: number;
  /** The rest of your score: those who took off further back than you, in 100. */
  later: number;
  band: JumpBand;
}

/** The reveal's numbers. The score is everyone you beat: those further back, and those who went
 *  over. `over` + `later` is the score, so the line adds up to the big number. A no-jump has
 *  beaten nobody. Bands: late, you took off later than half the field; ahead, you beat half of it;
 *  early, most of it beat you. */
export function jumpFact(takeoff: number, field: number[]): JumpFact {
  if (!Number.isFinite(takeoff)) throw new Error('jumpFact: the take-off must be a number');
  if (field.some((f) => !Number.isFinite(f))) throw new Error('jumpFact: every take-off in the field must be a number');
  const points = jumpScore(takeoff, field);
  const share = field.length === 0 ? 0 : Math.round((field.filter((f) => f < 0).length / field.length) * 100);
  if (takeoff < 0) return { noJump: true, points, over: share, later: 0, band: 'over' };
  const later = points - share;
  return { noJump: false, points, over: share, later, band: later >= 50 ? 'late' : points >= 50 ? 'ahead' : 'early' };
}
