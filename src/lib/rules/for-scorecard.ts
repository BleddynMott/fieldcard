// What the scorecard says, from the day's record: the footlights (one a game, with what it paid),
// the personality line, and the share text. Nothing here scores anything: the record is fixed when
// the card is finished (for-day.ts dayRecord) and these functions only read it, with the stored
// results for what the record does not hold (a left step, a dare that did not come off). Pure.
// Rulings 110 to 118 in tasks/G-16-scorecard.md.
import { doubles, STEPS, type DayRecord, type StepId, type StepResult } from './for-day';
import { findCaption } from './for-find';
import type { Personality } from './layers';

/** A game's name on its footlight: six letters at most, so nine fit across a phone (ruling 110). */
export const SHORT: Record<StepId, string> = {
  stop: 'STOP',
  count: 'COUNT',
  repeat: 'REPEAT',
  jump: 'JUMP',
  hideseek: 'HIDE',
  pair: 'PAIR',
  sort: 'SORT',
  read: 'GRAPH',
  find: 'FIND',
};

/** Under the scorecard's number, what you said on Find yourself and how far off (G-18 F2): Find
 *  asked for that number, so the scorecard answers it. null where Find was left or not played. */
export function saidLine(r: StepResult | undefined): string | null {
  const p = r?.play as { guess?: unknown; gap?: unknown } | undefined;
  if (!r || r.abandoned || typeof p?.guess !== 'number' || typeof p.gap !== 'number') return null;
  const cap = findCaption(p.gap);
  return cap === 'SPOT ON' ? `YOU SAID ${p.guess} · SPOT ON` : `YOU SAID ${p.guess} · ${Math.abs(p.gap)} ${cap}`;
}

/** A number with a real minus sign, as the look writes a loss ("−10"). */
export const signed = (n: number): string => (n < 0 ? `−${Math.abs(n)}` : String(n));

/** lit: it paid something. dark: it paid nothing, or less than nothing. lost: a wrong double took
 *  points away. left: the step was left before it finished. */
export type LampState = 'lit' | 'dark' | 'lost' | 'left';

export interface Footlight {
  step: StepId;
  name: string;
  paid: number;
  text: string; // paid, as it is written on the lamp's window
  state: LampState;
}

/** A wrong double on a step that offers double or bank: a dare taken that did not come off, and
 *  points taken away (ruling 112). */
function wrongDouble(step: StepId, r: StepResult | undefined, paid: number): boolean {
  if (!r?.dares || paid >= 0 || !doubles(step)) return false;
  return r.dares.taken > r.dares.cameOff;
}

/** One footlight for each step of the card, in card order (rulings 110 to 113). */
export function footlights(day: DayRecord, results: Partial<Record<StepId, StepResult>>): Footlight[] {
  return STEPS.map((step) => {
    const paid = day.score.paid[step] ?? 0;
    const r = results[step];
    const state: LampState = r?.abandoned ? 'left' : paid > 0 ? 'lit' : wrongDouble(step, r, paid) ? 'lost' : 'dark';
    return { step, name: SHORT[step], paid, text: signed(paid), state };
  });
}

const dares = (n: number) => (n === 1 ? 'dare' : 'dares');

/** The line under the personality word, built from the day's numbers. */
export function personalityLine(p: Personality): string {
  return `You took ${p.you.acts} ${dares(p.you.acts)} of ${p.you.chances}. Most take ${p.most.acts}.`;
}

/**
 * The share text (ruling 115): plain text, words and numbers only, no link, nothing about the
 * card's contents. Three lines, or four when the day has a personality word. While the field is
 * simulated the text says so.
 */
export function shareText(day: DayRecord, card: number): string {
  const s = day.score;
  const lines = [
    `Fieldcard ${card}`,
    `${signed(s.points)} ${Math.abs(s.points) === 1 ? 'point' : 'points'} · better than ${day.better} in 100${day.simulated ? ' · simulated crowd' : ''}`,
    `Hands ${signed(s.hands)} · Hunch ${signed(s.hunch)}`,
  ];
  const p = day.personality;
  if (p) lines.push(`${p.word}: ${p.you.acts} ${dares(p.you.acts)} of ${p.you.chances}`);
  return lines.join('\n');
}
