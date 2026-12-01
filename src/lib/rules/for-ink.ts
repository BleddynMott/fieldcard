// INK, the Stroop game (G-20 part F; design/directions/stroop-g19.html, his picks P1 and G1 to G3
// rotating). A colour word is shown in an ink that names it (a match) or another (a clash); you tap
// the ink. Twelve words a day in an order fixed for the card; more clash, and each word stays up
// for less time, through the week. INK pays Hands for the play (time per right answer, a wrong tap
// costing a fixed time, as a share of the simulated crowd beaten, ties half) and Hunch for one
// guess about the crowd, asked before your own result (ruling 185): G1 how much slower everyone
// was on a clash, G2 a drawing of the crowd's time per clashing word, G3 how many got all twelve
// right. Card n asks G[(n - 1) mod 3]. The crowd is simulated from made-up numbers (the Stroop
// page's: 0.75 s a matching word, +15 % on a clash, 0 or 1 wrong). The reveals said so until G-24 removed the label (ruling 252); config says so.
// Pure and seeded; the numbers are in config/screens.json "ink".
import { dayOfCard, weekdayStep } from '../card';
import { config } from '../config';
import { dexp, dgauss } from '../dmath';
import { overlap } from '../reads';
import { stream } from '../rng';
import { clamp, pickIndex, sharesWithin, shareBeaten, shuffle } from '../stats';
import { placeOf, stepResult, type StepResult } from './for-day';
import { screens } from './for-screens';
import { rules } from './params';
import { averageDrawing, drawResult, normalise, strokeToBins, type StrokePoint } from './read';

/** The four inks, as their names are written; each is an event colour as paint (DESIGN.md). */
export const INK_NAMES = ['RED', 'BLUE', 'GREEN', 'ORANGE'] as const;

export interface InkWord {
  word: number; // the colour the word names, index into INK_NAMES
  ink: number; // the colour it is painted in: the right answer
  clash: boolean; // word !== ink
}

export interface InkCard {
  step: number; // Monday 0 ... Sunday 6
  words: InkWord[];
  clashes: number;
  wordMs: number; // how long a word stays up before it counts as missed
}

export type InkForm = 'slower' | 'draw' | 'all';

export interface InkParams {
  words: number;
  clashMonday: number;
  clashStepPerDay: number;
  wordMsMonday: number;
  wordMsStepPerDay: number;
  wordMsFloor: number;
  wrongMs: number;
  forms: InkForm[];
  slowerMax: number;
  drawEdgesMs: number[];
  sim: {
    matchMs: number;
    matchSpread: number;
    matchMinMs: number;
    matchMaxMs: number;
    slowMean: number;
    slowSd: number;
    slowMax: number;
    wordNoise: number;
    wrongNone: number;
    wrongOne: number;
    clashWrongShare: number;
    guessSd: number;
  };
}

export const inkParams = (): InkParams => screens().ink;

/** The day's twelve words, in the card's order: `clashes` of them clash, the rest match; no word
 *  names the same colour as the word before it. */
export function inkCard(card: number, p = inkParams()): InkCard {
  if (!(Number.isInteger(card) && card >= 1)) throw new Error('inkCard: card must be a whole number, 1 or more');
  const rng = stream(config.seedName, card, 'ink');
  const step = weekdayStep(dayOfCard(card));
  const n = p.words;
  const clashes = clamp(Math.round(p.clashMonday + p.clashStepPerDay * step), 0, n);
  const flags = shuffle(rng, [...Array.from({ length: clashes }, () => true), ...Array.from({ length: n - clashes }, () => false)]);
  const words: InkWord[] = [];
  for (const clash of flags) {
    const before = words.length > 0 ? words[words.length - 1].word : -1;
    let word = pickIndex(rng, INK_NAMES.length);
    while (word === before) word = pickIndex(rng, INK_NAMES.length);
    let ink = word;
    if (clash) {
      const others = INK_NAMES.map((_, i) => i).filter((i) => i !== word);
      ink = others[pickIndex(rng, others.length)];
    }
    words.push({ word, ink, clash });
  }
  const wordMs = Math.max(p.wordMsFloor, p.wordMsMonday + p.wordMsStepPerDay * step);
  return { step, words, clashes, wordMs };
}

/** Which guess the card asks, by card number from config's forms: since G-24 only 'all' (his G1);
 *  G-20 rotated 'slower', 'draw', 'all' from card 1. */
export function inkForm(card: number, p = inkParams()): InkForm {
  return p.forms[(((card - 1) % p.forms.length) + p.forms.length) % p.forms.length];
}

/** One word's answer: the ink tapped (null: the word ran out of time) and how long it took. */
export interface InkTap {
  ink: number | null;
  ms: number;
}

export interface InkTally {
  right: number;
  wrong: number; // wrong taps and words left to run out
  /** every word's time (a word that ran out counts its full time) plus wrongMs a wrong answer */
  totalMs: number;
  /** totalMs over the right answers: the play's measure, lower is better; null with none right */
  perRightMs: number | null;
  /** how much slower your right clashing words were than your right matching ones, in %, whole;
   *  null without a right answer of each kind */
  slower: number | null;
  /** your mean time a right clashing word, ms; null with none */
  clashMs: number | null;
}

const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

/** What a play of the day's words adds up to. taps: one a word, in order. */
export function inkTally(card: InkCard, taps: InkTap[], p = inkParams()): InkTally {
  if (taps.length !== card.words.length) throw new Error(`inkTally: one tap a word (${card.words.length}), got ${taps.length}`);
  let right = 0;
  let totalMs = 0;
  const match: number[] = [];
  const clash: number[] = [];
  taps.forEach((t, i) => {
    if (!(Number.isFinite(t.ms) && t.ms >= 0)) throw new Error('inkTally: a time of 0 or more');
    if (t.ink !== null && !(Number.isInteger(t.ink) && t.ink >= 0 && t.ink < INK_NAMES.length)) throw new Error('inkTally: an ink is 0 to 3, or null');
    const ms = t.ink === null ? card.wordMs : Math.min(t.ms, card.wordMs);
    const ok = t.ink === card.words[i].ink;
    totalMs += ms + (ok ? 0 : p.wrongMs);
    if (ok) {
      right += 1;
      (card.words[i].clash ? clash : match).push(ms);
    }
  });
  const slower = match.length > 0 && clash.length > 0 ? Math.round((mean(clash) / mean(match) - 1) * 100) : null;
  return { right, wrong: taps.length - right, totalMs, perRightMs: right > 0 ? totalMs / right : null, slower, clashMs: clash.length > 0 ? mean(clash) : null };
}

/** The play's key for ranking, lower is better: none right is behind everyone with one right. */
const keyOf = (t: InkTally): number[] => (t.perRightMs === null ? [1, t.totalMs] : [0, t.perRightMs]);

export interface InkField {
  taps: InkTap[][]; // each simulated player's twelve answers
  tallies: InkTally[];
}

const fieldCache = new Map<number, InkField>();

/**
 * The simulated crowd on today's words (made up, the Stroop page's numbers in config/screens.json
 * ink.sim): each player has their own time for a matching word and their own slow-down on a
 * clash; each word's time is that with a little noise; a few answer wrong (mostly none, some one,
 * a few two or three), more often on a clashing word. A word slower than the day's limit runs out.
 */
export function inkField(card: number, p = inkParams()): InkField {
  const hit = fieldCache.get(card);
  if (hit && p === inkParams()) return hit;
  const S = p.sim;
  const day = inkCard(card, p);
  const rng = stream(config.seedName, card, 'ink-field');
  const size = config.crowd.size; // one a simulated player, so fieldDay can add INK to their day
  const taps: InkTap[][] = [];
  for (let k = 0; k < size; k++) {
    const matchMs = clamp(S.matchMs * dexp(S.matchSpread * dgauss(rng)), S.matchMinMs, S.matchMaxMs);
    const slow = clamp(S.slowMean + S.slowSd * dgauss(rng), 0, S.slowMax);
    const r = rng();
    const wrongs = r < S.wrongNone ? 0 : r < S.wrongNone + S.wrongOne ? 1 : 2 + (rng() < 0.5 ? 1 : 0);
    // which words they get wrong: a clashing word clashWrongShare of the time, where there is one
    const clashes = day.words.map((w, i) => (w.clash ? i : -1)).filter((i) => i >= 0);
    const matches = day.words.map((w, i) => (w.clash ? -1 : i)).filter((i) => i >= 0);
    const wrongAt = new Set<number>();
    while (wrongAt.size < Math.min(wrongs, day.words.length)) {
      const pool = (clashes.length > 0 && rng() < S.clashWrongShare) || matches.length === 0 ? clashes : matches;
      wrongAt.add(pool[pickIndex(rng, pool.length)]);
    }
    const mine = day.words.map((w, i): InkTap => {
      const ms = Math.round(matchMs * (w.clash ? 1 + slow : 1) * dexp(S.wordNoise * dgauss(rng)));
      if (ms >= day.wordMs) return { ink: null, ms: day.wordMs };
      if (!wrongAt.has(i)) return { ink: w.ink, ms };
      const others = INK_NAMES.map((_, j) => j).filter((j) => j !== w.ink);
      return { ink: others[pickIndex(rng, others.length)], ms };
    });
    taps.push(mine);
  }
  const out = { taps, tallies: taps.map((t) => inkTally(day, t, p)) };
  if (p === inkParams()) fieldCache.set(card, out);
  return out;
}

/** INK's Hands: the share of the field your time per right answer beats, ties half, whole. An
 *  empty field: 50. */
export function inkHands(mine: InkTally, field: InkTally[]): number {
  return Math.round(shareBeaten(keyOf(mine), field.map(keyOf)));
}

/** The field's own Hands, each against the rest. */
export const inkFieldHands = (field: InkTally[]): number[] => sharesWithin(field.map(keyOf)).map((x) => Math.round(x));

// ---- the three guesses ------------------------------------------------------------------------

/** The middle of a list (the mean of the two middle values for an even count); null if empty. */
function middle(xs: number[]): number | null {
  if (xs.length === 0) return null;
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

/** G1's answer: how much slower the crowd's middle player was on a clashing word than on a
 *  matching one, in %, whole, held to the dial (0 to slowerMax). null for an empty field. */
export function crowdSlower(card: number, p = inkParams()): number | null {
  const m = middle(inkField(card, p).tallies.map((t) => t.slower).filter((x): x is number => x !== null));
  return m === null ? null : clamp(Math.round(m), 0, p.slowerMax);
}

/** G3's answer: how many in 100 of the crowd got all twelve right, whole. null for an empty field. */
export function crowdAllRight(card: number, p = inkParams()): number | null {
  const t = inkField(card, p).tallies;
  return t.length === 0 ? null : Math.round((t.filter((x) => x.wrong === 0).length / t.length) * 100);
}

/** G2's columns: a clashing word's time cut at drawEdgesMs, quick to slow. */
export function inkColumn(ms: number, p = inkParams()): number {
  const k = p.drawEdgesMs.findIndex((e) => ms < e);
  return k < 0 ? p.drawEdgesMs.length : k;
}

/** G2's axis, quick to slow, in seconds: "<0.8", "0.8", ... the last edge and over, "1.1+". */
export function inkAxis(p = inkParams()): string[] {
  const s = (ms: number) => (ms / 1000).toFixed(1);
  return [`<${s(p.drawEdgesMs[0])}`, ...p.drawEdgesMs.slice(0, -1).map(s), `${s(p.drawEdgesMs[p.drawEdgesMs.length - 1])}+`];
}

/** G2's pile: the share of the crowd whose time a right clashing word falls in each column,
 *  summing to 100. null with nobody to count. */
export function inkPile(card: number, p = inkParams()): number[] | null {
  const c = new Array<number>(p.drawEdgesMs.length + 1).fill(0);
  for (const t of inkField(card, p).tallies) if (t.clashMs !== null) c[inkColumn(t.clashMs, p)] += 1;
  return normalise(c);
}

/** G2's fact line, from the day's pile (DESIGN.md Do 2): the busiest column and its share, as
 *  the title's two lines: "27% took" / "0.8 to 0.9 s a clash." A tie goes to the quicker. */
export function inkDrawFact(pile: number[], p = inkParams()): [string, string] {
  const k = pile.indexOf(Math.max(...pile));
  const s = (ms: number) => (ms / 1000).toFixed(1);
  const e = p.drawEdgesMs;
  const span = k === 0 ? `under ${s(e[0])} s` : k >= e.length ? `${s(e[e.length - 1])} s or more` : `${s(e[k - 1])} to ${s(e[k])} s`;
  return [`${Math.round(pile[k])}% took`, `${span} a clash.`];
}

/** Everyone's drawings of that pile, as the read's are made (readDrawings): each a blend of the
 *  real pile and an even spread, plus noise (the signed rules.sim.drawing numbers), seeded. */
export function inkDrawings(card: number, p = inkParams()): number[][] {
  const S = rules().sim.drawing;
  const real = inkPile(card, p);
  if (!real) return [];
  const rng = stream(config.seedName, card, 'drawings:ink');
  const even = 100 / real.length;
  return inkField(card, p).tallies.map(() => {
    const w = S.weightFrom + (S.weightTo - S.weightFrom) * rng();
    return normalise(real.map((x) => Math.max(0, w * x + (1 - w) * even + S.noise * 100 * dgauss(rng)))) ?? real.map(() => even);
  });
}

/** G1 and G3's Hunch (ruling 188): how near the dial's needle was, on the dial's own 0 to 100,
 *  100 for spot on, less one a point off, never below 0. G1's dial runs 0 to slowerMax %, so a
 *  point of slow-down is 100 / slowerMax of the dial. */
export function nearHunch(guess: number, truth: number, span = 100): number {
  if (!(Number.isFinite(guess) && Number.isFinite(truth))) throw new Error('nearHunch: two numbers');
  return Math.max(0, Math.round(100 - (Math.abs(guess - truth) * 100) / span));
}

/** A guess as stored: G1 and G3 a number on the dial, G2 the finger's stroke. */
export type InkGuess = { form: 'slower' | 'all'; value: number } | { form: 'draw'; stroke: StrokePoint[] };

export interface InkGuessScore {
  hunch: number;
  /** the crowd's answer: a number for G1 and G3, the pile for G2 */
  truth: number | number[] | null;
  /** G2: your drawing as shares, and everyone's average drawing */
  mine?: number[];
  average?: number[] | null;
  crowdPoints?: number | null;
}

/** A guess's Hunch against the crowd's answer. A guess of another form than the card's is refused;
 *  null for a drawing too short to read (the screen keeps Done shut). */
export function inkGuessScore(card: number, guess: InkGuess, p = inkParams()): InkGuessScore | null {
  if (guess.form !== inkForm(card, p)) throw new Error(`inkGuessScore: card ${card} asks '${inkForm(card, p)}', not '${guess.form}'`);
  if (guess.form === 'slower') {
    const truth = crowdSlower(card, p);
    return { hunch: truth === null ? 0 : nearHunch(guess.value, truth, p.slowerMax), truth };
  }
  if (guess.form === 'all') {
    const truth = crowdAllRight(card, p);
    return { hunch: truth === null ? 0 : nearHunch(guess.value, truth), truth };
  }
  const real = inkPile(card, p);
  if (!real) return { hunch: 0, truth: null };
  const mine = strokeToBins(guess.form === 'draw' ? guess.stroke : [], real.length);
  if (!mine) return null;
  const everyone = inkDrawings(card, p);
  const r = drawResult(mine, real, everyone);
  return { hunch: Math.round(r.score), truth: real, mine, average: averageDrawing(everyone), crowdPoints: r.crowdScore === null ? null : Math.round(r.crowdScore) };
}

/** The field's Hunch on today's guess: on G1 and G3 a simulated needle lands at the answer plus
 *  noise (sim.guessSd points of the dial, made up); on G2 each drawing is scored as yours is. */
export function inkFieldHunch(card: number, p = inkParams()): number[] {
  const n = inkField(card, p).tallies.length;
  const form = inkForm(card, p);
  if (form === 'draw') {
    const real = inkPile(card, p);
    return inkDrawings(card, p).map((d) => (real ? Math.round(overlap(d, real)) : 0));
  }
  const truth = form === 'slower' ? crowdSlower(card, p) : crowdAllRight(card, p);
  const span = form === 'slower' ? p.slowerMax : 100;
  const rng = stream(config.seedName, card, 'ink-guess');
  return Array.from({ length: n }, () => {
    if (truth === null) return 0;
    const dial = clamp((truth * 100) / span + p.sim.guessSd * dgauss(rng), 0, 100);
    return nearHunch((dial * span) / 100, truth, span);
  });
}

/** What each simulated player's INK paid: Hands for the play and Hunch for the guess. */
export function inkFieldPaid(card: number, p = inkParams()): number[] {
  const hands = inkFieldHands(inkField(card, p).tallies);
  const hunch = inkFieldHunch(card, p);
  return hands.map((h, i) => h + hunch[i]);
}

export interface InkOutcome {
  tally: InkTally;
  hands: number; // the play's score, 0 to 100 (inkHands)
  base: number; // INK's own score: the play plus the guess, 0 to 200, what the number is ranked on
  place: number; // the number (G-23 ruling 241): how many in 100 of the crowd the base beats
  guess: InkGuessScore;
  result: StepResult;
}

/** INK's result from the rules: the play's Hands and the guess's Hunch, stored with the play. The
 *  one place it is put together. null for a drawing too short to read. */
export function inkOutcome(card: number, taps: InkTap[], guess: InkGuess, p = inkParams()): InkOutcome | null {
  const day = inkCard(card, p);
  const tally = inkTally(day, taps, p);
  const score = inkGuessScore(card, guess, p);
  if (!score) return null;
  const hands = inkHands(tally, inkField(card, p).tallies);
  const base = hands + score.hunch;
  const place = placeOf(card, 'ink', base);
  // the whole number is paid as INK's, in Hands (ruling 241: the play and the guess are one game)
  const result = stepResult('ink', place, { play: { taps: taps.map((t) => ({ ink: t.ink, ms: t.ms })), guess } });
  return { tally, hands, base, place, guess: score, result };
}

/** The opening's example word (review 2): RED in blue ink, unless that is the day's first word,
 *  then BLUE in red; so no word of the day is seen before its clock starts. */
export function inkExample(card: InkCard): InkWord {
  const a = { word: 0, ink: 1, clash: true };
  const first = card.words[0];
  return first && first.word === a.word && first.ink === a.ink ? { word: 1, ink: 0, clash: true } : a;
}

/** The reveal's words for G1 and G3 (review 7, 36): everyone's answer as the title's two lines,
 *  and the line under it in your yellow, your guess and your own number. A slow-down below 0
 *  (your clashes quicker than your matches) is said as quicker, never "-12% slower". */
export function inkRevealWords(form: 'slower' | 'all', truth: number | null, said: number, tally: InkTally): { title: string[]; mine: string } {
  if (form === 'slower') {
    const you = tally.slower === null ? 'You got no clash right.' : tally.slower < 0 ? `You were ${-tally.slower}% quicker.` : `You were ${tally.slower}% slower.`;
    return { title: truth === null ? ['Nobody played.'] : [`Everyone was ${truth}%`, 'slower on a clash.'], mine: `You said ${said}%. ${you}` };
  }
  return { title: truth === null ? ['Nobody played.'] : [`${truth} in 100 got`, 'all twelve right.'], mine: `You said ${said}. You got ${tally.right} of ${tally.right + tally.wrong} right.` };
}

/** Where a number stands on the guess's dial, 0 to 100: G1's runs 0 to slowerMax %. */
export const dialOf = (form: 'slower' | 'all', v: number, p = inkParams()): number => Math.min(100, Math.max(0, form === 'slower' ? (v * 100) / p.slowerMax : v));

/** How a tap's time reads on the reveal: "0.84 s". */
export const seconds = (ms: number): string => `${(ms / 1000).toFixed(2)} s`;
