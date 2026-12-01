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

/** Ruling 123 and 128, G-23 D4 (ruling 246): Next is the shared NextButton at (206, 604); what
 *  the step paid is the shared Score at (28, 652) with its caption beside it (or under it when it
 *  would reach Next); a reveal no longer says SIMULATED CROWD. Returns the score as shown. */
export async function revealInPlace(b, who) {
  const next = await face(b, 'next');
  expect(same(next, ['Next', 206, 604, 160]), `${who}: Next to be the shared one at (206, 604), 160 wide, got ${JSON.stringify(next)}`);
  const s = await b.eval(`(() => { const t = document.querySelector('[data-score]'); if (!t) return null; return { number: t.dataset.score, x: Number(t.getAttribute('x')), y: Number(t.getAttribute('y')), cls: t.getAttribute('class'), fill: getComputedStyle(t).fill, caption: document.querySelector('[data-caption]')?.textContent ?? '' }; })()`);
  // G-24 N1: with a line under it (after the lever) the number sits 10 higher, so both clear the foot
  const y = (await b.eval('!!document.querySelector("[data-sub]")')) ? 642 : 652;
  expect(s && s.x === 28 && s.y === y && s.cls.includes('dots-score'), `${who}: the score to be the shared Score at (28, ${y}), got ${JSON.stringify(s)}`);
  expect(s.caption !== '' && !s.caption.includes('SIMULATED CROWD'), `${who}: the score captioned, without SIMULATED CROWD (G-23), got "${s.caption}"`);
  expect(!(await b.text()).includes('SIMULATED CROWD'), `${who}: no SIMULATED CROWD on a reveal (G-23 ruling 246)`);
  expect(!/^\+/.test(s.number) && !/^-/.test(s.number), `${who}: no plus sign and a true minus on the big number, got "${s.number}"`);
  await noLarge(b, who);
  return s;
}

/** G-18 spec 4: one lever a day. A step that does not offer it shows no lever and no lever's
 *  words, on whatever state it is called on. */
export async function noLever(b, who) {
  const got = await b.eval(`({ levers: document.querySelectorAll('[data-btn=bank], [data-btn=double]').length, text: document.querySelector('svg.stage').textContent })`);
  expect(got.levers === 0 && !got.text.includes('Sure of 50?') && !got.text.includes('Found it, and quick?') && !got.text.includes('All in order?') && !/BANKED|DOUBLED|MISSED|UNDER 50|NOT ALL IN ORDER|DOUBLE LOST/.test(got.text), `${who}: no lever and none of its words (one lever a day, on Pair)`);
}

/** Ruling 125: the lever asks at the same size and place on every step that has one; the words
 *  are the rules' leverAsk(step), worked out by the caller in Node (G-18 ruling 164). */
export async function leverAsks(b, who, ask = { title: 'Sure of 50?', sub: 'Right is a score of 50 or more.' }) {
  const t = await b.eval(`({ titles: [...document.querySelectorAll('svg.stage text.t-title')].filter((t) => /title-/.test(t.getAttribute('class'))).map((t) => [t.textContent, /title-(\\w)/.exec(t.getAttribute('class'))[1], Number(t.getAttribute('x')), Number(t.getAttribute('y'))]), subs: [...document.querySelectorAll('svg.stage text.t-body.sub')].map((t) => t.textContent) })`);
  expect(same(t.titles, [[ask.title, 'm', 24, 88]]), `${who}: the lever's title to be "${ask.title}" at m, at (24, 88), got ${JSON.stringify(t.titles)}`);
  expect(same(t.subs, ask.sub ? [ask.sub] : []), `${who}: the lever's sub line, got ${JSON.stringify(t.subs)}`);
  const words = await b.eval(`['bank', 'double'].map((c) => { const x = document.querySelector('[data-btn=' + c + '] text'); return [x.textContent, Number(x.getAttribute('x')), Number(x.getAttribute('y'))]; })`);
  expect(same(words, [['Bank', 103, 608], ['Double', 287, 608]]), `${who}: the shared lever at its own place, got ${JSON.stringify(words)}`);
}

/**
 * Ruling 124, G-24 N1 and L1 (rulings 253, 264): the big number is your place, "BETTER THAN" over
 * it and IN 100 beside it, always in your yellow. After the lever (choice not null) the number is
 * the base and the lever's word goes under it, leverCaption(base, right, choice) as `caption`,
 * worked out by the caller in Node, with what it paid unless it banked right ("DOUBLED: 200"),
 * in the loss paint for a lost double. With no lever the number is what the step paid.
 */
export async function paidSays(b, who, { paid, base = paid, caption, choice, right }) {
  const s = await revealInPlace(b, who);
  const want = String(choice ? base : paid).replace('-', '−');
  expect(s.number === want, `${who}: the big number to be ${want}, got ${s.number}`);
  expect(s.caption === 'IN 100', `${who}: the caption to be IN 100, got "${s.caption}"`);
  expect((await b.eval('document.querySelector("[data-lead]")?.textContent ?? ""')) === 'BETTER THAN', `${who}: BETTER THAN over the number (G-24 N1)`);
  const sub = !choice ? '' : choice === 'bank' && right ? caption : `${caption}: ${String(paid).replace('-', '−')}`;
  // and it ends clear of Next (review 1: DOUBLE LOST: −100 POINTS ran under it)
  if (sub) expect((await b.eval('(() => { const t = document.querySelector("[data-sub]"); const r = t.getBBox(); return r.x + r.width; })()')) < 206, `${who}: the line under the number to end before Next`);
  // and the longest it can be, whatever this run's stake was (review 2): DOUBLE LOST: −100
  if (sub) expect((await b.eval('(() => { const t = document.querySelector("[data-sub]"); const c = t.cloneNode(); c.textContent = "DOUBLE LOST: −100"; t.after(c); const r = c.getBBox(); c.remove(); return r.x + r.width; })()')) < 206, `${who}: the longest line under the number to end before Next`);
  const got = await b.eval('(() => { const t = document.querySelector("[data-sub]"); return t ? [t.textContent, getComputedStyle(t).fill] : ["", ""]; })()');
  expect(got[0] === sub, `${who}: the line under the number to be "${sub}", got "${got[0]}"`);
  if (sub) expect(got[1] === (await paintOf(b, choice === 'double' && !right ? 'lose' : 'cream')), `${who}: the line under the number in ${choice === 'double' && !right ? 'the loss paint' : 'cream'}`);
  expect(s.fill === (await paintOf(b, 'you')), `${who}: the big number in your yellow`);
  expect(!(await b.text()).includes('HUNCH'), `${who}: no Hunch line (G-23 ruling 245)`);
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

/** G-24 N1 (his pick, ruling 253): a reveal's result in one form: "BETTER THAN" over the number,
 *  IN 100 beside it, no dial; Next in its place. points is worked out by the caller in Node from
 *  the rules. sub: the line under the number after the lever ('' for none). */
export async function resultSays(b, who, { points, sub = '' }) {
  const s = await revealInPlace(b, who);
  expect(s.number === String(points).replace('-', '−'), `${who}: the number to be ${points}, got ${s.number}`);
  expect(s.caption === 'IN 100', `${who}: the caption to be IN 100, got "${s.caption}"`);
  expect((await b.eval('document.querySelector("[data-lead]")?.textContent ?? ""')) === 'BETTER THAN', `${who}: BETTER THAN over the number (G-24 N1)`);
  expect((await b.eval('document.querySelector("[data-sub]")?.textContent ?? ""')) === sub, `${who}: the line under the number to be "${sub}"`);
  expect((await b.eval('document.querySelectorAll("[data-meter], [data-result-points]").length')) === 0, `${who}: no dial (G-23 D4)`);
}

/** G-18 S1: the small footlights, one a game (seven since G-24), as data-foot-rail says them: 'at' for this game, the played
 *  ones by state, 'to' for those to come. */
export const railOf = (b) => b.eval(`document.querySelector('[data-foot-rail]')?.dataset.footRail ?? null`);

/** G-18 FL1, G-24 A1: a game opens on its sign (its one name, GAME n OF 7) and the footlights,
 *  with this game marked and none after it played. n is 1 to 7: the card's seven since G-24
 *  (ruling 260). */
export async function openingSays(b, who, name, n) {
  const sign = await b.eval(`(() => { const s = document.querySelector('[data-sign]'); return s ? s.dataset.sign + '|' + s.dataset.signSub : null; })()`);
  const want = `${name}|GAME ${n} OF 7`;
  expect(sign === want, `${who}: the sign to say ${want}, got ${sign}`);
  const rail = ((await railOf(b)) ?? '').split(' ');
  expect(rail.length === 7 && rail[n - 1] === 'at' && rail.slice(n).every((s) => s === 'to'), `${who}: seven footlights with game ${n} marked and none after it played, got ${rail.join(' ')}`);
  // the games before it are played (?at= fills them): the screen is given the day's results
  expect(rail.slice(0, n - 1).every((s) => s !== 'to'), `${who}: the games before it shown as played, got ${rail.join(' ')}`);
  expect((await b.eval('document.querySelectorAll("svg.stage .t-title:not(.call)").length')) === 0, `${who}: no title at the top on the opening`);
}

/** G-24 X1, B2: a game opens on its card over the closed curtains: the sign (GAME n OF 7) and the
 *  footlights (openingSays), the card's lines, the shared Ready, its tag already behind the cloth,
 *  and no other line of instruction on the stage (ruling 272). */
export async function cardInPlace(b, who, name, n, lines) {
  await b.waitFor('!!document.querySelector("[data-curtain=closed]")', 4000, `${who}: the card over the closed curtains`);
  await openingSays(b, who, name, n);
  const got = await b.eval('[...document.querySelectorAll("[data-curtain] [data-line]")].map((t) => t.textContent)');
  expect(JSON.stringify(got) === JSON.stringify(lines), `${who}: the card's lines ${JSON.stringify(lines)}, got ${JSON.stringify(got)}`);
  // the shared Ready at (45, 630), 300 wide, as every Ready (ruling 122; review 1 of B2)
  const ready = await face(b, 'ready');
  expect(same(ready, ['Ready', 45, 630, 300]), `${who}: Ready on the card, the shared one at (45, 630), 300 wide, got ${JSON.stringify(ready)}`);
  await noLarge(b, who);
  const stray = await b.eval('[...document.querySelectorAll("svg.stage [data-line]")].filter((t) => !t.closest("[data-curtain]")).map((t) => t.textContent)');
  expect(stray.length === 0, `${who}: no line to read on the stage behind the card (ruling 272), got ${JSON.stringify(stray)}`);
  await tagBehind(b, who, name);
}

/** G-24 ruling 272 (review 1 of B2): once the curtains are open there is no line to read on the
 *  stage; calls lists the only lines allowed (Repeat's "Watch." and "Your turn.", ruling 288). */
export async function nothingToRead(b, who, calls = []) {
  const got = await b.eval(`[...document.querySelectorAll('svg.stage text.line, svg.stage [data-line], svg.stage text.sub')].filter((t) => !t.closest('[data-curtain]')).map((t) => t.textContent)`);
  expect(!(await b.eval('!!document.querySelector("[data-curtain]")')) && got.every((t) => calls.includes(t)), `${who}: nothing to read once open but ${JSON.stringify(calls)}, got ${JSON.stringify(got)}`);
}

/** G-24 (review 3 of B2): wait past a card's hold on Ready, worked out from the tokens it is made
 *  of (CurtainCard: the longer of --dur-card-out and --dur-step) plus a beat, so a change to them
 *  cannot make every scripted Ready be swallowed. */
export async function pastHold(b) {
  const ms = await b.eval(`Math.max(...['--dur-card-out', '--dur-step'].map((n) => { const v = getComputedStyle(document.documentElement).getPropertyValue(n).trim(); return v.endsWith('ms') ? parseFloat(v) : parseFloat(v) * 1000; }))`);
  await b.sleep(ms + 50);
}

/** Ready pressed with Enter on a card, past its hold. */
export async function keyReady(b) {
  await pastHold(b);
  await b.eval('(() => { const r = document.querySelector("[data-btn=ready]"); r.focus(); r.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })); return true; })()');
}

/** G-24 (review 1 of B2): Ready pressed from a keyboard opens the curtains and puts the focus on
 *  the game's first control (focus: a CSS selector), within ms. */
export async function readyByKey(b, who, focus, ms = 4000) {
  await keyReady(b);
  await b.waitFor('!document.querySelector("[data-curtain]")', 4000, `${who}: the curtains open after Ready by key`);
  // the first such control exactly, not any of them (review 2 of B2)
  await b.waitFor(`document.activeElement !== null && document.activeElement === document.querySelector(${JSON.stringify(focus)})`, ms, `${who}: a keyboard's focus on the first ${focus}`);
}

/** G-24 ruling 273: behind the closed curtains, the game's name tag is already drawn, so nothing
 *  snaps in as they open. */
export async function tagBehind(b, who, name) {
  const tags = await b.eval(`[...document.querySelectorAll('[data-tag]')].map((t) => t.dataset.tag)`);
  expect((await b.eval('!!document.querySelector("[data-curtain=closed]")')) && tags.length === 1 && tags[0] === name, `${who}: the tag ${name} behind the closed curtains, got ${JSON.stringify(tags)}`);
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
