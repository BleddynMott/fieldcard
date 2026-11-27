// The graph read's fact line, built from the day's pile (DESIGN.md Do 2). Words only.
import { readFact } from '../../lib/rules/for-read';

/** The fact as the title's two lines: it does not fit one line at the title's size. */
export function factLines(pile: number[]): [string, string] {
  const f = readFact(pile);
  return [`${f.share}% cleared`, `${f.rounds} rounds or more.`];
}

export const factLine = (pile: number[]): string => factLines(pile).join(' ');
