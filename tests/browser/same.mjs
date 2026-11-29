// G-17: what every play test checks the same way, so "one way of doing things" is tested once
// per screen and not reworded nine times (rulings 122 to 127 in tasks/G-17-settle.md): where
// Ready is, where Next and the score are, what the lever asks, what the reveal says after the
// lever, and the colour of a keyboard's focus mark. Also the rules server every play test uses
// to load the TypeScript rules in Node: its cache is a temporary folder outside the tree and it
// watches nothing, so no test writes node_modules/.vite.
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer } from 'vite';
import { expect } from './cdp.mjs';

/** Vite in Node, for vite.ssrLoadModule('/src/lib/rules/...'). close() also removes its cache. */
export async function rulesServer(name) {
  const cacheDir = mkdtempSync(join(tmpdir(), `fieldcard-${name}-`));
  const vite = await createServer({ server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', logLevel: 'silent', cacheDir, optimizeDeps: { noDiscovery: true, include: [] } });
  return {
    ssrLoadModule: (f) => vite.ssrLoadModule(f),
    async close() {
      await vite.close();
      rmSync(cacheDir, { recursive: true, force: true });
    },
  };
}

const face = (b, id) => b.eval(`(() => { const g = document.querySelector('[data-btn=${JSON.stringify(id)}]'); const r = g?.querySelector('.btn-face rect'); return r ? [g.getAttribute('aria-label'), Number(r.getAttribute('x')), Number(r.getAttribute('y')), Number(r.getAttribute('width'))] : null; })()`);
const same = (a, e) => JSON.stringify(a) === JSON.stringify(e);
const noLarge = async (b, who) => expect((await b.eval('document.querySelectorAll("svg.stage .title-l").length')) === 0, `${who}: no title at the large size (ruling 126)`);
/** The paint a token gives, as the browser computes it. */
const paintOf = (b, token) => b.eval(`(() => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'text'); e.style.fill = 'var(--${token})'; document.querySelector('svg.stage').append(e); const f = getComputedStyle(e).fill; e.remove(); return f; })()`);

/** Ruling 122: the shared Button at y 630, labelled Ready, with one line of instruction as the
 *  title's sub line. */
export async function readyInPlace(b, who, line) {
  const got = await face(b, 'ready');
  expect(same(got, ['Ready', 45, 630, 300]), `${who}: the Ready button to be the shared one at (45, 630), 300 wide, got ${JSON.stringify(got)}`);
  const subs = await b.eval(`[...document.querySelectorAll('svg.stage text.t-body.sub')].map((t) => t.textContent)`);
  expect(subs.length === 1 && subs[0] === line, `${who}: one line of instruction over Ready, "${line}", got ${JSON.stringify(subs)}`);
  await noLarge(b, who);
}

/** Ruling 123 and 128: Next is the shared NextButton at (206, 604); what the step paid is the
 *  shared Score at (28, 652), captioned, and it says SIMULATED CROWD. Returns the score as shown. */
export async function revealInPlace(b, who) {
  const next = await face(b, 'next');
  expect(same(next, ['Next', 206, 604, 160]), `${who}: Next to be the shared one at (206, 604), 160 wide, got ${JSON.stringify(next)}`);
  const s = await b.eval(`(() => { const t = document.querySelector('[data-score]'); if (!t) return null; return { number: t.dataset.score, x: Number(t.getAttribute('x')), y: Number(t.getAttribute('y')), cls: t.getAttribute('class'), fill: getComputedStyle(t).fill, caption: t.nextElementSibling?.nextElementSibling?.textContent ?? '' }; })()`);
  expect(s && s.x === 28 && s.y === 652 && s.cls.includes('dots-score'), `${who}: what the step paid to be the shared Score at (28, 652), got ${JSON.stringify(s)}`);
  expect(s.caption.endsWith(' · SIMULATED CROWD'), `${who}: the score's caption to end SIMULATED CROWD, got "${s.caption}"`);
  expect(!/^\+/.test(s.number) && !/^-/.test(s.number), `${who}: no plus sign and a true minus on the big number, got "${s.number}"`);
  await noLarge(b, who);
  return s;
}

/** G-18 spec 4: one lever a day. A step that does not offer it shows no lever and no lever's
 *  words, on whatever state it is called on. */
export async function noLever(b, who) {
  const got = await b.eval(`({ levers: document.querySelectorAll('[data-btn=bank], [data-btn=double]').length, text: document.querySelector('svg.stage').textContent })`);
  expect(got.levers === 0 && !got.text.includes('Sure of 50?') && !got.text.includes('All in order?') && !/BANKED|DOUBLED|UNDER 50|NOT ALL IN ORDER|DOUBLE LOST/.test(got.text), `${who}: no lever and none of its words (one lever a day, on Pair)`);
}

/** Ruling 125: the lever asks at the same size and place on every step that has one; the words
 *  are the rules' leverAsk(step), worked out by the caller in Node (G-18 ruling 164). */
export async function leverAsks(b, who, ask = { title: 'Sure of 50?', sub: 'Right is a score of 50 or more.' }) {
  const t = await b.eval(`({ titles: [...document.querySelectorAll('svg.stage text.t-title')].filter((t) => /title-/.test(t.getAttribute('class'))).map((t) => [t.textContent, /title-(\\w)/.exec(t.getAttribute('class'))[1], Number(t.getAttribute('x')), Number(t.getAttribute('y'))]), subs: [...document.querySelectorAll('svg.stage text.t-body.sub')].map((t) => t.textContent) })`);
  expect(same(t.titles, [[ask.title, 'm', 24, 88]]), `${who}: the lever's title to be "${ask.title}" at m, at (24, 88), got ${JSON.stringify(t.titles)}`);
  expect(same(t.subs, [ask.sub]), `${who}: the lever's sub line, got ${JSON.stringify(t.subs)}`);
  const words = await b.eval(`['bank', 'double'].map((c) => { const x = document.querySelector('[data-btn=' + c + '] text'); return [x.textContent, Number(x.getAttribute('x')), Number(x.getAttribute('y'))]; })`);
  expect(same(words, [['Bank', 103, 608], ['Double', 287, 608]]), `${who}: the shared lever at its own place, got ${JSON.stringify(words)}`);
}

/**
 * Ruling 124: after the lever the big number is what the step paid in its own bucket, in the
 * loss paint only for a lost double; the caption is leverCaption(base, right, choice), worked out
 * by the caller in Node from the rules, and nothing else; keep or switch's Hunch, where it is
 * not 0, is one line under it. hunch: a number where the step has keep or switch, else omitted.
 */
export async function paidSays(b, who, { paid, caption, choice, right, hunch }) {
  const s = await revealInPlace(b, who);
  const want = String(paid).replace('-', '−');
  expect(s.number === want, `${who}: the big number to be what the step paid, ${want}, got ${s.number}`);
  expect(s.caption === `${caption} · SIMULATED CROWD`, `${who}: the caption to be leverCaption's "${caption}" and SIMULATED CROWD, got "${s.caption}"`);
  const lost = choice === 'double' && !right;
  expect(s.fill === (await paintOf(b, lost ? 'lose' : 'you')), `${who}: the big number to be in ${lost ? 'the loss paint' : 'your yellow'}`);
  const line = await b.eval(`(() => { const h = document.querySelector('[data-hunch-line]'); return h ? h.textContent.replace(/\\s+/g, ' ').trim() : ''; })()`);
  const said = hunch ? `KEEP OR SWITCH · HUNCH ${hunch > 0 ? '+' : '−'}${Math.abs(hunch)}` : '';
  expect(line === said, `${who}: the Hunch line to be "${said}", got "${line}"`);
  expect((await b.text()).includes('HUNCH') === !!hunch, `${who}: Hunch to be said when it is not 0, and only then`);
  return s;
}

/** Ruling 129: the reveal follows the lever after --dur-step. Call watchTimers on the lever,
 *  before it is thrown; revealAfterStep once the reveal is up. The page's own timer waits are
 *  read, so nothing here depends on how fast this machine is. */
export async function watchTimers(b) {
  await b.eval(`(() => { window.fcWaits = []; if (!window.fcSetTimeout) { window.fcSetTimeout = window.setTimeout; window.setTimeout = (fn, ms, ...rest) => { window.fcWaits.push(ms); return window.fcSetTimeout(fn, ms, ...rest); }; } return true; })()`);
}
export async function revealAfterStep(b, who) {
  const t = await b.eval(`(() => { const ms = (n) => { const v = getComputedStyle(document.documentElement).getPropertyValue(n).trim(); return v.endsWith('ms') ? parseFloat(v) : parseFloat(v) * 1000; }; return { waits: window.fcWaits ?? [], step: ms('--dur-step'), reveal: ms('--dur-reveal') }; })()`);
  expect(t.step > 0 && t.step !== t.reveal, `${who}: --dur-step to be a duration of its own, got ${t.step}`);
  expect(t.waits.includes(t.step) && !t.waits.includes(t.reveal), `${who}: the reveal to follow the lever after --dur-step (${t.step} ms), the screen waited ${JSON.stringify(t.waits)}`);
}

/** Ruling 127: a keyboard's focus mark on a control of the screen's own is white. control and
 *  mark are selectors; the mark is looked for inside the control, then in the page. prop is
 *  'stroke' or 'fill'. */
export async function focusIsWhite(b, who, control, mark, prop = 'stroke') {
  await b.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Shift', code: 'ShiftLeft' });
  await b.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Shift', code: 'ShiftLeft' });
  await b.send('Emulation.setFocusEmulationEnabled', { enabled: true });
  const got = await b.eval(`(() => { const c = document.querySelector(${JSON.stringify(control)}); if (!c) return { none: 'control' }; c.focus(); return new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(() => { const m = ${mark === '+' ? 'c.nextElementSibling' : `(c.matches(${JSON.stringify(mark)}) ? c : (c.querySelector(${JSON.stringify(mark)}) ?? document.querySelector(${JSON.stringify(mark)})))`}; if (!m) { c.blur(); return res({ none: 'mark' }); } const cs = getComputedStyle(m); const out = { visible: c.matches(':focus-visible'), paint: cs[${JSON.stringify(prop)}], opacity: cs.opacity }; c.blur(); res(out); }))); })()`);
  expect(!got.none, `${who}: a focus ${got.none} at ${got.none === 'mark' ? mark : control}`);
  expect(got.visible, `${who}: ${control} to take a keyboard's focus`);
  expect(got.paint === (await paintOf(b, 'white')) && got.opacity !== '0', `${who}: the focus mark to be white (ruling 127), got ${got.paint}`);
}

/** A double tap at a stage point (G-18): the second tap lands where Next is drawn once the reveal
 *  follows at once, and must not press it. who: the screen, for the message. */
export async function doubleTapStays(b, x, y, screen, who) {
  await b.tapStage(x, y);
  await b.sleep(80);
  await b.tapStage(x, y);
  await b.sleep(300);
  const on = await b.eval('document.querySelector("[data-screen]")?.dataset.screen');
  expect(on === screen, `${who}: a double tap to leave the reveal up, not press Next (still on ${screen}), got ${on}`);
}

/** G-18 H2: a reveal's result in one form: the points with POINTS, the small dial with its needle
 *  at your place in the crowd at this game, and the line "BETTER THAN N IN 100 · SIMULATED
 *  CROWD"; Next in its place. better is worked out by the caller in Node (stepBetter). */
export async function resultSays(b, who, { points, better }) {
  const next = await face(b, 'next');
  expect(same(next, ['Next', 206, 604, 160]), `${who}: Next to be the shared one at (206, 604), 160 wide, got ${JSON.stringify(next)}`);
  const r = await b.eval(`(() => { const g = document.querySelector('[data-result-points]'); if (!g) return null; const m = g.querySelector('[data-meter]'); return { points: Number(g.dataset.resultPoints), better: Number(g.dataset.resultBetter), shown: g.querySelector('[data-score]').textContent, word: [...g.querySelectorAll('text')].some((t) => t.textContent === 'POINTS'), meter: Number(m.dataset.meter), lit: m.querySelectorAll('.bulb.lit').length, needle: !!m.querySelector('[data-needle]'), line: g.querySelector('[data-result-line]').textContent }; })()`);
  expect(r, `${who}: the result in H2's form`);
  expect(r.points === points && r.shown === String(points).replace('-', '−') && r.word, `${who}: the points to be ${points}, with POINTS, got ${JSON.stringify(r)}`);
  expect(r.better === better && r.meter === better && r.needle, `${who}: the dial's needle at ${better}, got ${JSON.stringify(r)}`);
  expect(r.lit === Math.floor(better / 10) + 1, `${who}: the dial's bulbs lit up to ${better} (${Math.floor(better / 10) + 1}), got ${r.lit}`);
  // where the needle points, read from its drawing: LAST is left, BEST is right, half way is up
  const tip = await b.eval(`(() => { const d = document.querySelector('[data-result-points] [data-needle]').getAttribute('d'); const n = d.match(/-?[\\d.]+/g).map(Number); const ends = [...document.querySelectorAll('[data-result-points] [data-meter] text')].map((t) => [t.textContent, Number(t.getAttribute('x'))]); return { cx: n[0], cy: n[1], x: n[2], y: n[3], ends }; })()`);
  const angle = (Math.atan2(tip.cy - tip.y, tip.x - tip.cx) * 180) / Math.PI; // 180 at LAST, 0 at BEST
  expect(Math.abs(angle - 180 * (1 - better / 100)) < 2, `${who}: the needle to point at ${better} of LAST to BEST, got ${angle.toFixed(1)} degrees`);
  expect(tip.ends[0][0] === 'LAST' && tip.ends[1][0] === 'BEST' && tip.ends[0][1] < tip.ends[1][1], `${who}: LAST on the left and BEST on the right, got ${JSON.stringify(tip.ends)}`);
  expect(r.line === `BETTER THAN ${better} IN 100 · SIMULATED CROWD`, `${who}: the line, got "${r.line}"`);
  await noLarge(b, who);
}

/** G-18 S1: the small footlights, one a game (eight since G-20), as data-foot-rail says them: 'at' for this game, the played
 *  ones by state, 'to' for those to come. */
export const railOf = (b) => b.eval(`document.querySelector('[data-foot-rail]')?.dataset.footRail ?? null`);

/** G-18 FL1 and FL3: a game opens on its sign (its footlight's name, ACT II · 2 OF 3) and the
 *  footlights, with this game marked and none after it played. n is 1 to 8: the card's eight in
 *  acts of 3, 3 and 2 since G-20 (ruling 184). */
export async function openingSays(b, who, name, n) {
  const sign = await b.eval(`(() => { const s = document.querySelector('[data-sign]'); return s ? s.dataset.sign + '|' + s.dataset.signSub : null; })()`);
  const act = n <= 3 ? 0 : n <= 6 ? 1 : 2;
  const want = `${name}|ACT ${['I', 'II', 'III'][act]} · ${n - [0, 3, 6][act]} OF ${[3, 3, 2][act]}`;
  expect(sign === want, `${who}: the sign to say ${want}, got ${sign}`);
  const rail = ((await railOf(b)) ?? '').split(' ');
  expect(rail.length === 8 && rail[n - 1] === 'at' && rail.slice(n).every((s) => s === 'to'), `${who}: eight footlights with game ${n} marked and none after it played, got ${rail.join(' ')}`);
  // the games before it are played (?at= fills them): the screen is given the day's results
  expect(rail.slice(0, n - 1).every((s) => s !== 'to'), `${who}: the games before it shown as played, got ${rail.join(' ')}`);
  expect((await b.eval('document.querySelectorAll("svg.stage .t-title:not(.call)").length')) === 0, `${who}: no title at the top on the opening`);
}

/** G-19 part D: the touch in `act` is heard. Clears the page's sound log, runs act, and expects
 *  every name in `names` among the sounds played (lib/click.ts keeps the last 24 on <html>). */
export async function heard(b, who, names, act, notNames = []) {
  await b.waitFor('document.documentElement.dataset.soundLoaded === "true"', 8000, `${who}: the recordings to be in`);
  await b.eval('(document.documentElement.dataset.soundLog = "", document.documentElement.dataset.soundStartedLog = "", true)');
  await act();
  const log = (await b.eval('document.documentElement.dataset.soundLog ?? ""')).split(' ');
  const started = (await b.eval('document.documentElement.dataset.soundStartedLog ?? ""')).split(' ');
  for (const n of names) {
    expect(log.includes(n), `${who}: the touch to sound ${n}, heard "${log.join(' ')}"`);
    // G-21 review T1: each named sound's recording started, not only its name logged
    expect(started.includes(n), `${who}: ${n}'s recording to start, started "${started.join(' ')}"`);
  }
  for (const n of notNames) expect(!log.includes(n), `${who}: the touch not to sound ${n}, heard "${log.join(' ')}"`);
}
