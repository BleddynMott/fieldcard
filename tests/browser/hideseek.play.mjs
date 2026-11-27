// G-11: Hide and Seek, played by finger from Hide to Next on four cards: a bank that pays, a
// bank that pays nothing, a double that loses and a double that comes off. The stored result is then worked out again here
// in Node, from the rules' own functions and the stored `play` record, and must be the same: the
// screen did not compute the score. The rules are loaded through Vite (they are TypeScript).
import { expect, launch } from './cdp.mjs';
import { focusIsWhite, leverAsks, paidSays, revealAfterStep, rulesServer, watchTimers } from './same.mjs';

const vite = await rulesServer('hideseek');
const load = (p) => vite.ssrLoadModule(p);
const { fieldsFor } = await load('/src/lib/rules/fields.ts');
const { values } = await load('/src/lib/rules/field.ts');
const { hideScore, seekScore, spotsFound } = await load('/src/lib/rules/hideseek.ts');
const { hideSeekPoints } = await load('/src/lib/rules/for-events.ts');
const { dared, leverCaption, rightFor, stepResult } = await load('/src/lib/rules/for-day.ts');
const { toStage, onPlayground } = await load('/src/components/hideseek/floor.ts');

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
// a glowing line is drawn twice, one copy straight after the other: count it once. The game's
// name and numbers do not count.
const words = (texts, name) => texts.filter((t, i) => t !== texts[i - 1]).join(' ').replaceAll(name, ' ').split(/[^A-Za-z']+/).filter(Boolean).length;
const sealed = 'document.querySelectorAll("[data-crowd-card],[data-you-card],[data-result]").length === 0';
const svgText = '[...document.querySelectorAll("svg.stage text")].map((t) => t.textContent)';

/** The plays: which piece and where to look are chosen here from the rules, so one double loses
 *  and one comes off. */
function plan(card, kind) {
  const F = fieldsFor(card).hideSeek;
  const seeks = values(F.seeks);
  const hides = values(F.hides);
  const byHide = F.playground.slice().sort((a, b) => hideScore(a, seeks) - hideScore(b, seeks));
  const bySeek = F.playground.slice().sort((a, b) => seekScore(a, hides) - seekScore(b, hides));
  if (kind === 'worst') return { spot: byHide[0].id, look: { x: 0, y: 0 } }; // the most looked-at piece; an empty corner
  if (kind === 'best') return { spot: byHide[byHide.length - 1].id, look: bySeek[bySeek.length - 1] };
  throw new Error('plan: ' + kind);
}

async function play(b, card, kind, choice) {
  const F = fieldsFor(card).hideSeek;
  const { spot, look } = plan(card, kind);
  await b.goto(`${process.env.BASE}/?card=${card}&at=hideseek`);
  await b.waitFor('document.querySelector("[data-state=hide]")', 8000, 'Hide');
  expect((await b.eval('document.querySelectorAll("[data-btn^=spot-]").length')) === F.playground.length, 'twelve pieces to tap');
  expect(await b.eval(sealed), 'nothing of the crowd on Hide');
  expect(words(await b.eval(svgText), 'HIDE') <= 20, 'Hide to keep to 20 words');

  if (kind === 'best' && choice === 'bank') await focusIsWhite(b, 'Hide', `[data-btn=spot-${spot}]`, 'circle');
  // "Hide here" does nothing until a piece is picked
  await b.press('hide-here');
  expect(await b.eval('!!document.querySelector("[data-state=hide]")'), 'Hide to wait for a piece');
  // a tap on another piece first, then on the one wanted: the light moves
  const other = F.playground.find((s) => s.id !== spot).id;
  await b.press(`spot-${other}`);
  await b.waitFor(`document.querySelector("[data-state]").dataset.picked === "${other}"`, 3000, 'a tap to pick a piece');
  await b.press(`spot-${spot}`);
  await b.waitFor(`document.querySelector("[data-state]").dataset.picked === "${spot}"`, 3000, 'a second tap to move the light');
  await b.press('hide-here');
  await b.waitFor('document.querySelector("[data-state=seek]")', 3000, 'Seek after Hide is locked');
  expect(await b.eval(sealed), 'nothing of the crowd on Seek');
  expect(words(await b.eval(svgText), 'SEEK') <= 20, 'Seek to keep to 20 words');

  // "Look here" does nothing until the spot has been moved
  await b.press('look-here');
  expect(await b.eval('!!document.querySelector("[data-state=seek]")'), 'Seek to wait for a drag');
  // drag the follow spot from the middle of the floor to the place wanted
  const from = toStage({ x: 0.5, y: 0.5 });
  const to = toStage(look);
  const path = [0, 0.25, 0.5, 0.75, 1].map((t) => [from.x + (to.x - from.x) * t, from.y + (to.y - from.y) * t]);
  const screen = [];
  for (const [x, y] of path) screen.push(await b.stagePoint(x, y));
  await b.drag(screen);
  const put = await b.eval('(() => { const d = document.querySelector("[data-state]").dataset; return { x: Number(d.seekX), y: Number(d.seekY), found: d.found }; })()');
  const want = onPlayground(look);
  expect(Math.abs(put.x - want.x) < 0.02 && Math.abs(put.y - want.y) < 0.02, `the spot to follow the finger to ${JSON.stringify(want)}, got ${JSON.stringify(put)}`);
  // the pieces that show their paint are the ones the rule finds from there
  expect(put.found === spotsFound({ x: put.x, y: put.y }, F.playground).join(' '), 'the lit pieces to be the rule\'s spotsFound');
  await b.press('look-here');
  await b.waitFor('document.querySelector("[data-state=dare]")', 3000, 'double or bank after Seek is locked');
  expect(await b.eval(sealed), 'nothing of the crowd on double or bank');
  expect(words(await b.eval(svgText), 'HIDE AND SEEK') <= 20, 'double or bank to keep to 20 words');
  await leverAsks(b, 'Hide and Seek');
  await watchTimers(b);

  await b.press(choice);
  await b.waitFor('document.querySelector("[data-state=reveal]")', 4000, 'the reveal after the lever');
  await revealAfterStep(b, 'Hide and Seek');
  const shown = await b.eval('(() => { const g = document.querySelector("[data-state=reveal]"); return { result: JSON.parse(g.dataset.result), points: Number(g.dataset.points), crowd: document.querySelectorAll("[data-crowd-card]").length, you: document.querySelectorAll("[data-you-card]").length, hide: document.querySelector("[data-hide]").dataset.hide, seek: document.querySelector("[data-seek]").dataset.seek }; })()');
  const text = await b.text();
  expect(words(await b.eval(svgText), 'HIDE AND SEEK') <= 25, 'the reveal to keep to 25 words');
  expect(text.includes('IN 100 MISSED YOU') && text.includes('IN 100 YOU FOUND'), 'both halves to have their captions');
  expect(shown.crowd > 0 && shown.you === 1, 'the crowd\'s cards and your one card to be up');

  // the same play, worked out here from the stored record and the rules alone
  const rec = shown.result.play;
  expect(rec.spot === spot && rec.choice === choice, 'the record to hold the piece and the choice played');
  expect(rec.seek.x === put.x && rec.seek.y === put.y, 'the record to hold where the spot was put');
  const mine = F.playground.find((s) => s.id === rec.spot);
  const hide = hideScore(mine, values(F.seeks));
  const seek = seekScore(rec.seek, values(F.hides));
  const base = hideSeekPoints(hide, seek);
  const right = rightFor('hideseek', { base });
  const points = dared(base, right, rec.choice);
  const taken = rec.choice === 'double' ? 1 : 0;
  const expected = stepResult('hideseek', points, { dares: { taken, offered: 1, cameOff: taken && right ? 1 : 0 }, play: { spot: rec.spot, seek: rec.seek, hide: Math.round(hide), seekScore: Math.round(seek), choice: rec.choice } });
  expect(same(shown.result, expected), `the stored result to be the rules' own: stored ${JSON.stringify(shown.result)}, rules ${JSON.stringify(expected)}`);
  expect(shown.points === points, 'the points on the page to be the points stored');
  // the big left number is what the step paid into Hunch, through the shared Score; the two
  // halves are the smaller numbers over it; the caption is the rules' leverCaption (ruling 124)
  await paidSays(b, 'Hide and Seek', { paid: shown.result.hunch, caption: leverCaption(base, right, rec.choice), choice: rec.choice, right });
  const sizes = await b.eval('["[data-hide]", "[data-seek]", "[data-score]"].map((s) => parseFloat(getComputedStyle(document.querySelector(s)).fontSize))');
  expect(sizes[0] < sizes[2] && sizes[1] < sizes[2], `the two halves to be smaller than what the step paid, got ${sizes}`);
  expect(Number(shown.hide) === Math.round(hide) && Number(shown.seek) === Math.round(seek), 'the two halves shown to be the rules\' halves');
  expect(shown.result.hands === 0 && shown.result.hunch === points, 'Hide and Seek to pay into Hunch');

  await b.press('next');
  await b.waitFor('document.querySelector("[data-screen]").dataset.screen === "pair"', 4000, 'Next to reach the next step');
  expect(b.errors.length === 0, 'no page errors, got: ' + b.errors.join('; '));
  return { base, right, points, choice };
}

const b = await launch();
try {
  const banked = await play(b, 43, 'best', 'bank');
  expect(banked.right && banked.points === banked.base, 'the best play, banked, to pay its base');
  const nothing = await play(b, 46, 'worst', 'bank');
  expect(!nothing.right && nothing.points === 0 && nothing.base > 0, 'the worst play, banked, to pay 0');
  const lostIt = await play(b, 44, 'worst', 'double');
  expect(!lostIt.right && lostIt.points === -lostIt.base, 'the worst play, doubled, to lose its base');
  const cameOff = await play(b, 45, 'best', 'double');
  expect(cameOff.right && cameOff.points === 2 * cameOff.base, 'the best play, doubled, to pay twice its base');
  console.log(`hideseek: four cards by finger; banked ${banked.points}, a bank under 50 paid ${nothing.points}, a lost double ${lostIt.points}, a double that came off ${cameOff.points}; each stored result equals the rules worked out in Node`);
} finally {
  await b.close();
  await vite.close();
}
