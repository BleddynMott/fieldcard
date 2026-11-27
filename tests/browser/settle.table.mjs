// G-17 named check 3: the table of "one way of doing things", read off the running screens and
// never from the code. Plays every step in headless Chrome and prints, for each: how it starts,
// where Next is, the reveal's big number and caption (for a banked-right, banked-under-50,
// doubled-right and doubled-lost play where the step has a lever), the lever's title and sub,
// the title size on play, lever and reveal (and whether each line would fit at m), and the
// colour of the keyboard-focus mark on a focused control of the screen's own.
//   VITE_PREVIEW=1 npx vite --port 5331 --strictPort &
//   BASE=http://localhost:5331 [SHOTS=/some/dir] node tests/browser/settle.table.mjs
// Not a play test (play-checks does not run it): it asserts nothing, it reports. SHOTS, if set,
// gets a 390 by 720 picture of every state it passes.
import { join } from 'node:path';
import { launch } from './cdp.mjs';
import { rulesServer } from './same.mjs';

const BASE = process.env.BASE;
const SHOTS = process.env.SHOTS;
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;
const vite = await rulesServer('settle');
const load = (f) => vite.ssrLoadModule(f);
const b = await launch();

// ---- what is read off the page
const PAINTS = ['you', 'lose', 'white', 'cream', 'sign', 'amber', 'you-dim', 'crowd', 'sub'];
const paintName = `(rgb) => { const svg = document.querySelector('svg.stage'); for (const n of ${JSON.stringify(PAINTS)}) { const e = document.createElementNS('http://www.w3.org/2000/svg', 'text'); e.style.fill = 'var(--' + n + ')'; svg.append(e); const f = getComputedStyle(e).fill; e.remove(); if (f === rgb) return '--' + n; } return rgb; }`;
const shot = async (name) => {
  if (SHOTS) await b.screenshot(join(SHOTS, name + '.png'));
};
/** Every title line on the screen: its size, where its right edge is, and where it would be at m. */
const titles = () =>
  b.eval(`[...document.querySelectorAll('svg.stage text.t-title')].filter((t) => /title-[sml]/.test(t.getAttribute('class'))).map((t) => { const had = t.getAttribute('class'); const size = /title-([sml])/.exec(had)[1]; const r = t.getBBox(); t.setAttribute('class', had.replace(/title-[sml]/, 'title-m')); const m = t.getBBox(); t.setAttribute('class', had); return { text: t.textContent, size, right: Math.round(r.x + r.width), rightAtM: Math.round(m.x + m.width) }; })`);
const sub = () => b.eval(`[...document.querySelectorAll('svg.stage text.t-body.sub, svg.stage text.t-body.say.you')].map((t) => t.textContent.trim()).filter(Boolean)`);
const sizeOf = (ts) => {
  const sizes = [...new Set(ts.map((t) => t.size))].join('+') || 'none';
  const tight = ts.filter((t) => t.size !== 'm').map((t) => `"${t.text}" at m would end at x ${t.rightAtM}`);
  const over = ts.filter((t) => t.right > 366).map((t) => `"${t.text}" ends at x ${t.right}`);
  return sizes + (tight.length ? ` (${tight.join('; ')})` : '') + (over.length ? ` [past 366: ${over.join('; ')}]` : '');
};
/** The button with this id: its label and where its face is, in the drawing's own units. */
const button = (id) =>
  b.eval(`(() => { const g = document.querySelector('[data-btn=${JSON.stringify(id)}]'); if (!g) return null; const r = g.querySelector('.btn-face rect'); if (!r) return null; const m = r.getBoundingClientRect(); const s = document.querySelector('svg.stage').getScreenCTM().inverse(); const p = new DOMPoint(m.x, m.y).matrixTransform(s); return { label: g.getAttribute('aria-label'), x: Math.round(p.x), y: Math.round(p.y), w: Math.round(m.width * s.a) }; })()`);
/** The reveal's score: number, place, paint, caption, and any line under the caption. */
const score = () =>
  b.eval(`(() => { const t = document.querySelector('[data-score]'); if (!t) return null; const name = ${paintName}; const cap = t.nextElementSibling?.nextElementSibling; const h = document.querySelector('[data-hunch-line]'); return { number: t.dataset.score, x: Number(t.getAttribute('x')), y: Number(t.getAttribute('y')), paint: name(getComputedStyle(t).fill), size: /dots-(\\w+)/.exec(t.getAttribute('class'))[1], caption: cap ? cap.textContent : '', hunch: h ? h.textContent.replace(/\\s+/g, ' ').trim() : '' }; })()`);
/** Focus a control as a keyboard does and read the paint of its focus mark. */
async function focusMark(control, mark, prop) {
  await b.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Shift', code: 'ShiftLeft' });
  await b.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Shift', code: 'ShiftLeft' });
  await b.send('Emulation.setFocusEmulationEnabled', { enabled: true });
  const out = await b.eval(`(() => { const c = document.querySelector(${JSON.stringify(control)}); if (!c) return 'no control'; c.focus(); return new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(() => { const name = ${paintName}; const m = ${mark.startsWith('+') ? `c.nextElementSibling` : `(c.matches(${JSON.stringify(mark)}) ? c : c.querySelector(${JSON.stringify(mark)}) ?? document.querySelector(${JSON.stringify(mark)}))`}; if (!m) return res('no mark'); const cs = getComputedStyle(m); const shown = c.matches(':focus-visible'); res((shown ? '' : 'NOT focus-visible: ') + name(cs[${JSON.stringify(prop)}]) + ' (${prop}' + (${JSON.stringify(prop)} === 'stroke' ? ', opacity ' + cs.opacity : '') + ')'); }))); })()`);
  return out;
}
const reveal = async (name) => {
  await b.sleep(700);
  await shot(name);
  const s = await score();
  return { ...s, next: await button('next'), title: sizeOf(await titles()) };
};
const said = (r) => `${r.number} [${r.paint}] "${r.caption}"${r.hunch ? ` + "${r.hunch}"` : ''}`;
const at = (r) => (r.next ? `${r.next.label} at (${r.next.x}, ${r.next.y}), ${r.next.w} wide; score at (${r.x}, ${r.y}), ${r.size}` : 'NO NEXT');
const leverSays = async (name) => {
  await b.sleep(500);
  await shot(name);
  const ts = await titles();
  return { words: `"${ts.map((t) => t.text).join(' ')}" / "${(await sub()).join(' ')}"`, size: sizeOf(ts), bank: await b.eval(`(() => { const g = document.querySelector('[data-btn=bank] text'); return g ? [Number(g.getAttribute('x')), Number(g.getAttribute('y'))].join(',') : 'none'; })()`) };
};
const startOf = async () => {
  const ready = await button('ready');
  const call = await b.eval(`document.querySelector('svg.stage text.t-title.call')?.textContent ?? ''`);
  return ready ? `${ready.label} button at (${ready.x}, ${ready.y}), ${ready.w} wide, under "${(await sub()).join(' ')}"` : call ? `"${call}" (a tap anywhere)` : '';
};

const rows = [];
const want = (n) => !ONLY || ONLY.includes(n);

try {
  const D = await load('/src/lib/rules/for-day.ts');
  const { fieldsFor } = await load('/src/lib/rules/fields.ts');
  const { values } = await load('/src/lib/rules/field.ts');

  // ---- Stop
  if (want('stop')) {
    const st = (s) => `document.querySelector('[data-state]')?.dataset.state === '${s}'`;
    await b.goto(`${BASE}/?card=43&at=stop`);
    await b.waitFor(st('offer'));
    await shot('stop-offer');
    const offer = sizeOf(await titles());
    await b.press('a');
    await b.waitFor(st('ready'));
    await shot('stop-ready');
    const starts = await startOf();
    const play = sizeOf(await titles());
    const focus = await focusMark('[data-btn=tap]', 'text.call:not([filter])', 'fill');
    await b.tapStage(195, 640);
    for (let go = 1; go <= 3; go++) {
      await b.waitFor(`${st('running')} && document.querySelector('[data-state]').dataset.go === '${go}'`);
      await b.sleep(400 + go * 150);
      await b.press('tap');
    }
    await b.waitFor(st('reveal'));
    const r = await reveal('stop-reveal');
    rows.push({ step: 'Stop', starts, next: at(r), reveals: { plain: said(r) }, lever: 'no lever', sizes: `play ${play}; the peek offer ${offer}; reveal ${r.title}`, focus });
  }

  // ---- Count
  if (want('count')) {
    const data = (key) => b.eval(`document.querySelector('[data-count]')?.dataset.${key} ?? null`);
    const state = (s, ms = 40000) => b.waitFor(`document.querySelector('[data-count]')?.dataset.state === ${JSON.stringify(s)}`, ms, 'Count at ' + s);
    const row = { step: 'Count', reveals: {} };
    const play = async (name, card, blind, meet, choice) => {
      await b.goto(`${BASE}/?card=${card}&at=count`);
      await state('ready');
      if (!row.starts) {
        await shot('count-ready');
        row.starts = await startOf();
        row.ready = sizeOf(await titles());
      }
      await b.press('ready');
      await state('answer');
      if (!row.play) {
        row.play = sizeOf(await titles());
        row.focus = await focusMark('[data-rail]', '[data-focus-ring]', 'stroke');
        await shot('count-focus');
      }
      for (let k = 0; k < blind; k++) await b.eval(`(() => { const r = document.querySelector('[data-rail]'); r.focus(); r.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })); return true; })()`);
      if (!row.shot) {
        await shot('count-answer');
        row.shot = true;
      }
      await b.press('lock');
      await b.waitFor(`['meet','dare'].includes(document.querySelector('[data-count]')?.dataset.state)`);
      if ((await data('state')) === 'meet') {
        if (!row.meet) {
          await shot('count-meet');
          row.meet = sizeOf(await titles());
        }
        await b.press(meet === 'keep' ? 'a' : 'b');
      }
      await state('dare');
      if (!row.lever) {
        const l = await leverSays('count-lever');
        row.lever = `${l.words}; Bank word at ${l.bank}`;
        row.leverSize = l.size;
      }
      await b.press(choice);
      await state('reveal');
      const r = await reveal('count-reveal-' + name);
      row.reveals[name] = said(r);
      row.next = at(r);
      row.revealSize = r.title;
    };
    await play('banked right', 43, 14, 'keep', 'bank');
    await play('banked under 50', 43, 9, 'keep', 'bank');
    await play('doubled right', 44, 13, 'switch', 'double');
    await play('doubled lost', 43, 9, 'keep', 'double');
    rows.push({ ...row, sizes: `ready ${row.ready}; play ${row.play}; keep or switch ${row.meet}; lever ${row.leverSize}; reveal ${row.revealSize}` });
  }

  // ---- Repeat
  if (want('repeat')) {
    const { generateRepeat, roundLengths } = await load('/src/lib/events/repeat.ts');
    const q = (key) => `document.querySelector('[data-repeat]')?.dataset.${key}`;
    const seq = generateRepeat(43).sequence;
    const len = roundLengths()[0];
    const row = { step: 'Repeat', reveals: {} };
    const open = async () => {
      await b.goto(`${BASE}/?card=43&at=repeat`);
      await b.waitFor(`${q('state')} === 'ready'`);
    };
    await open();
    await shot('repeat-ready');
    row.starts = await startOf();
    const ready = sizeOf(await titles());
    await b.press('ready');
    await b.waitFor(`${q('state')} === 'watch'`);
    const watch = sizeOf(await titles());
    await b.waitFor(`${q('state')} === 'turn'`, 30000);
    await shot('repeat-turn');
    const turn = sizeOf(await titles());
    row.focus = await focusMark('[data-btn=lamp-0]', 'circle', 'stroke');
    await shot('repeat-focus');
    await b.eval('document.activeElement.blur(); true');
    for (let i = 0; i < len; i++) {
      await b.press(`lamp-${seq[i]}`);
      await b.waitFor(`${q('tapped')} === '${i + 1}'`);
    }
    await b.waitFor(`${q('state')} === 'bank'`);
    await b.sleep(500);
    await shot('repeat-bank');
    const bank = sizeOf(await titles());
    const bankText = await b.text();
    await b.press('a');
    await b.waitFor(`${q('state')} === 'end'`);
    const r = await reveal('repeat-end-banked');
    row.reveals.banked = said(r);
    row.next = at(r);
    // and a miss
    await open();
    await b.press('ready');
    await b.waitFor(`${q('state')} === 'turn'`, 30000);
    await b.press(`lamp-${(seq[0] + 1) % 9}`);
    await b.waitFor(`${q('state')} === 'end'`);
    const m = await reveal('repeat-end-missed');
    row.reveals.missed = said(m);
    rows.push({ ...row, lever: `no lever (bank or go on says SIMULATED CROWD: ${bankText.includes('SIMULATED CROWD')})`, sizes: `ready ${ready}; watch ${watch}; turn ${turn}; bank or go on ${bank}; end ${r.title}` });
  }

  // ---- Long jump
  if (want('jump')) {
    const st = (s) => `document.querySelector("[data-state]")?.dataset.state === "${s}"`;
    const cards = () => b.eval('document.querySelectorAll("[data-crowd-card]").length');
    await b.goto(`${BASE}/?card=43&at=jump`);
    await b.waitFor(st('ready'));
    await shot('jump-ready');
    const starts = await startOf();
    const ready = sizeOf(await titles());
    const before = await cards();
    await b.press('go');
    await b.waitFor(st('run'));
    const running = await cards();
    const focus = await focusMark('[data-btn=go]', 'text.call:not([filter])', 'fill');
    await b.waitFor('Number(document.querySelector("[data-light]").dataset.light) < 60', 8000);
    await shot('jump-run');
    await b.waitFor('Number(document.querySelector("[data-light]").dataset.light) < 40', 8000);
    await b.tapStage(195, 400);
    await b.waitFor(st('reveal'));
    await b.waitFor('document.querySelector("[data-btn=next]")');
    const r = await reveal('jump-reveal');
    rows.push({ step: 'Long jump', starts: `${starts}; crowd cards drawn before the tap: ${before}, once the light runs: ${running}`, next: at(r), reveals: { plain: said(r) }, lever: 'no lever', sizes: `ready and run ${ready}; reveal ${r.title}`, focus });
  }

  // ---- Hide and Seek
  if (want('hideseek')) {
    const { hideScore, seekScore } = await load('/src/lib/rules/hideseek.ts');
    const { toStage } = await load('/src/components/hideseek/floor.ts');
    const row = { step: 'Hide and Seek', reveals: {} };
    const play = async (name, card, kind, choice) => {
      const F = fieldsFor(card).hideSeek;
      const seeks = values(F.seeks);
      const hides = values(F.hides);
      const byHide = F.playground.slice().sort((x, y) => hideScore(x, seeks) - hideScore(y, seeks));
      const bySeek = F.playground.slice().sort((x, y) => seekScore(x, hides) - seekScore(y, hides));
      const spot = (kind === 'best' ? byHide[byHide.length - 1] : byHide[0]).id;
      const look = kind === 'best' ? bySeek[bySeek.length - 1] : { x: 0, y: 0 };
      await b.goto(`${BASE}/?card=${card}&at=hideseek`);
      await b.waitFor('document.querySelector("[data-state=hide]")');
      if (!row.starts) {
        await shot('hideseek-hide');
        row.starts = (await startOf()) || `shown at once (started when shown): ${await b.eval('document.querySelectorAll("[data-btn^=spot-]").length')} pieces up, "${(await sub()).join(' ')}"`;
        row.hide = sizeOf(await titles());
        row.focus = await focusMark(`[data-btn=spot-${spot}]`, 'circle', 'stroke');
        await shot('hideseek-focus');
        await b.eval('document.activeElement.blur(); true');
      }
      await b.press(`spot-${spot}`);
      await b.press('hide-here');
      await b.waitFor('document.querySelector("[data-state=seek]")');
      const from = toStage({ x: 0.5, y: 0.5 });
      const to = toStage(look);
      const path = [];
      for (const t of [0, 0.25, 0.5, 0.75, 1]) path.push(await b.stagePoint(from.x + (to.x - from.x) * t, from.y + (to.y - from.y) * t));
      await b.drag(path);
      if (!row.seek) {
        await shot('hideseek-seek');
        row.seek = sizeOf(await titles());
        row.focusSeek = await focusMark('rect.spot', 'rect.spot', 'stroke');
      }
      await b.press('look-here');
      await b.waitFor('document.querySelector("[data-state=dare]")');
      if (!row.lever) {
        const l = await leverSays('hideseek-lever');
        row.lever = `${l.words}; Bank word at ${l.bank}`;
        row.leverSize = l.size;
      }
      await b.press(choice);
      await b.waitFor('document.querySelector("[data-state=reveal]")');
      const r = await reveal('hideseek-reveal-' + name.replaceAll(' ', '-'));
      const halves = await b.eval('[document.querySelector("[data-hide]").dataset.hide, document.querySelector("[data-seek]").dataset.seek].join(" and ")');
      row.reveals[name] = `${said(r)} (halves ${halves})`;
      row.next = at(r);
      row.revealSize = r.title;
    };
    await play('banked right', 43, 'best', 'bank');
    await play('banked under 50', 46, 'worst', 'bank');
    await play('doubled right', 45, 'best', 'double');
    await play('doubled lost', 44, 'worst', 'double');
    rows.push({ ...row, focus: `${row.focus}; the follow spot ${row.focusSeek}`, sizes: `hide ${row.hide}; seek ${row.seek}; lever ${row.leverSize}; reveal ${row.revealSize}` });
  }

  // ---- Pair
  if (want('pair')) {
    const P = await load('/src/lib/rules/for-pair.ts');
    const KEY = 'settle-table-key';
    const out = (name) => b.eval(`document.querySelector('output[data-key]').dataset.${name}`);
    const wrongFor = (board) => board.shapes.findIndex((_, i) => i !== board.lit && i !== board.twin);
    const cardFor = (twin, offered, used) => {
      for (let card = 20; card < 400; card++) {
        if (used.includes(card)) continue;
        const board = P.pairPickCard(card);
        const tap = twin ? board.twin : wrongFor(board);
        if ((P.pairMeet(card, KEY).crowd !== tap) === offered) return card;
      }
      return null;
    };
    await b.goto(`${BASE}/?card=20&at=pair`);
    await b.eval(`localStorage.setItem('fieldcard:player-key', ${JSON.stringify(KEY)}); true`);
    const row = { step: 'Pair', reveals: {} };
    const used = [];
    const play = async (name, twin, offered, meet, choice, waitMs) => {
      const card = cardFor(twin, offered, used);
      used.push(card);
      const board = P.pairPickCard(card);
      const tap = twin ? board.twin : wrongFor(board);
      await b.goto(`${BASE}/?card=${card}&at=pair`);
      await b.waitFor('document.querySelector("output[data-key]")?.dataset.state === "ready"');
      if (!row.starts) {
        await shot('pair-ready');
        row.starts = await startOf();
        row.ready = sizeOf(await titles());
      }
      await b.press('ready');
      await b.waitFor('document.querySelectorAll("[data-btn^=shape-]").length === 12');
      if (!row.focus) {
        row.play = sizeOf(await titles());
        row.focus = await focusMark(`[data-btn=shape-${tap}]`, '.reach', 'stroke');
        await shot('pair-focus');
        await b.eval('document.activeElement.blur(); true');
      }
      if (waitMs) await b.sleep(waitMs);
      await b.press('shape-' + tap);
      await b.press('lock');
      await b.waitFor('document.querySelector("output[data-key]").dataset.state === "four"');
      if (!row.four) {
        await b.sleep(400);
        await shot('pair-four');
        row.four = sizeOf(await titles());
      }
      await b.press(offered ? (meet === 'keep' ? 'a' : 'b') : 'on');
      await b.waitFor('document.querySelector("output[data-key]").dataset.state === "lever"');
      if (!row.lever) {
        const l = await leverSays('pair-lever');
        row.lever = `${l.words}; Bank word at ${l.bank}`;
        row.leverSize = l.size;
      }
      await b.press(choice);
      await b.waitFor('document.querySelector("output[data-key]").dataset.state === "reveal"');
      const r = await reveal('pair-reveal-' + name.replaceAll(' ', '-'));
      row.reveals[name] = `${said(r)} (card ${card}, ${twin ? 'the twin' : 'a wrong shape'} in ${JSON.parse(await out('result')).play.ms} ms)`;
      row.next = at(r);
      row.revealSize = r.title;
    };
    await play('banked right', true, true, 'keep', 'bank', 0);
    await play('banked under 50', false, true, 'switch', 'bank', 0);
    await play('doubled right', true, false, null, 'double', 0);
    await play('doubled lost', false, true, 'keep', 'double', 0);
    // the twin, found slower than most of the crowd: a double lost with something to lose
    const slow = cardFor(true, true, used);
    const field = P.pairField(slow).ms;
    let wait = 0;
    for (let w = 1500; w <= 30000; w += 500) {
      const s = P.pairPickScore(true, w + 1000, field);
      if (s >= 5 && s <= 40) {
        wait = w;
        break;
      }
    }
    if (wait) await play('doubled lost, twin found slowly', true, true, 'keep', 'double', wait);
    rows.push({ ...row, sizes: `ready ${row.ready}; play ${row.play}; the four ${row.four}; lever ${row.leverSize}; reveal ${row.revealSize}` });
  }

  // ---- Sort
  if (want('sort')) {
    const { generateSort, sortResult } = await load('/src/lib/events/sort.ts');
    const { sortScore } = await load('/src/lib/rules/for-events.ts');
    const { sortField } = await load('/src/lib/rules/for-sort.ts');
    const XS = [52, 123, 195, 267, 338];
    const Y0 = 318;
    const row = { step: 'Sort', reveals: {} };
    const play = async (name, card, order, choice) => {
      const c = generateSort(card);
      const orderNow = async () => {
        const places = await b.eval('[...document.querySelectorAll("[data-pool]")].sort((p, q) => p.dataset.pool - q.dataset.pool).map((p) => Number(p.dataset.at))');
        const o = [];
        places.forEach((place, k) => (o[place] = c.start[k]));
        return o;
      };
      await b.goto(`${BASE}/?card=${card}&at=sort`);
      await b.waitFor('document.querySelector("[data-sort=ready]")');
      if (!row.starts) {
        await shot('sort-ready');
        row.starts = `${await startOf()}; pools drawn before it: ${await b.eval('document.querySelectorAll("[data-pool]").length')}`;
        row.ready = sizeOf(await titles());
      }
      await b.press('ready');
      await b.waitFor('document.querySelector("[data-sort=play]") && document.querySelectorAll("[data-pool]").length === 5');
      if (!row.focus) {
        row.play = sizeOf(await titles());
        row.focus = await focusMark('[data-pool="0"]', '[data-edge]', 'stroke');
        await shot('sort-play-focus');
        await b.eval('document.activeElement.blur(); true');
      }
      for (let to = 0; to < order.length; to++) {
        const from = (await orderNow()).indexOf(order[to]);
        if (from === to) continue;
        const p0 = await b.stagePoint(XS[from], Y0);
        const p1 = await b.stagePoint(XS[to], Y0);
        const mid = (f) => [p0[0] + (p1[0] - p0[0]) * f, p0[1] - 30];
        await b.drag([p0, mid(0.25), mid(0.5), mid(0.75), [p1[0], p1[1] - 30], p1]);
      }
      await b.press('done');
      await b.waitFor('document.querySelector("[data-sort=dare]")');
      if (!row.lever) {
        const l = await leverSays('sort-lever');
        row.lever = `${l.words}; Bank word at ${l.bank}`;
        row.leverSize = l.size;
      }
      await b.press(choice);
      await b.waitFor('document.querySelector("[data-sort=reveal]")');
      const r = await reveal('sort-reveal-' + name.replaceAll(' ', '-'));
      row.reveals[name] = said(r);
      row.next = at(r);
      row.revealSize = r.title;
    };
    const mid = [[1, 0, 3, 2, 4], [2, 1, 0, 3, 4], [2, 1, 0, 4, 3], [3, 2, 1, 0, 4]].find((o) => {
      const s = sortScore(sortResult(o, 4000), sortField(47));
      return s >= 5 && s <= 45;
    });
    await play('banked right', 43, [0, 1, 2, 3, 4], 'bank');
    await play('banked under 50', 46, [4, 3, 2, 1, 0], 'bank');
    await play('doubled right', 43, [0, 1, 2, 3, 4], 'double');
    await play('doubled lost', 47, mid, 'double');
    rows.push({ ...row, sizes: `ready ${row.ready}; play ${row.play}; lever ${row.leverSize}; reveal ${row.revealSize}` });
  }

  // ---- the graph read
  if (want('read')) {
    const out = (name) => b.eval(`document.querySelector('output[data-read]').dataset.${name}`);
    const row = { step: 'The graph read', reveals: {}, starts: [], sizes: [], focus: [] };
    const open = async (card) => {
      await b.goto(`${BASE}/?card=${card}&at=read`);
      await b.waitFor('document.querySelector("output[data-read]")?.dataset.state === "play"');
      await b.sleep(300);
    };
    const end = async (form) => {
      await b.press('done');
      await b.waitFor('document.querySelector("output[data-read]").dataset.state === "reveal"');
      const r = await reveal('read-' + form + '-reveal');
      row.reveals[form] = said(r);
      row.next = at(r);
      return r.title;
    };
    // Draw
    await open(43);
    await shot('read-draw-play');
    let shown = await out('started');
    const drawPlay = sizeOf(await titles());
    const pts = [];
    for (const [x, y] of [[70, 270], [120, 330], [160, 470], [190, 520], [215, 430], [250, 330], [300, 280], [340, 262]]) pts.push(await b.stagePoint(x, y));
    await b.drag(pts);
    row.starts.push(`Draw: shown at once, the seats dark; started when shown: ${shown}, after the first touch: ${await out('started')}`);
    row.sizes.push(`Draw play ${drawPlay}, reveal ${await end('draw')}`);
    row.focus.push('Draw: no control of its own takes focus (the shared Done button only)');
    // Select
    await open(44);
    await shot('read-select-play');
    row.starts.push(`Select: shown at once with both crowds; started when shown: ${await out('started')}`);
    const selPlay = sizeOf(await titles());
    row.focus.push('Select ' + (await focusMark('[data-btn=up]', 'rect', 'stroke')));
    await shot('read-select-focus');
    await b.press('up');
    row.focus.push('Select, the crowd you picked (yours) ' + (await b.eval(`(() => { const name = ${paintName}; return name(getComputedStyle(document.querySelector('[data-picked]')).stroke); })()`)));
    row.sizes.push(`Select play ${selPlay}, reveal ${await end('select')}`);
    // Adjust
    await open(45);
    await shot('read-adjust-play');
    row.starts.push(`Adjust: shown at once with the shifted crowd; started when shown: ${await out('started')}`);
    const adjPlay = sizeOf(await titles());
    row.focus.push('Adjust ' + (await focusMark('[data-knob]', '[data-knob]', 'stroke')));
    await b.press('right');
    row.sizes.push(`Adjust play ${adjPlay}, reveal ${await end('adjust')}`);
    rows.push({ ...row, starts: row.starts.join(' · '), sizes: row.sizes.join('; '), focus: row.focus.join('; '), lever: 'no lever' });
  }

  // ---- Find yourself
  if (want('find')) {
    await b.goto(`${BASE}/?card=43&at=find`);
    await b.waitFor(`document.querySelector('[data-find]')?.dataset.find === 'play'`);
    await shot('find-play');
    const lock = await button('lock');
    const starts = `shown at once, nothing of the day on it (started at the first touch); the button reads "${lock.label}" at (${lock.x}, ${lock.y})`;
    const play = sizeOf(await titles());
    const focus = await focusMark('[data-dial=needle]', '+', 'stroke');
    await shot('find-focus');
    await b.eval(`document.querySelector('[data-dial=needle]').focus(); true`);
    for (let k = 0; k < 12; k++) await b.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'ArrowRight', code: 'ArrowRight', windowsVirtualKeyCode: 39 });
    await b.press('lock');
    await b.waitFor(`document.querySelector('[data-find]').dataset.phase === '4'`, 10000);
    await b.waitFor('document.querySelector("[data-btn=next]")');
    const r = await reveal('find-reveal');
    rows.push({ step: 'Find yourself', starts, next: at(r), reveals: { plain: said(r) }, lever: 'no lever', sizes: `play ${play}; reveal ${r.title}`, focus });
  }

  // ---- the shared Button, focused (Ready on Count)
  if (want('button')) {
    await b.goto(`${BASE}/?card=43&at=count`);
    await b.waitFor(`document.querySelector('[data-count]')?.dataset.state === 'ready'`);
    const shared = await focusMark('[data-btn=ready]', '.btn-face > rect:first-child', 'stroke');
    await shot('shared-button-focus');
    rows.push({ step: 'The shared Button (stage.css), on every screen', starts: '', next: '', reveals: {}, lever: '', sizes: '', focus: shared });
  }

} finally {
  for (const r of rows) {
    console.log(`\n## ${r.step}`);
    console.log(`starts: ${r.starts}`);
    console.log(`next:   ${r.next}`);
    for (const [k, v] of Object.entries(r.reveals)) console.log(`reveal, ${k}: ${v}`);
    console.log(`lever:  ${r.lever}`);
    console.log(`sizes:  ${r.sizes}`);
    console.log(`focus:  ${r.focus}`);
  }
  if (b.errors.length) console.log('\npage errors: ' + b.errors.join('; '));
  await b.close();
  await vite.close();
}
