// G-23 check 1: what each game on the card pays the simulated field, over 30 cards.
// Run: node scripts/score-audit.mjs [from] [count]   (defaults: card 1, 30 cards)
// Every simulated player is scored by the same rules as you (fieldDay), so these are the
// points a real spread of plays gets: lowest, highest, median, and the share over 70.
import { fieldDay, STEPS } from '../src/lib/rules/for-day';

export function audit(from = 1, count = 30): string {
  const all: Record<string, number[]> = Object.fromEntries(STEPS.map((s) => [s, []]));
  const totals: number[] = [];
  for (let card = from; card < from + count; card++) {
    const f = fieldDay(card);
    for (const s of STEPS) all[s].push(...f.paid[s]);
    totals.push(...f.points);
  }
  const q = (xs: number[], p: number) => {
    const a = xs.slice().sort((x, y) => x - y);
    return a[Math.min(a.length - 1, Math.floor(p * (a.length - 1)))];
  };
  const row = (name: string, xs: number[], over = 70) =>
    `| ${name} | ${xs.length} | ${Math.min(...xs)} | ${q(xs, 0.1)} | ${q(xs, 0.5)} | ${q(xs, 0.9)} | ${Math.max(...xs)} | ${Math.round((100 * xs.filter((x) => x > over).length) / xs.length)}% |`;
  const out = [
    `cards ${from} to ${from + count - 1}, the simulated field`,
    '',
    '| game | plays | lowest | 10th | median | 90th | highest | over 70 |',
    '|---|---|---|---|---|---|---|---|',
    ...STEPS.map((s) => row(s, all[s])),
    '',
    '| the day (G-23: the average of the eight) | plays | lowest | 10th | median | 90th | highest | over 70 |',
    '|---|---|---|---|---|---|---|---|',
    row('the day', totals),
  ];
  return out.join('\n');
}

/** Hide and Seek's best and worst plays on each card (ruling 233): every piece to hide behind,
 *  every piece (and the best disc) to look at. */
export async function hideSeekRange(from = 1, count = 30): Promise<string> {
  const { fieldsFor } = await import('../src/lib/rules/fields');
  const { values } = await import('../src/lib/rules/field');
  const { hidePoints, seekPoints } = await import('../src/lib/rules/hideseek');
  const best: number[] = [];
  const worst: number[] = [];
  for (let card = from; card < from + count; card++) {
    const F = fieldsFor(card).hideSeek;
    const hs = F.playground.map((s) => hidePoints(s, values(F.seeks), F.playground));
    const ss = F.playground.map((s) => seekPoints(s, values(F.hides)));
    best.push(Math.round((Math.max(...hs) + Math.max(...ss)) / 2));
    worst.push(Math.round((Math.min(...hs) + Math.min(...ss)) / 2));
  }
  const med = (xs: number[]) => xs.slice().sort((a, b) => a - b)[Math.floor(xs.length / 2)];
  return `hideseek, looking straight at a piece: best play ${Math.min(...best)} to ${Math.max(...best)} (median ${med(best)}); worst play ${Math.min(...worst)} to ${Math.max(...worst)} (median ${med(worst)})`;
}
