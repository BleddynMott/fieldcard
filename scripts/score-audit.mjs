// Loads scripts/score-audit.ts through Vite (the rules import JSON and TypeScript) and prints it.
import { createServer } from 'vite';

const [from = '1', count = '30'] = process.argv.slice(2);
const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
try {
  const m = await server.ssrLoadModule('/scripts/score-audit.ts');
  console.log(m.audit(Number(from), Number(count)));
  console.log('\n' + (await m.hideSeekRange(Number(from), Number(count))));
} finally {
  await server.close();
}
