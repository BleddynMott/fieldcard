// G-24 ruling 278, review 1 finding 1: the curtains' cloth with motion on. Every other play check
// forces reduced motion, which opens the curtains at once, so the animation that ends in the game
// starting would otherwise never run. On every game's card (Stop with and without a look to offer;
// Hide and Seek's Hide card and its Seek card, which fades in; review 1 of B2): Ready, then the cloth is seen moving (its folds change shape while the card's screen stays);
// it ends because all of it has left the stage, not because its time ran out (review 2, B); the
// game starts once (one open counted, one change into the game; review 2 C, review 3), within a
// window worked out from the curtain tokens (review 3), timed from the page, not this script's tap.
import { expect, launch } from './cdp.mjs';

// sel: where the game keeps its state. open: the states it starts in; none when the half is played
// in the state the card covers (Hide and Seek), so only the curtain leaving is timed
const games = [
  { at: 'stop', card: 43, open: ['offer'] },
  { at: 'stop', card: 1, open: ['ready', 'running'] },
  { at: 'count', card: 43, sel: '[data-count]', open: ['watch'] },
  { at: 'repeat', card: 43, sel: '[data-repeat]', open: ['watch'] },
  { at: 'jump', card: 43, open: ['count', 'running'] },
  { at: 'hideseek', card: 43, sel: 'g[data-state]', open: [] },
  { at: 'hideseek', card: 44, sel: 'g[data-state]', open: [], seek: true },
  { at: 'pair', card: 43, sel: 'output[data-key]', open: ['play'] },
  { at: 'ink', card: 43, sel: 'output[data-ink-state]', key: 'inkState', open: ['play'] },
];
const b = await launch({ motion: true });
const seen = [];
try {
  expect(await b.eval('!matchMedia("(prefers-reduced-motion: reduce)").matches'), 'motion on in this browser');
  for (const g of games) {
    await b.goto(`${process.env.BASE}/?card=${g.card}&at=${g.at}`);
    await b.waitFor('!!document.querySelector("[data-curtain=closed]")', 5000, `${g.at} ${g.card}: the closed curtains`);
    if (g.seek) {
      // through Hide to Seek's card, which fades in over the stage (CurtainCard arrive)
      await b.press('ready');
      await b.waitFor('!document.querySelector("[data-curtain]")', 4000, 'Hide\'s curtains gone');
      await b.press('spot-0');
      await b.press('hide-here');
      await b.waitFor('!!document.querySelector("[data-curtain=closed]")', 4000, 'Seek\'s card');
      const fades = await b.eval('getComputedStyle(document.querySelector("[data-curtain]")).animationName');
      expect(fades === 'arrive' || /arrive/.test(fades), `Seek's card to fade in, got ${fades}`);
    }
    const fold = () => b.eval('document.querySelector("[data-drape=left] path")?.getAttribute("d") ?? null');
    const closed = await fold();
    expect(closed !== null, `${g.at}: the cloth drawn while closed`);
    // the game's state as it changes (INK keeps its own on an output; a lamp has a data-state too)
    await b.eval(`(() => {
      window.__states = [];
      const read = () => document.querySelector(${JSON.stringify(g.sel ?? '[data-state]')})?.dataset[${JSON.stringify(g.key ?? 'state')}];
      let last = read();
      let t0 = null; // the frame the curtain is first seen opening
      window.__gone = null; // the frame it has left the page
      const start = performance.now();
      window.__states.push([0, last]);
      const watch = () => {
        const now = performance.now();
        if (t0 === null && document.querySelector('[data-curtain=opening]')) t0 = now;
        if (t0 !== null && window.__gone === null && !document.querySelector('[data-curtain]')) window.__gone = now - t0;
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
    expect(g.open.length === 0 || opened.length >= 1, `${g.at} ${g.card}: the game to start (${g.open.join(' or ')}), saw ${JSON.stringify(states)}`);
    const first = g.open.length ? opened[0][0] : await b.eval('window.__gone');
    // the window from the tokens: after the card's fade and the cloth's travel, by the cap (fade + travel + trail)
    const tk = await b.eval(`['--dur-card-out', '--dur-curtain', '--dur-curtain-trail'].map((n) => { const v = getComputedStyle(document.documentElement).getPropertyValue(n).trim(); return v.endsWith('ms') ? parseFloat(v) : parseFloat(v) * 1000; })`);
    const [fade, travel, trail] = tk;
    expect(first > fade + travel && first < fade + travel + trail + 250, `${g.at} ${g.card}: the game to start after the cloth's travel and by its cap (${fade + travel} to ${fade + travel + trail} ms), at ${Math.round(first)} ms`);
    // it started once: one open counted on this page, one change into the game and none back
    const opens = Number(await b.eval('document.documentElement.dataset.curtainsOpened'));
    expect(opens === (g.seek ? 2 : 1), `${g.at} ${g.card}: ${g.seek ? 'two opens (Hide, then Seek)' : 'one open'}, counted ${opens}`);
    if (g.open.length) expect(states.findIndex(([, s]) => g.open.includes(s)) === 1 && !states.slice(1).some(([, s]) => s === states[0][1]), `${g.at} ${g.card}: one change into the game and none back, saw ${JSON.stringify(states)}`);
    else expect(states.length === 1, `${g.at} ${g.card}: the half played in the state the card covered, saw ${JSON.stringify(states)}`);
    if (b.errors.length) throw new Error(`${g.at}: page errors: ${b.errors.join(' | ')}`);
    seen.push(`${g.at}${g.seek ? ' (seek)' : ''} ${g.card} ${Math.round(first)} ms`);
  }
  console.log(`curtain: with motion on, the cloth moves and the game starts once: ${seen.join(', ')}`);
} finally {
  await b.close();
}
