// Side by side: a phone from the picked mock-up page and a screen of the app, both 390 by 720
// (G-05 spec 6). Usage:
//   node tests/browser/shot.mjs <mock svg id> <app url> <out.png> [steps.mjs]
// steps.mjs, if given, default-exports async (browser) => {} to play the app to the state wanted.
// MOCK_PAGE=<path> takes the phone from another mock-up page.
// The mock-up page loads its typefaces from Google Fonts; with no network its type falls back.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { launch } from './cdp.mjs';

const [mockId, appUrl, out, steps] = process.argv.slice(2);
if (!mockId || !appUrl || !out) {
  console.error('usage: node tests/browser/shot.mjs <mock svg id> <app url> <out.png> [steps.mjs]');
  process.exit(2);
}
// MOCK_PAGE: another mock-up page (G-18: design/directions/understood-g18.html)
const mockPage = pathToFileURL(resolve(process.env.MOCK_PAGE ?? 'design/directions/look-g04-picked.html')).href + '?bare=1';

const a = await launch({ width: 1700, height: 900 });
await a.goto(mockPage);
await a.sleep(600);
const box = await a.eval(`(() => { const e = document.getElementById(${JSON.stringify(mockId)}); if (!e) return null; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return { x: r.x + scrollX, y: r.y + scrollY, width: r.width, height: r.height }; })()`);
if (!box) throw new Error('the mock-up page has no #' + mockId);
const mockPng = out.replace(/\.png$/, '.mock.png');
await a.screenshot(mockPng, box);
await a.close();

const b = await launch();
await b.goto(appUrl);
if (steps) await (await import(pathToFileURL(resolve(steps)).href)).default(b);
await b.sleep(900);
const appPng = out.replace(/\.png$/, '.app.png');
await b.screenshot(appPng);
if (b.errors.length) console.error('page errors:', b.errors);
await b.close();

const data = (p) => 'data:image/png;base64,' + readFileSync(p).toString('base64');
const c = await launch({ width: 800, height: 720, mobile: false });
await c.goto('about:blank');
await c.eval(`document.body.style.margin = '0'; document.body.innerHTML = '<div style="display:flex;gap:20px"><img src="${data(mockPng)}" width="390" height="720"><img src="${data(appPng)}" width="390" height="720"></div>'; Promise.all([...document.images].map((i) => i.decode())).then(() => true)`);
await c.screenshot(out);
await c.close();
console.log('shot: ' + out + ' (mock-up left, app right)');
