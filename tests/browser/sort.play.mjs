// G-13: Sort, played by finger from the pools to Next on two cards, and by arrow keys on a third.
// The true order is read here in Node from generateSort(card), never from the page: a pool in the
// page only says where it stood at the start (data-pool) and where it stands now (data-at).
// Sort carries the one lever (G-18 ruling 163), and right is all five in order (ruling 164).
// Card 43 is put in order and banked; card 48 in order and doubled; card 44 is left with one
// pair swapped and banked (it beats half the crowd and still pays 0); card 46 backwards and
// doubled; card 47 a few pairs out and doubled. Since G-19 ruling 171 the lever stakes P, what all
// five in order scores at your time: a wrong double costs -P, whatever your own base (it cost the
// base, so 0 on card 46). The lever's four numbers are read off the page and checked against P.
// The stored result is then recomputed in Node from its `play` record alone (pairsOut, sortScore,
// rightFor, the pay written out by hand, stepResult), to prove the screen did not compute the score. The rules are loaded
// through Vite (already a dev dependency), so Node runs the same TypeScript the app does.
import { expect, launch } from './cdp.mjs';
import { focusIsWhite, heard, leverAsks, openingSays, paidSays, readyInPlace, revealAfterStep, rulesServer, watchTimers } from './same.mjs';

const BASE = process.env.BASE;
const XS = [52, 123, 195, 267, 338];
const Y0 = 318;

const vite = await rulesServer('sort');
const b = await launch();
try {
  const { generateSort, pairsOut, sortResult } = await vite.ssrLoadModule('/src/lib/events/sort.ts');
  const { sortScore } = await vite.ssrLoadModule('/src/lib/rules/for-events.ts');
  const { dared, doubles, leverAsk, leverCaption, rightFor, stepResult } = await vite.ssrLoadModule('/src/lib/rules/for-day.ts');
  const minus = (x) => (x < 0 ? `\u2212${-x}` : `${x}`);
  expect(doubles('sort'), 'Sort to offer the lever by the rules (G-18 ruling 163)');
  const { sortField, perfectShare, outOfPlace, truePlaces } = await vite.ssrLoadModule('/src/lib/rules/for-sort.ts');

  const at = () => b.eval('[...document.querySelectorAll("[data-pool]")].sort((p, q) => p.dataset.pool - q.dataset.pool).map((p) => Number(p.dataset.at))');
  /** The order on the curtain now, as blob indexes, worked out in Node from the day's start. */
  const orderNow = async (c) => {
    const places = await at();
    const out = [];
    places.forEach((place, k) => (out[place] = c.start[k]));
    return out;
  };
  /** Drags pools, one finger, until the curtain shows `want` (blob indexes, left to right). */
  async function arrange(c, want) {
    for (let to = 0; to < want.length; to++) {
      const now = await orderNow(c);
      const from = now.indexOf(want[to]);
      if (from === to) continue;
      const p0 = await b.stagePoint(XS[from], Y0);
      const p1 = await b.stagePoint(XS[to], Y0);
      const mid = (f) => [p0[0] + (p1[0] - p0[0]) * f, p0[1] - 30];
      await b.drag([p0, mid(0.25), mid(0.5), mid(0.75), [p1[0], p1[1] - 30], p1]);
    }
    const got = await orderNow(c);
    expect(JSON.stringify(got) === JSON.stringify(want), `the curtain to show ${want}, got ${got}`);
  }

  async function play(card, want, choice) {
    const c = generateSort(card);
    await b.goto(`${BASE}/?card=${card}&at=sort`);
    // Ready first (ruling 122): no pool is drawn before it, and the clock runs from it
    await b.waitFor('document.querySelector("[data-sort=ready]")', 8000, 'Sort to open on Ready');
    expect((await b.eval('document.querySelectorAll("[data-pool], [data-shape]").length')) === 0, 'no pool before Ready');
    await readyInPlace(b, 'Sort', 'Drag the pools into order, smallest to largest.');
    await openingSays(b, 'Sort', 'SORT', 7); // G-18 FL1
    await b.sleep(1500); // time spent looking at Ready is not time spent sorting
    await b.press('ready');
    const readyAt = Date.now();
    await b.waitFor('document.querySelector("[data-sort=play]") && document.querySelectorAll("[data-pool]").length === 5', 8000, 'five pools');
    expect(JSON.stringify(await orderNow(c)) === JSON.stringify(c.start), 'the pools to start in the day\'s order');
    expect(!(await b.eval('document.querySelector("[data-sort]").outerHTML')).includes('data-result'), 'no result in the page before the reveal');

    // sizes are true: each pool's drawn area, measured from its outline in the page, over the blob's
    // area is the same for all five (one scale), so the steps between them are the blobs' steps
    const drawn = await b.eval(`[...document.querySelectorAll("[data-pool]")].sort((p, q) => p.dataset.pool - q.dataset.pool).map((p) => { const s = p.querySelector("[data-shape]"); const k = Number(s.dataset.shape); const pts = s.getAttribute("d").slice(1, -1).split("L").map((t) => t.split(" ").map(Number)); let a = 0; pts.forEach(([x, y], i) => { const [u, v] = pts[(i + 1) % pts.length]; a += x * v - u * y; }); return { area: Math.abs(a) / 2 * k * k, tf: s.getAttribute("transform") }; })`);
    const ratios = drawn.map((d, k) => d.area / c.blobs[c.start[k]].area);
    expect(Math.max(...ratios) / Math.min(...ratios) < 1.005, 'every pool drawn at one scale, got area ratios ' + ratios.map((r) => r.toFixed(1)));
    expect(new Set(drawn.map((d) => d.tf)).size === 1, 'one transform for every pool');

    if (want.some((id, i) => id !== c.start[i])) await heard(b, 'Sort', ['tick', 'lamp'], () => arrange(c, want)); // picked up, put down
    else await arrange(c, want);
    await b.press('done');
    const sorting = Date.now() - readyAt;
    await b.waitFor('document.querySelector("[data-sort=dare]")', 4000, 'the lever');
    expect((await b.text()).includes('SORT'), 'the lever to carry Sort\'s tag');
    await leverAsks(b, 'Sort', leverAsk('sort'));
    // the four numbers on the lever's lamps, as drawn (checked against P after the reveal)
    const odds = await b.eval(`['bank', 'double'].map((c) => [document.querySelector('[data-odds-right=' + c + ']')?.textContent, document.querySelector('[data-odds-wrong=' + c + ']')?.textContent])`);
    await watchTimers(b);
    if (choice === 'double') {
      // throw the lever by hand
      const from = await b.stagePoint(195, 474);
      const to = await b.stagePoint(287, 566);
      await b.drag([from, [(from[0] + to[0]) / 2, from[1] + 20], to]);
    } else await b.press('bank');
    await b.waitFor('document.querySelector("[data-sort=reveal]")', 4000, 'the reveal');
    await revealAfterStep(b, 'Sort');

    const stored = JSON.parse(await b.eval('document.querySelector("[data-sort=reveal]").dataset.result'));
    const p = stored.play;
    // recomputed here, from the play record alone
    expect(JSON.stringify(p.order) === JSON.stringify(want), `the stored order to be ${want}, got ${p.order}`);
    expect(p.choice === choice, `the stored choice to be ${choice}`);
    expect(pairsOut(p.order) === p.pairsOut, 'the stored pairsOut to be the rule\'s');
    expect(Number.isInteger(p.timeMs) && p.timeMs > 0 && p.timeMs <= sorting + 250, `a time from Ready to Done (${sorting} ms here), not from the screen opening, got ${p.timeMs}`);
    const field = sortField(card);
    const base = sortScore(sortResult(p.order, p.timeMs), field);
    const right = rightFor('sort', { perfect: pairsOut(p.order) === 0, base });
    // P: what all five in order scores at the stored time, worked out here (G-19 ruling 171)
    const P = sortScore(sortResult([0, 1, 2, 3, 4], p.timeMs), field);
    expect(JSON.stringify(odds) === JSON.stringify([[`${P}`, 'WRONG 0'], [`${2 * P}`, `WRONG ${minus(-P)}`]]), `the lever to show bank ${P} or 0, double ${2 * P} or -${P}, got ${JSON.stringify(odds)}`);
    if (right) expect(base === P, `all in order: the base ${base} to be P ${P}`);
    // the pay written out by hand, not through the rules' functions
    const points = { 'bank:true': P, 'bank:false': 0, 'double:true': 2 * P, 'double:false': -P }[`${choice}:${right}`];
    const old = dared(base, right, p.choice) + 0; // what G-18 paid: the stake was your own base
    // the dare's tally written out by hand for the four cases, not by the screen's own function
    const dares = { 'bank:true': [0, 0], 'bank:false': [0, 0], 'double:true': [1, 1], 'double:false': [1, 0] }[`${choice}:${right}`];
    const again = stepResult('sort', points, { dares: { taken: dares[0], offered: 1, cameOff: dares[1] }, play: p });
    expect(JSON.stringify(again) === JSON.stringify(stored), `the stored result to be the rules' (${JSON.stringify(again)}), got ${JSON.stringify(stored)}`);
    expect(stored.hunch === 0 && stored.hands === points, 'Sort to pay into Hands');

    // the reveal says what the rules say
    await paidSays(b, 'Sort', { paid: stored.hands, caption: leverCaption(base, right, p.choice, 'sort'), choice: p.choice, right });
    const text = await b.text();
    const share = perfectShare(field);
    expect(text.includes(share === 0 ? 'Nobody got' : `${share} in 100`), `the fact line to say ${share} in 100`);
    expect(text.includes(`You beat ${base} in 100.`), `the line under it to say the base, ${base}`);
    const rings = await b.eval('[...document.querySelectorAll("[data-out]")].map((e) => Number(e.dataset.out))');
    const wantRings = outOfPlace(p.order).map((o, i) => (o ? i : -1)).filter((i) => i >= 0);
    expect(JSON.stringify(rings) === JSON.stringify(wantRings), `white rings at places ${wantRings}, got ${rings}`);
    const marks = await b.eval('[...document.querySelectorAll("[data-true]")].map((e) => Number(e.dataset.true))');
    expect(JSON.stringify(marks) === JSON.stringify(truePlaces(p.order)), 'each pool marked with its true place');
    await b.press('next');
    await b.waitFor('document.querySelector("[data-screen]").dataset.screen === "read"', 4000, 'Next to reach the graph read');
    return { base, points, pairs: p.pairsOut, right, P, old };
  }

  const a = await play(43, [0, 1, 2, 3, 4], 'bank');
  expect(a.pairs === 0 && a.right && a.points === a.base, 'card 43 in order and banked to keep its base, got ' + a.points);
  const g = await play(48, [0, 1, 2, 3, 4], 'double');
  expect(g.pairs === 0 && g.right && g.points === 2 * g.base && g.points === 2 * g.P, 'card 48 in order and doubled to pay twice its base, got ' + g.points + ' on ' + g.base);
  // one pair out: it beats half the crowd, but right is all five in order, so the bank pays 0
  const d = await play(44, [0, 1, 3, 2, 4], 'bank');
  expect(d.pairs === 1 && !d.right && d.base >= 50 && d.points === 0, 'card 44, one pair out and banked, to pay 0 on a base of ' + d.base + ', got ' + d.points);
  // everything backwards and doubled: a base of 0, and the lost double costs P (it cost 0)
  const e = await play(46, [4, 3, 2, 1, 0], 'double');
  expect(!e.right && e.base === 0 && e.points === -e.P && e.P > 0 && e.old === 0, 'card 46 backwards and doubled to cost P, got ' + e.points + ' with P ' + e.P);
  // a wrong double that costs something: an order, chosen here from the rules, that beats some of
  // the crowd but under half
  const mid = [[1, 0, 3, 2, 4], [2, 1, 0, 3, 4], [2, 1, 0, 4, 3], [3, 2, 1, 0, 4], [4, 3, 2, 0, 1], [3, 4, 2, 1, 0]].find((o) => {
    const s = sortScore(sortResult(o, 4000), sortField(47));
    return s >= 5 && s <= 45;
  });
  expect(mid, 'an order on card 47 that scores between 5 and 45');
  const f = await play(47, mid, 'double');
  expect(!f.right && f.base > 0 && f.points === -f.P && f.P > f.base && f.old === -f.base, 'card 47 out of order and doubled to lose P, not its base, got ' + f.points + ' on ' + f.base + ' with P ' + f.P);

  // the keyboard: focus the first pool and move it right, then back
  const c = generateSort(45);
  await b.goto(`${BASE}/?card=45&at=sort`);
  await b.press('ready');
  await b.waitFor('document.querySelectorAll("[data-pool]").length === 5');
  const key = async (k) => {
    await b.send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code: k });
    await b.send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code: k });
    await b.sleep(30);
  };
  await b.send('Emulation.setFocusEmulationEnabled', { enabled: true });
  // Ready is gone once pressed, so it hands the keyboard to the first pool
  await b.waitFor('document.activeElement?.dataset?.pool === "0"', 2000, 'Ready to hand the keyboard to the first pool');
  const before = await at();
  await key('ArrowRight');
  const after = await at();
  expect(after[0] === before[0] + 1, `ArrowRight to move the focused pool one place right, ${before} to ${after}`);
  expect(await b.eval('document.activeElement.dataset.pool') === '0', 'focus to stay on the moved pool');
  await key('ArrowLeft');
  expect(JSON.stringify(await at()) === JSON.stringify(before), 'ArrowLeft to move it back');
  expect(JSON.stringify(await orderNow(c)) === JSON.stringify(c.start), 'the order to be the start again');
  await b.eval('document.activeElement.blur(); true');
  // the pool under your finger has your yellow edge; a keyboard's place on a pool is white (ruling 127)
  {
    const [x, y] = await b.stagePoint(XS[0], Y0);
    await b.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    await b.waitFor('document.querySelector("[data-held=hand]")', 2000, 'the held pool to have an edge');
    const yellow = await b.eval(`(() => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'path'); e.style.stroke = 'var(--you)'; document.querySelector('svg.stage').append(e); const s = getComputedStyle(e).stroke; e.remove(); return s === getComputedStyle(document.querySelector('[data-edge]')).stroke; })()`);
    await b.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    expect(yellow, 'the edge of the pool you hold to be your yellow');
    await b.waitFor('!document.querySelector("[data-held]")', 2000, 'the edge to go when the finger lifts');
  }
  await focusIsWhite(b, 'Sort', '[data-pool="0"]', '[data-edge]');

  expect(b.errors.length === 0, 'no page errors, got: ' + b.errors.join('; '));
  const row = (x) => `${x.points} (P ${x.P}, base ${x.base}, was ${x.old})`;
  console.log(`sort: the one lever stakes P (ruling 171); card 43 in order and banked ${row(a)}; card 48 in order and doubled ${row(g)}; card 44 one pair out and banked ${row(d)}; card 46 backwards and doubled ${row(e)}; card 47 out of order and doubled ${row(f)}; the lever's four numbers equal P's; arrow keys move a pool; stored results equal the rules'`);
} finally {
  await b.close();
  await vite.close();
}
