// The graph read's fact line, built from the day's pile (DESIGN.md Do 2). Words only.
import { readFact } from '../../lib/rules/for-read';

export function factLine(pile: number[]): string {
  const f = readFact(pile);
  return f.side === 'even' ? 'Half stopped late.' : `${f.share}% stopped ${f.side}.`;
}
