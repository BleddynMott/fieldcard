// How a day adds up (G-23 ruling 242: the day is the average of what each game paid after its
// dare), what a double pays on the 0-to-100 scale, each game's number (placeOf, ruling 241), and
// the simulated field's day, scored the same way. The steps and their order are src/lib/run.ts.
// STAND-IN (G-05 ruling 6) and rulings 8 to 19 in tasks/G-06-home.md. Pure and seeded.
import { config } from '../config';
import { crowdFor } from '../crowd';
import { roundLengths } from '../events/repeat';
import { dgauss } from '../dmath';
import { stream } from '../rng';
import { shareBelow, sharesWithin } from '../stats';
import { rankKey } from '../results';
import { overlap } from '../reads';
import { doubleOrBank, type DareChoice } from './dare';
import { values } from './field';
import { fieldsFor } from './fields';
import { hideSeekPoints, jumpScore } from './for-events';
import { inkField, inkFieldHands, inkFieldHunch } from './for-ink';
import { pairField, pairPickScore } from './for-pair';
import { screens, type ReadForm } from './for-screens';
import { simStopPoints } from './for-stop';
import { hidePoints, seekPoints } from './hideseek';
import { personality, type Personality, type Tally } from './layers';
import { rules } from './params';
import { adjustScore, adjustShift, findYourself, normalise, pileOf } from './read';

/** The card, in order: seven games since G-24 (ruling 260, his "find needs removing if it is just
 *  average as that has been shown"); eight from G-20 (ruling 177), when INK replaced Sort and the
 *  graph read on Repeat. */
export const STEPS = ['stop', 'count', 'repeat', 'jump', 'hideseek', 'pair', 'ink'] as const;
/** Steps off the card: their rules and screens stay in the code, as Count's lever did (G-20 F).
 *  Find yourself left in G-24 (ruling 260). */
export const OFF_CARD = ['sort', 'read', 'find'] as const;
export type CardStep = (typeof STEPS)[number];
export type StepId = CardStep | (typeof OFF_CARD)[number];

/** Hands is what your hands did; Hunch is how well you read everyone else (ruling 10). */
export const BUCKET: Record<StepId, 'hands' | 'hunch'> = {
  stop: 'hunch',
  count: 'hands',
  repeat: 'hands',
  jump: 'hands',
  hideseek: 'hunch',
  pair: 'hands',
  sort: 'hands',
  read: 'hunch',
  ink: 'hands', // INK's play and guess are one number since G-23 (ruling 241), paid as Hands
  find: 'hunch',
};

export interface Dares {
  taken: number;
  offered: number;
  cameOff: number;
}

/** What a screen stores when its step ends. hands + hunch is what the step paid into the day. */
export interface StepResult {
  hands: number;
  hunch: number;
  /** Dares this step offered, how many you took (going on in Repeat, doubling: R-12) and how many
   *  of those came off. */
  dares?: Dares;
  /** Left after it started: it counts as played and pays nothing. */
  abandoned?: boolean;
  /** The screen's own record of the play (answers, choices), for the reveal and G-03. */
  play?: unknown;
}

const whole = (x: number, who: string) => {
  if (!Number.isFinite(x)) throw new Error(`${who}: not a number`);
  return Math.round(x);
};

/** A step's result from its number, in the step's own bucket. extraHunch: a Hunch on top, always
 *  Hunch whatever the step (keep or switch's, until G-23 ruling 245; no card game passes one now). */
export function stepResult(step: StepId, points: number, o: { extraHunch?: number; dares?: Dares; play?: unknown } = {}): StepResult {
  const pts = whole(points, `stepResult(${step})`);
  const extra = whole(o.extraHunch ?? 0, `stepResult(${step}) extraHunch`);
  const r: StepResult = BUCKET[step] === 'hands' ? { hands: pts, hunch: extra } : { hands: 0, hunch: pts + extra };
  if (o.dares) r.dares = o.dares;
  if (o.play !== undefined) r.play = o.play;
  return r;
}

/** A step left after it started pays its worst (G-02 R11): 0, on every game since G-23 S (ruling
 *  241: every game's number is 0 to 100; Find yourself paid -100 when it ran -100 to 0). */
export const abandonedStep = (_step: StepId): StepResult => ({ hands: 0, hunch: 0, abandoned: true });

/** Does this step offer double or bank (V2)? One step a day since G-18: config/screens.json. */
export const doubles = (step: StepId, p = screens().dares): boolean => p.doubleOn.includes(step);

/** What "right" means on this step (ruling 11): pass the base always, and the step's own fact. */
export function rightFor(step: StepId, facts: { exact?: boolean; twin?: boolean; perfect?: boolean; base?: number }, p = screens().dares): boolean {
  const kind = p.right[step];
  if (!kind) throw new Error(`rightFor: ${step} has no double`);
  if (kind === 'exact') return facts.exact === true;
  if (kind === 'twin') return facts.twin === true;
  if (kind === 'perfect') return facts.perfect === true;
  if (facts.base === undefined) throw new Error('rightFor: half needs the base');
  return facts.base >= p.halfAt;
}

/**
 * What the lever stakes on this step (G-19 ruling 171). A step named in config/screens.json
 * dares.stake as 'perfect' (Sort) stakes what a perfect answer pays today, `perfect`, which the
 * caller works out from the card (for Sort, sortStake); any other step stakes its own base.
 */
export function stakeFor(step: StepId, base: number, perfect: number | undefined, p = screens().dares): number {
  const kind = p.stake?.[step];
  if (kind === undefined) return whole(base, 'stakeFor');
  if (kind !== 'perfect') throw new Error(`stakeFor: no stake '${kind}'`);
  if (perfect === undefined) throw new Error(`stakeFor: ${step} stakes what a perfect answer pays; pass it`);
  return whole(perfect, 'stakeFor');
}

/**
 * Double or bank on the 0-to-100 scale: the signed rule, whole (dare.ts doubleOrBank; ruling 11
 * as revised after review). Bank: the stake if right, 0 if wrong. Double: 2 x stake if right,
 * - stake if wrong. The stake is the base, except where stakeFor says otherwise (G-19 ruling 171:
 * Sort stakes what all in order pays, which is its base whenever it is right). What "right"
 * means is rightFor.
 */
export function dared(base: number, right: boolean, choice: DareChoice, stake: number = base): number {
  whole(base, 'dared');
  return doubleOrBank(right, whole(stake, 'dared'), choice);
}

/** What a step pays from its 0-to-100 base: through the lever where one was thrown (on stake,
 *  the base unless stakeFor says otherwise); with no lever offered (choice null; G-18, one lever
 *  a day) the base as it is. The one place this is decided, so no screen decides it. */
export function paidFor(base: number, right: boolean, choice: DareChoice | null, stake: number = base): number {
  return (choice ? dared(base, right, choice, stake) : whole(base, 'paidFor')) + 0; // + 0: a lost double of nothing is 0, not -0
}

/** The four numbers the lever shows before you choose (G-19 ruling 171), from the signed rule:
 *  what banking pays right and wrong, and what doubling pays right and wrong, on this stake. */
export function leverOdds(stake: number): { bankRight: number; bankWrong: number; doubleRight: number; doubleWrong: number } {
  const s = whole(stake, 'leverOdds');
  return {
    bankRight: doubleOrBank(true, s, 'bank') + 0,
    bankWrong: doubleOrBank(false, s, 'bank') + 0,
    doubleRight: doubleOrBank(true, s, 'double') + 0,
    doubleWrong: doubleOrBank(false, s, 'double') + 0,
  };
}

/** A number as the screens write it: a true minus sign below 0. */
export const signedText = (x: number): string => (x < 0 ? `\u2212${-x}` : `${x}`);

/** The lever's odds as one line: "Bank 90 or 0 · Double 180 or −90" (a true minus sign). */
export function oddsLine(stake: number): string {
  const o = leverOdds(stake);
  const n = signedText;
  return `Bank ${n(o.bankRight)} or ${n(o.bankWrong)} · Double ${n(o.doubleRight)} or ${n(o.doubleWrong)}`;
}

/** What the lever asks, from what "right" means on the step (G-17 ruling 125 kept one question for
 *  every step while all were 'half'; G-18 ruling 164 makes Sort's 'perfect'). */
export function leverAsk(step: StepId, p = screens().dares): { title: string; sub: string } {
  const kind = p.right[step];
  if (!kind) throw new Error(`leverAsk: ${step} has no double`);
  if (kind === 'perfect') return { title: 'All in order?', sub: 'Right is all five in order.' };
  // Pair's lever rides your own tap, locked in before you met the four (ruling 192; G-23 ruling 245)
  // G-23 B16: the question alone; the lever's lamps show what it pays
  if (kind === 'half' && step === 'pair') return { title: 'Found it, and quick?', sub: '' };
  if (kind === 'half') return { title: `Sure of ${p.halfAt}?`, sub: `Right is a score of ${p.halfAt} or more.` };
  throw new Error(`leverAsk: no words for '${kind}'`);
}

/** What a step that offers no lever says beside its number (G-23 D4, ruling 246): how many in
 *  100 of the crowd it beat. */
export const PLAIN_CAPTION = 'IN 100';

/** What the reveal says beside the number after the lever, the same words on every step (G-23 D4,
 *  ruling 246: one or two words; the long captions with the base went). */
export function leverCaption(base: number, right: boolean, choice: DareChoice, step: StepId, p = screens().dares): string {
  whole(base, 'leverCaption');
  const kind = p.right[step];
  if (kind !== 'perfect' && kind !== 'half') throw new Error(`leverCaption: no words for '${kind}'`);
  if (choice === 'bank') return right ? 'BANKED' : 'MISSED';
  return right ? 'DOUBLED' : 'DOUBLE LOST';
}

export interface DayScore {
  points: number; // the day: the average of what the games played paid, rounded (G-23 ruling 242)
  hands: number;
  hunch: number;
  paid: Partial<Record<StepId, number>>; // what each played step paid
  dares: Dares;
}

/** The day (G-23 ruling 242, his "can you not work out your overall score from each of your
 *  individual ones?"): the average of what each game played paid, rounded; 0 before any. Hands
 *  and Hunch are still the sums by bucket (kept, no longer shown). */
export function dayScore(results: Partial<Record<StepId, StepResult>>): DayScore {
  const out: DayScore = { points: 0, hands: 0, hunch: 0, paid: {}, dares: { taken: 0, offered: 0, cameOff: 0 } };
  for (const step of STEPS) {
    const r = results[step];
    if (!r) continue;
    const hands = whole(r.hands, `dayScore ${step} hands`);
    const hunch = whole(r.hunch, `dayScore ${step} hunch`);
    out.hands += hands;
    out.hunch += hunch;
    out.paid[step] = hands + hunch;
    out.dares.taken += r.dares?.taken ?? 0;
    out.dares.offered += r.dares?.offered ?? 0;
    out.dares.cameOff += r.dares?.cameOff ?? 0;
  }
  const played = Object.keys(out.paid).length;
  out.points = played === 0 ? 0 : Math.round((out.hands + out.hunch) / played);
  return out;
}

/** Which form the graph read takes today (ruling 13). */
export function readForm(card: number, p = screens().read): ReadForm {
  return p.forms[(((card - 1) % p.forms.length) + p.forms.length) % p.forms.length];
}

/** Select's score: all or nothing (ruling 13). */
export const selectScore = (pickedReal: boolean, p = screens().read): number => (pickedReal ? p.selectRight : 0);

/**
 * The pile the graph read is about: how far everyone got in Repeat today (his ruling, 27 Nov:
 * "read:repeat"), counted as the longest round each simulated player cleared (G-19 ruling 173):
 * one column for none, then one for each round, 4, 6, 8 and 10, the numbers the player has just
 * played. It counted lamps in a row while rounds were 3, 6 and 9 (G-18 ruling 162), which he found
 * made no sense ("can only get 3, 6, 9"). Every signed read function takes the pile's own length.
 * Shares over the columns, summing to 100.
 */
export function readRounds(card: number, lengths = roundLengths()): number[] {
  return crowdFor(card).players.map((p) => {
    const l = p.results.repeat.longest;
    if (l === 0) return 0;
    const k = lengths.indexOf(l);
    if (k < 0) throw new Error(`readRounds: ${l} is not a round played`);
    return k + 1;
  });
}
export const readBins = (): number => roundLengths().length + 1;
/** The read's columns as the axis names them: NONE, then each round's lamps. */
export const readAxis = (): string[] => ['NONE', ...roundLengths().map(String)];
export function readPile(card: number): number[] | null {
  const bins = readBins();
  return pileOf(readRounds(card), -0.5, bins - 0.5, bins);
}
/** Adjust on the read's columns (G-19 ruling 173): the signed rules.adjust, with the slide range
 *  and the puzzle's shift shrunk to fit five columns: at most floor((columns - 1) / 2), so 2 of 5
 *  (the signed 3 is kept wherever there is room for it). Scores stay on the signed range: a
 *  column out costs a third, as signed (ruling 176). */
export function readAdjust(p = rules().adjust): typeof p {
  return { ...p, maxShift: Math.max(1, Math.min(p.maxShift, Math.floor((readBins() - 1) / 2))) };
}

/**
 * Everyone's drawings of that pile, simulated as fields.ts simulatedDrawings makes them (each a
 * blend of the real pile and an even spread, plus noise; the signed rules.sim.drawing numbers),
 * but over the read's own columns: simulatedDrawings is fixed to the draw rule's twelve bins.
 * One a simulated player, seeded per card. The screen and fieldDay both use this, so the crowd
 * on the reveal is the crowd the field is scored as.
 */
export function readDrawings(card: number): number[][] {
  const S = rules().sim.drawing;
  const real = readPile(card);
  if (!real) return [];
  const rng = stream(config.seedName, card, 'drawings:read');
  const even = 100 / real.length;
  const out: number[][] = [];
  const count = fieldsFor(card).repeat.longest.length;
  for (let k = 0; k < count; k++) {
    const w = S.weightFrom + (S.weightTo - S.weightFrom) * rng();
    const d = normalise(real.map((x) => Math.max(0, w * x + (1 - w) * even + S.noise * 100 * dgauss(rng))));
    out.push(d ?? real.map(() => even));
  }
  return out;
}

export interface FieldDay {
  /** each simulated player's base on each game: the game's own score before G-23 S, which a
   *  number is ranked on (INK: play plus guess; Find yourself: 100 minus the gap) */
  base: Record<StepId, number[]>;
  /** what each paid on each game: how many in 100 of the rest it beat (G-23 ruling 241) */
  paid: Record<StepId, number[]>;
  hands: number[]; // each one's Hands, the sum of the Hands games' numbers, in the field's order
  hunch: number[];
  /** each one's day: the average of its eight numbers, rounded (ruling 242) */
  points: number[];
  /** each one's day over the seven games before Find yourself, unrounded (ruling 243) */
  before: number[];
  tallies: Tally[]; // their dares, for the personality line
  findGuesses: number[]; // what each said on Find yourself today: what its reveal draws
}

const cache = new Map<number, FieldDay>();

/** Numbers from bases, each against the rest (ruling 241): a miss (0 or less) pays 0; any other
 *  base pays the share of the rest it beats, ties half, rounded. */
export function placesWithin(bases: number[]): number[] {
  const within = sharesWithin(bases.map((b) => [-b]));
  return bases.map((b, i) => (b > 0 ? Math.round(within[i]) : 0));
}

/**
 * The simulated field's day: every simulated player scored on every step by the same rules as
 * you, each against the rest. They take no doubles and bank Repeat at their longest run. Made-up
 * where the old crowd model has no record (config/screens.json "sim"); every screen that shows
 * it says "simulated crowd" somewhere (since G-23, Home and the scorecard).
 */
export function fieldDay(card: number): FieldDay {
  const hit = cache.get(card);
  if (hit) return hit;
  const F = fieldsFor(card);
  const crowd = crowdFor(card);
  const S = screens().sim;
  const n = crowd.players.length;
  const rng = stream(config.seedName, card, 'field-day');
  const r0 = (xs: number[]) => xs.map((x) => Math.round(x));

  const stop = simStopPoints(card);
  const truth = F.count.truth;
  const count = r0(sharesWithin(values(F.count.answers).map((a) => [Math.abs(a - truth)])));
  const repeat = r0(sharesWithin(values(F.repeat.longest).map((l) => [-l])));
  const takeoffs = values(F.longJump.takeoffs);
  const jump = takeoffs.map((t, i) => jumpScore(t, takeoffs.filter((_, j) => j !== i)));
  const hides = values(F.hideSeek.hides);
  const seeks = values(F.hideSeek.seeks);
  const rest = <T>(xs: T[], i: number) => xs.filter((_, j) => j !== i);
  // ruling 233: each half against the best there was, as yours is (each half rounded, as yours)
  const pg = F.hideSeek.playground;
  const hideseek = hides.map((h, i) => hideSeekPoints(Math.round(hidePoints(h, rest(seeks, i), pg)), Math.round(seekPoints(seeks[i], rest(hides, i)))));
  const pf = pairField(card);
  const pair = pf.ms.map((ms, i) => pairPickScore(ms !== null, ms ?? 0, pf.ms.filter((_, j) => j !== i)));
  const sortKeys = crowd.players.map((p) => rankKey('sort', p.results.sort));
  const sort = r0(sharesWithin(sortKeys));

  const form = readForm(card);
  let read: number[];
  if (form === 'draw') {
    const real = readPile(card);
    const drawings = readDrawings(card);
    read = Array.from({ length: n }, (_, i) => (real && drawings[i] ? Math.round(overlap(drawings[i], real)) : 50));
  } else if (form === 'select') {
    read = Array.from({ length: n }, () => (rng() < S.selectRight ? screens().read.selectRight : 0));
  } else {
    const shift = adjustShift(card, readAdjust());
    read = Array.from({ length: n }, () => Math.round(adjustScore(shift, -shift + Math.round(S.adjustSd * dgauss(rng)))));
  }

  // INK's base is its play plus its guess, as it paid until G-23 (ruling 185)
  const inkHands = inkFieldHands(inkField(card).tallies);
  const inkHunch = inkFieldHunch(card);
  const ink = inkHands.map((h, i) => h + inkHunch[i]);

  const before7: Omit<Record<StepId, number[]>, 'find'> = { stop, count, repeat, jump, hideseek, pair, sort, read, ink };
  const placed = Object.fromEntries(Object.entries(before7).map(([k, v]) => [k, RANKED.has(k as StepId) ? placesWithin(v) : v.map((x) => Math.round(x))])) as Omit<Record<StepId, number[]>, 'find'>;
  // Find yourself, like with like (ruling 243): a simulated player's truth is its day over the
  // seven before Find, as yours is; its guess is that truth plus the pride (or modesty) the old
  // crowd model gave it, its guess minus its own truth.
  const beforeOf = Array.from({ length: n }, (_, i) => BEFORE_FIND.reduce((t, s) => t + placed[s as Exclude<StepId, 'find'>][i], 0) / BEFORE_FIND.length);
  const guesses = values(F.find.guesses);
  const truths = values(F.find.truths);
  const findGuesses = beforeOf.map((t, i) => Math.min(100, Math.max(0, Math.round(t) + guesses[i] - truths[i])));
  const findBase = beforeOf.map((t, i) => findBaseOf(findGuesses[i], Math.round(t)));

  // Find yourself is off the card (G-24 ruling 260); its numbers are still made, for its screen
  const base: Record<StepId, number[]> = { ...before7, find: findBase };
  const paid: Record<StepId, number[]> = { ...placed, find: placesWithin(findBase) };
  const sum = (bucket: 'hands' | 'hunch') => Array.from({ length: n }, (_, i) => STEPS.reduce((t, s) => t + (BUCKET[s] === bucket ? paid[s][i] : 0), 0));
  const hands = sum('hands');
  const hunch = sum('hunch');
  const points = Array.from({ length: n }, (_, i) => Math.round(STEPS.reduce((t, s) => t + paid[s][i], 0) / STEPS.length));
  // every dare the card can offer: each double, and each bank-or-go-on in Repeat (after every
  // round but the last)
  const offered = screens().dares.doubleOn.length + (roundLengths().length - 1);
  const tallies: Tally[] = Array.from({ length: n }, () => {
    const rate = Math.min(1, Math.max(0, S.dareMean + S.dareSd * dgauss(rng)));
    let acts = 0;
    let right = 0;
    for (let k = 0; k < offered; k++) {
      if (rng() < rate) {
        acts++;
        if (rng() < 0.5) right++;
      }
    }
    return { acts, chances: offered, right };
  });
  const out: FieldDay = { base, paid, hands, hunch, points, before: beforeOf, tallies, findGuesses };
  cache.set(card, out);
  return out;
}

/** Find yourself's base (ruling 241): 100 minus how far your guess was from your day, 0 to 100. */
export const findBaseOf = (guess: number, truth: number): number => 100 + findYourself(guess, truth).hunch;

/** The games whose own score is not already a share of the crowd beaten, so their number is that
 *  score ranked (ruling 241). The rest (Stop, Count, Repeat, Long jump, Pair, and Sort and the read
 *  off the card) already score how many in 100 of the crowd you beat, ties half, a miss 0: ranking
 *  them again would lose their ties to rounding, so their number is their score. */
export const RANKED: ReadonlySet<StepId> = new Set<StepId>(['hideseek', 'ink', 'find']);

/**
 * A game's number (G-23 ruling 241, his "each game is how many out of 100 you are"): how many in
 * 100 of the simulated crowd you beat at it. On a RANKED game, your base against the crowd's,
 * ties half, rounded, and a miss (a base of 0 or less) pays 0; on any other game the base is
 * already that number. base is the game's own score as its rules make it.
 */
export function placeOf(card: number, step: StepId, base: number): number {
  if (!Number.isFinite(base)) throw new Error('placeOf: not a number');
  if (!RANKED.has(step)) return Math.round(base);
  if (base <= 0) return 0;
  return Math.round(shareBelow(base, fieldDay(card).base[step]));
}

/** The steps before Find yourself: the day Find asks about (ruling 243). Since Find left the card
 *  (G-24 ruling 260) that is every game on it. */
export const BEFORE_FIND: CardStep[] = [...STEPS];

/** Your day over the games before Find yourself (ruling 243; since G-24 every game on the card,
 *  Find being off it): the average of what they
 *  paid, a game not played counting 0, rounded. Find yourself's truth is this number. */
export function dayBeforeFind(results: Partial<Record<StepId, StepResult>>): number {
  const sum = BEFORE_FIND.reduce((t, s) => t + (results[s] ? whole(results[s]!.hands, 'dayBeforeFind') + whole(results[s]!.hunch, 'dayBeforeFind') : 0), 0);
  // held to the dial's 0 to 100: a doubled Pair (200) or a lost double can take seven games past it
  return Math.min(100, Math.max(0, Math.round(sum / BEFORE_FIND.length)));
}

/** The personality word and its line (Z4, R-12), from your dares today against the field's. The
 *  signed rule with one number of the screens' own: the fewest chances that give a word
 *  (config/screens.json dares.minChances, G-18 ruling 161); a day offers four at most since G-19
 *  ruling 172 (the lever and Repeat's three bank-or-go-on offers), so 2 is kept. */
export function dayPersonality(card: number, dares: Dares): Personality | null {
  const p = { ...rules().personality, minChances: screens().dares.minChances };
  return personality('dare', { acts: dares.taken, chances: dares.offered, right: dares.cameOff }, fieldDay(card).tallies, p);
}

/** What the scorecard is fixed to when the card is finished: computed once, stored, never redone.
 *  The day is score.points (ruling 242); the old "better than N in 100 today" went with G-23. */
export interface DayRecord {
  card: number;
  score: DayScore;
  personality: Personality | null;
  simulated: true;
}

export function dayRecord(card: number, results: Partial<Record<StepId, StepResult>>): DayRecord {
  const score = dayScore(results);
  return { card, score, personality: dayPersonality(card, score.dares), simulated: true };
}
