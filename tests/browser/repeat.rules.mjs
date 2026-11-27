// G-09: the rules, loaded in Node (not in the page) so Repeat's play test can know today's pattern
// and recompute the score itself. Vite compiles the TypeScript; no port is opened and nothing is
// written into the project.
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer } from 'vite';

export async function loadRules() {
  const cacheDir = mkdtempSync(join(tmpdir(), 'fieldcard-rules-'));
  const vite = await createServer({ server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', logLevel: 'silent', cacheDir, optimizeDeps: { noDiscovery: true, include: [] } });
  const [events, fields, field, repeat] = await Promise.all(['/src/lib/rules/for-events.ts', '/src/lib/rules/fields.ts', '/src/lib/rules/field.ts', '/src/lib/events/repeat.ts'].map((m) => vite.ssrLoadModule(m)));
  return {
    sequence: (card) => repeat.generateRepeat(card).sequence,
    lengths: () => repeat.roundLengths(),
    fieldLongest: (card) => field.values(fields.fieldsFor(card).repeat.longest),
    repeatScore: events.repeatScore,
    async close() {
      await vite.close();
      rmSync(cacheDir, { recursive: true, force: true });
    },
  };
}

/** Reads one data- attribute of Repeat's drawing, as an expression for the page. */
export const at = (key) => `document.querySelector('[data-repeat]')?.dataset.${key}`;

/** Presses back the first `len` lamps of the pattern in round `round`, waiting for each to count. */
export async function pressBack(b, sequence, round, len, upTo = len) {
  await b.waitFor(`${at('state')} === 'turn' && ${at('round')} === '${round}'`, 30000, `your turn in round ${round}`);
  for (let i = 0; i < upTo; i++) {
    await b.press(`lamp-${sequence[i]}`);
    await b.waitFor(`${at('tapped')} === '${i + 1}'`, 4000, `press ${i + 1} of round ${round} to count`);
  }
}
