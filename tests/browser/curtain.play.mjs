// G-24 ruling 278, review 1 finding 1: the curtains' cloth with motion on. Every other play check
// forces reduced motion, which opens the curtains at once, so the animation that ends in the game
// starting would otherwise never run. On Stop (with and without a look to offer), Long jump and
// INK: Ready, then the cloth is seen moving (its folds change shape while the card's screen stays);
// it ends because all of it has left the stage, not because its time ran out (review 2, B); the
// game starts once (one open counted, one change into the game; review 2 C, review 3), within a
// window worked out from the curtain tokens (review 3), timed from the page, not this script's tap.
import { expect, launch } from './cdp.mjs';

const games = [
  { at: 'stop', card: 43, open: ['offer'] },
  { at: 'stop', card: 1, open: ['ready', 'running'] },
  { at: 'jump', card: 43, open: ['count', 'running'] },
  { at: 'ink', card: 43, open: ['play'] },
];
const b = await launch({ motion: true });
const seen = [];
try {
  expect(await b.eval('!matchMedia("(prefers-reduced-motion: reduce)").matches'), 'motion on in this browser');
  for (const g of games) {
    await b.goto(`${process.env.BASE}/?card=${g.card}&at=${g.at}`);
    await b.waitFor('!!document.querySelector("[data-curtain=closed]")', 5000, `${g.at} ${g.card}: the closed curtains`);
    const fold = () => b.eval('document.querySelector("[data-drape=left] path")?.getAttribute("d") ?? null');
    const closed = await fold();
    expect(closed !== null, `${g.at}: the cloth drawn while closed`);
    // the game's state as it changes (INK keeps its own on an output; a lamp has a data-state too)
    await b.eval(`(() => {
      window.__states = [];
      const read = () => document.querySelector('output[data-ink-state]')?.dataset.inkState ?? document.querySelector('[data-state]')?.dataset.state;
      let last = read();
      let t0 = null; // the frame the curtain is first seen opening
      const start = performance.now();
      window.__states.push([0, last]);
      const watch = () => {
        const now = performance.now();
        if (t0 === null && document.querySelector('[data-curtain=opening]')) t0 = now;
        const s = read();
        if (s !== last) { last = s; window.__states.push([t0 === null ? -1 : now - t0, s]); }
        if (now - start < 6000) requestAnimationFrame(watch);
      };
      requestAnimationFrame(watch);
      return true;
    })()`);
    await b.press('ready');
    await b.sleep(700);
    const mid = await fold();
    expect((await b.eval('document.querySelector("[data-curtain]")?.dataset.curtain')) === 'opening' && mid !== null && mid !== closed, `${g.at}: the cloth moving 0.7 s after Ready`);
    await b.waitFor('!document.querySelector("[data-curtain]")', 4000, `${g.at}: the curtains gone`);
    const ended = await b.eval('document.documentElement.dataset.curtainEnded');
    expect(ended === 'gone', `${g.at} ${g.card}: the cloth to leave the stage on its own, not be cut off at its time, got ${ended}`);
    await b.sleep(300);
    const states = await b.eval('window.__states');
    const opened = states.filter(([, s]) => g.open.includes(s));
    expect(opened.length >= 1, `${g.at} ${g.card}: the game to start (${g.open.join(' or ')}), saw ${JSON.stringify(states)}`);
    const first = opened[0][0];
    // the window from the tokens: after the card's fade and the cloth's travel, by the cap (fade + travel + trail)
    const tk = await b.eval(`['--dur-card-out', '--dur-curtain', '--dur-curtain-trail'].map((n) => { const v = getComputedStyle(document.documentElement).getPropertyValue(n).trim(); return v.endsWith('ms') ? parseFloat(v) : parseFloat(v) * 1000; })`);
    const [fade, travel, trail] = tk;
    expect(first > fade + travel && first < fade + travel + trail + 250, `${g.at} ${g.card}: the game to start after the cloth's travel and by its cap (${fade + travel} to ${fade + travel + trail} ms), at ${Math.round(first)} ms`);
    // it started once: one open counted on this page, one change into the game and none back
    const opens = Number(await b.eval('document.documentElement.dataset.curtainsOpened'));
    expect(opens === 1, `${g.at} ${g.card}: one open, counted ${opens}`);
    expect(states.findIndex(([, s]) => g.open.includes(s)) === 1 && !states.slice(1).some(([, s]) => s === states[0][1]), `${g.at} ${g.card}: one change into the game and none back, saw ${JSON.stringify(states)}`);
    if (b.errors.length) throw new Error(`${g.at}: page errors: ${b.errors.join(' | ')}`);
    seen.push(`${g.at} ${g.card} ${Math.round(first)} ms`);
  }
  console.log(`curtain: with motion on, the cloth moves and the game starts once: ${seen.join(', ')}`);
} finally {
  await b.close();
}
