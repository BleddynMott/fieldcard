// Hide and Seek's screen (G-11): what the reveal counts and what a play pays, so the screen
// computes neither. Nothing here is a new rule or a new number: the halves are hideseek.ts, the
// event's points for-events.ts, the dare for-day.ts. Pure and seeded by the card.
import type { DareChoice } from './dare';
import { values } from './field';
import { fieldsFor } from './fields';
import { paidFor, placeOf, rightFor, stepResult, type StepResult } from './for-day';
import { hideSeekPoints } from './for-events';
import { hidePoints, hideScore, seekPoints, seekScore, type Point, type Spot } from './hideseek';
import { rules } from './params';

/** How many cards stand behind the busiest piece. The picked page's shed has nine, with a
 *  made-up crowd that leaves pieces empty; the real field puts people behind all twelve, so
 *  seven keeps the cards countable. */
export const TOP_CARDS = 7;

/** How many of the field hid behind each piece, by spot id. A hider stands on a piece's own
 *  place (fields.ts), so each is counted at the piece nearest to them. */
export function hideCounts(playground: Spot[], hides: Point[]): number[] {
  if (playground.length === 0) throw new Error('hideCounts: no playground');
  const counts = playground.map(() => 0);
  for (const h of hides) {
    let best = 0;
    let bestD = Infinity;
    playground.forEach((s, i) => {
      const d = (s.x - h.x) * (s.x - h.x) + (s.y - h.y) * (s.y - h.y);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    });
    counts[best]++;
  }
  return counts;
}

/** Cards to draw for each count: the busiest piece gets `top`, the rest in proportion, and any
 *  piece with someone behind it gets at least one. One card is several people. */
export function cardCounts(counts: number[], top = TOP_CARDS): number[] {
  if (!(top >= 1)) throw new Error('cardCounts: top must be 1 or more');
  if (counts.some((n) => !(n >= 0))) throw new Error('cardCounts: counts must be 0 or more');
  const most = Math.max(0, ...counts);
  if (most === 0) return counts.map(() => 0);
  return counts.map((n) => (n === 0 ? 0 : Math.max(1, Math.round((n / most) * top))));
}

/** The piece with the most people behind it, and whether another piece had as many. */
export function biggestCrowd(counts: number[]): { spot: number; tied: boolean } | null {
  const most = Math.max(0, ...counts);
  if (most === 0) return null;
  return { spot: counts.indexOf(most), tied: counts.filter((n) => n === most).length > 1 };
}

export interface HideSeekReveal {
  counts: number[]; // people behind each piece, by spot id
  cards: number[]; // cards to draw behind each piece
  biggest: { spot: number; tied: boolean; kind: string } | null;
  people: number; // the size of the field
  kinds: string[]; // each piece's kind by name, by spot id
}

/** What the reveal lays on the playground. Only read once both halves are locked. */
export function hideSeekReveal(card: number): HideSeekReveal {
  const F = fieldsFor(card).hideSeek;
  const counts = hideCounts(F.playground, values(F.hides));
  const big = biggestCrowd(counts);
  const kinds = rules().hideSeek.kinds;
  return {
    counts,
    cards: cardCounts(counts),
    biggest: big ? { ...big, kind: kinds[F.playground[big.spot].kind] } : null,
    people: F.hides.length,
    kinds: F.playground.map((p) => kinds[p.kind]),
  };
}

/**
 * The reveal's title (G-20 ruling 182): the piece that drew the most people, with how many in 100
 * hid behind it, and whose piece it was. His "16 in 100 hid in your light ... the tree drew the
 * biggest crowd" read as opposite statements; with its number on it the title is the same kind of
 * fact as the plates. mine: the id of the piece you hid behind (null before you hid). When yours
 * had as many as any: "Your hedge / drew the most: / 15 in 100." (or "tied for the most:");
 * otherwise "The bush / drew the most: / 14 in 100.". Three short lines: at the title's size a
 * line holds about nineteen letters, and "biggest crowd: 15 in 100." ran off the screen.
 */
export function hideSeekTitle(r: HideSeekReveal, mine: number | null): string[] {
  if (!r.biggest || r.people === 0) return ['Nobody hid today.'];
  const most = r.counts[r.biggest.spot];
  const n = Math.round((most / r.people) * 100);
  const yours = mine !== null && r.counts[mine] === most;
  const who = yours ? `Your ${mineKind(r, mine)}` : `The ${r.biggest.kind}`;
  return [who, r.biggest.tied ? 'tied for the most:' : 'drew the most:', `${n} in 100.`];
}

/** The kind of the piece with this id ("tree"). */
function mineKind(r: HideSeekReveal, id: number): string {
  return r.kinds[id];
}

/** The screen's record of a play: what stepResult stores under `play`. */
export interface HideSeekPlay {
  spot: number; // the id of the piece you hid behind
  seek: Point; // where you put the follow spot, in the playground's 0..1 square
  hide: number; // in 100 whose look missed you, rounded (the plate's fact)
  seekScore: number; // in 100 you found, rounded (the plate's fact)
  hidePoints: number; // the Hide half's points against the day (ruling 233), rounded
  seekPoints: number; // the Seek half's points against the day (ruling 233), rounded
  choice?: DareChoice; // absent when no lever was offered (G-18: one lever a day)
}

export interface HideSeekOutcome {
  hide: number; // in 100 who looked elsewhere, rounded, as the plate says
  seek: number; // in 100 who hid where you looked, rounded, as the plate says
  hidePoints: number; // the Hide half, 0 to 100: 100 where nobody looked, 0 where most did (ruling 233)
  seekPoints: number; // the Seek half, 0 to 100: 100 for the biggest crowd one look could light (ruling 233)
  base: number; // Hide and Seek's own score, 0 to 100: the mean of the two halves
  place: number; // the number (G-23 ruling 241): how many in 100 of the crowd the base beats
  right: boolean; // the number 50 or more (G-06 ruling 11, revised; G-23 ruling 241)
  points: number; // what the step pays: after the dare, -100 to 200; with no lever, the base
  result: StepResult;
}

/** A whole play, scored: your piece, your look and your throw of the lever. choice null: no
 *  lever was offered, so the step pays its base and records no dare. */
export function hideSeekOutcome(card: number, spotId: number, seek: Point, choice: DareChoice | null): HideSeekOutcome {
  const F = fieldsFor(card).hideSeek;
  const spot = F.playground.find((s) => s.id === spotId);
  if (!spot) throw new Error(`hideSeekOutcome: card ${card} has no spot ${spotId}`);
  if (!(seek.x >= 0 && seek.x <= 1 && seek.y >= 0 && seek.y <= 1)) throw new Error('hideSeekOutcome: the look must be on the playground');
  const hide = hideScore(spot, values(F.seeks));
  const found = seekScore(seek, values(F.hides));
  const hp = Math.round(hidePoints(spot, values(F.seeks), F.playground));
  const sp = Math.round(seekPoints(seek, values(F.hides)));
  const base = hideSeekPoints(hp, sp);
  const place = placeOf(card, 'hideseek', base);
  const right = rightFor('hideseek', { base: place });
  const points = paidFor(place, right, choice);
  const taken = choice === 'double' ? 1 : 0;
  const play: HideSeekPlay = { spot: spotId, seek: { x: seek.x, y: seek.y }, hide: Math.round(hide), seekScore: Math.round(found), hidePoints: hp, seekPoints: sp, ...(choice ? { choice } : {}) };
  return {
    hide: play.hide,
    seek: play.seekScore,
    hidePoints: hp,
    seekPoints: sp,
    base,
    place,
    right,
    points,
    result: stepResult('hideseek', points, { ...(choice ? { dares: { taken, offered: 1, cameOff: taken && right ? 1 : 0 } } : {}), play }),
  };
}

/**
 * G-24 5c (ruling 289): the reveal's two lines, each half with its one number: how many of the
 * test 100 looked where you hid (100 − your hide share), and how many hid where you looked. With
 * nobody in the field the halves pay a flat 50 that no one looked or hid for, so it says so.
 */
export function hideSeekLines(people: number, hide: number, seek: number): string[] {
  if (people === 0) return ['Nobody hid today.'];
  return [`Your hide: ${100 - hide} looked.`, `Your look: ${seek} hid.`];
}
