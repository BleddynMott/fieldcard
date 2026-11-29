// The card's run: which screen comes next, given what is stored. One attempt a day (G-02 R6): a
// step's result is written once; a step left after it started counts as played and pays nothing
// (R11), and the player is told. Pure, so the tests can run it; App.svelte carries it out.
// Replaces lib/flow.ts (the old card), which stays for the old card's own tests.
import { abandonedStep, STEPS, type StepId, type StepResult } from './rules/for-day';

export { STEPS, type StepId, type StepResult };

/** What a step is called on a notice and on the scorecard's footlight. */
export const STEP_NAME: Record<StepId, string> = {
  stop: 'Stop',
  count: 'Count',
  repeat: 'Repeat',
  jump: 'Long jump',
  hideseek: 'Hide and Seek',
  pair: 'Pair',
  sort: 'Sort',
  read: 'The graph read',
  ink: 'INK',
  find: 'Find yourself',
};

export interface NextMove {
  screen: StepId | 'scorecard' | 'home';
  record: [string, StepResult][]; // results to store first, in order
  notice: string;
}

export function nextMove(steps: Record<string, unknown>, finished: boolean): NextMove {
  if (finished) return { screen: 'day' in steps ? 'scorecard' : 'home', record: [], notice: '' };
  const record: [string, StepResult][] = [];
  const left: string[] = [];
  for (const s of STEPS) {
    if (s in steps) continue;
    if (`${s}:started` in steps) {
      record.push([s, abandonedStep(s)]);
      left.push(STEP_NAME[s]);
      continue;
    }
    return { screen: s, record, notice: noticeFor(left) };
  }
  return { screen: 'scorecard', record, notice: noticeFor(left) };
}

function noticeFor(left: string[]): string {
  if (left.length === 0) return '';
  const names = left.length > 1 ? `${left.slice(0, -1).join(', ')} and ${left[left.length - 1]}` : left[0];
  return `You left ${names} before it finished, so it counts as played.`;
}

/** The results stored so far, by step. */
export function resultsOf(steps: Record<string, unknown>): Partial<Record<StepId, StepResult>> {
  const out: Partial<Record<StepId, StepResult>> = {};
  for (const s of STEPS) if (s in steps) out[s] = steps[s] as StepResult;
  return out;
}
