// G-11: Hide and Seek, played by finger from Hide to Next on three cards: the best play and the
// worst, and one hidden behind the piece the most hid behind. It offers no lever (G-18: one lever a day, on Pair since G-20 ruling 178), so the reveal follows Seek and the
// step pays its 0-to-100 score as it is. The stored result is then worked out again here
// in Node, from the rules' own functions and the stored `play` record, and must be the same: the
// screen did not compute the score. The rules are loaded through Vite (they are TypeScript).
import { expect, launch } from './cdp.mjs';
import { cardInPlace, nothingToRead, readyByKey, doubleTapStays, focusIsWhite, heard, noLever, railOf, resultSays, rulesServer } from './same.mjs';

const vite = await rulesServer('hideseek');
const load = (p) => vite.ssrLoadModule(p);
const { fieldsFor } = await load('/src/lib/rules/fields.ts');
const { values } = await load('/src/lib/rules/field.ts');
const { hidePoints, hideScore, seekPoints, seekScore, spotsFound } = await load('/src/lib/rules/hideseek.ts');
const { hideSeekPoints } = await load('/src/lib/rules/for-events.ts');
const { doubles, placeOf, stepResult } = await load('/src/lib/rules/for-day.ts');
expect(!doubles('hideseek'), 'Hide and Seek to offer no lever by the rules');
const { toStage, onPlayground } = await load('/src/components/hideseek/floor.ts');

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
// a glowing line is drawn twice, one copy straight after the other: count it once. The game's
// name and numbers do not count.
const words = (texts, name) => texts.filter((t, i) => t !== texts[i - 1]).join(' ').replaceAll(name, ' ').split(/[^A-Za-z']+/).filter(Boolean).length;
const sealed = 'document.querySelectorAll("[data-crowd-card],[data-you-card],[data-result]").length === 0';
const svgText = '[...document.querySelectorAll("svg.stage text")].map((t) => t.textContent)';

/** The plays: which piece and where to look are chosen here from the rules, the best of each
 *  and the worst. */
function plan(card, kind) {
  const F = fieldsFor(card).hideSeek;
  const seeks = values(F.seeks);
  const hides = values(F.hides);
  const byHide = F.playground.slice().sort((a, b) => hideScore(a, seeks) - hideScore(b, seeks));
  const bySeek = F.playground.slice().sort((a, b) => seekScore(a, hides) - seekScore(b, hides));
  if (kind === 'worst') return { spot: byHide[0].id, look: { x: 0, y: 0 } }; // the most looked-at piece; an empty corner
  if (kind === 'best') return { spot: byHide[byHide.length - 1].id, look: bySeek[bySeek.length - 1] };
  if (kind === 'biggest') {
    // behind the piece the most people hid behind, counted here by hand
    const counts = F.playground.map((p) => hides.filter((h) => h.x === p.x && h.y === p.y).length);
    return { spot: F.playground[counts.indexOf(Math.max(...counts))].id, look: bySeek[bySeek.length - 1] };
  }
  throw new Error('plan: ' + kind);
}

async function play(b, card, kind) {
  const F = fieldsFor(card).hideSeek;
  const { spot, look } = plan(card, kind);
  await b.goto(`${process.env.BASE}/?card=${card}&at=hideseek`);
  await b.waitFor('document.querySelector("[data-state=hide]")', 8000, 'Hide');
  // G-24 5b: Hide opens on its card over the closed curtains; a tap on a piece under them does nothing
  await cardInPlace(b, 'Hide and Seek', 'HIDE AND SEEK', 5, ['Hide where the test 100', "won't look."]);
  // review 1 of B2: the pieces are out of the tab order under the closed Hide curtains
  expect((await b.eval('[...document.querySelectorAll("[data-btn^=spot-]")].every((g) => g.getAttribute("tabindex") === "-1")')), 'no piece reachable by Tab under the closed curtains');
  await b.eval(`(document.querySelector('[data-btn=spot-${spot}]').dispatchEvent(new MouseEvent('click', { bubbles: true })), true)`);
  expect((await b.eval('document.querySelector("[data-state]").dataset.picked ?? ""')) === '', 'a piece under the closed curtains not to be picked');
  // Ready from a keyboard: the first piece takes the focus (review 1 of B2)
  await readyByKey(b, 'Hide', '[data-btn^=spot-]');
  expect((await b.eval('document.querySelectorAll("[data-btn^=spot-]").length')) === F.playground.length, 'twelve pieces to tap');
  expect(await b.eval(sealed), 'nothing of the crowd on Hide');
  expect(words(await b.eval(svgText), 'HIDE') <= 20, 'Hide to keep to 20 words');
  await nothingToRead(b, 'Hide');

  if (kind === 'best') await focusIsWhite(b, 'Hide', `[data-btn=spot-${spot}]`, 'circle');
  // "Hide here" does nothing until a piece is picked
  await b.press('hide-here');
  expect(await b.eval('!!document.querySelector("[data-state=hide]")'), 'Hide to wait for a piece');
  // a tap on another piece first, then on the one wanted: the light moves
  const other = F.playground.find((s) => s.id !== spot).id;
  await b.press(`spot-${other}`);
  await b.waitFor(`document.querySelector("[data-state]").dataset.picked === "${other}"`, 3000, 'a tap to pick a piece');
  await heard(b, 'Hide', ['lamp'], () => b.press(`spot-${spot}`)); // the pick clicks (G-19 part D)
  await b.waitFor(`document.querySelector("[data-state]").dataset.picked === "${spot}"`, 3000, 'a second tap to move the light');
  // reviews 1 and 2 of B2: a double tap on Hide here, about 110 ms apart (80 ms and the taps' own time): its second tap lands where
  // Seek's Ready is, and the card holds Ready as it comes up, so Seek's card stays closed
  await b.waitFor('document.querySelector("[data-btn=hide-here]")?.getAttribute("aria-disabled") === "false"', 3000, 'Hide here enabled');
  await b.sleep(450);
  if (kind === 'worst') {
    // review 3 of B2: Hide here pressed by key: Seek's Ready takes the focus when its card comes up
    await b.eval('(() => { const h = document.querySelector("[data-btn=hide-here]"); h.focus(); h.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })); return true; })()');
    await b.waitFor('document.querySelector("[data-state=seek]")', 3000, 'Seek after Hide is locked by key');
    await b.waitFor('document.activeElement === document.querySelector("[data-btn=ready]")', 2000, "a keyboard's focus on Seek's Ready");
  } else {
    await b.tapStage(195, 661);
    await b.sleep(80);
    await b.tapStage(195, 661);
    await b.waitFor('document.querySelector("[data-state=seek]")', 3000, 'Seek after Hide is locked');
    // the second tap's place is Seek's Ready (review 3 of B2: else the check proves nothing)
    const [rx, ry] = await b.stagePoint(195, 661);
    expect(await b.eval(`!!document.elementFromPoint(${rx}, ${ry})?.closest('[data-btn=ready]')`), "the double tap's place to be Seek's Ready");
    await b.sleep(300);
    expect(await b.eval('!!document.querySelector("[data-curtain=closed]")'), "a double tap on Hide here not to open Seek's card unread");
  }
  // G-24 5b′ (ruling 261): Seek opens on its own card
  await cardInPlace(b, 'Hide and Seek, Seek', 'HIDE AND SEEK', 5, ['Now look where you think', 'most of them hid.']);
  // review 1 of B2: under the closed Seek curtains, nothing of Seek can be played by key: the spot
  // is out of the tab order, arrows do not move it, Look here does not lock it
  const under = await b.eval(`(() => { const r = document.querySelector('rect.spot'); const before = r.closest('[data-state]').dataset.seekX; r.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true })); return { tab: r.getAttribute('tabindex'), moved: r.closest('[data-state]').dataset.seekX !== before }; })()`);
  expect(under.tab === '-1' && !under.moved, 'the follow spot not to be reachable or movable under the closed Seek curtains, got ' + JSON.stringify(under));
  await b.eval(`(document.querySelector('[data-btn=look-here]')?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })), true)`);
  expect(await b.eval('!!document.querySelector("[data-state=seek]")'), 'Look here not to lock Seek under the closed curtains');
  await readyByKey(b, 'Seek', 'rect.spot');
  expect(await b.eval(sealed), 'nothing of the crowd on Seek');
  expect(words(await b.eval(svgText), 'SEEK') <= 20, 'Seek to keep to 20 words');
  await nothingToRead(b, 'Seek');

  // "Look here" does nothing until the spot has been moved
  await b.press('look-here');
  expect(await b.eval('!!document.querySelector("[data-state=seek]")'), 'Seek to wait for a drag');
  // drag the follow spot from the middle of the floor to the place wanted
  const from = toStage({ x: 0.5, y: 0.5 });
  const to = toStage(look);
  const path = [0, 0.25, 0.5, 0.75, 1].map((t) => [from.x + (to.x - from.x) * t, from.y + (to.y - from.y) * t]);
  const screen = [];
  for (const [x, y] of path) screen.push(await b.stagePoint(x, y));
  await heard(b, 'Seek', ['lamp'], () => b.drag(screen)); // the spot lands with a click
  const put = await b.eval('(() => { const d = document.querySelector("[data-state]").dataset; return { x: Number(d.seekX), y: Number(d.seekY), found: d.found }; })()');
  const want = onPlayground(look);
  expect(Math.abs(put.x - want.x) < 0.02 && Math.abs(put.y - want.y) < 0.02, `the spot to follow the finger to ${JSON.stringify(want)}, got ${JSON.stringify(put)}`);
  // the pieces that show their paint are the ones the rule finds from there
  expect(put.found === spotsFound({ x: put.x, y: put.y }, F.playground).join(' '), 'the lit pieces to be the rule\'s spotsFound');
  expect(await b.eval(sealed), 'nothing of the crowd until Seek is locked');
  // Look here, double-tapped where Next will be (G-18: Next is deaf for a moment)
  await doubleTapStays(b, 284, 648, 'hideseek', 'Hide and Seek, Look here');
  // no lever: the reveal is the very next state
  await b.waitFor('document.querySelector("[data-state]").dataset.state !== "seek"', 3000, 'Seek to be left');
  expect((await b.eval('document.querySelector("[data-state]").dataset.state')) === 'reveal', 'the reveal straight after Seek is locked');
  await noLever(b, 'Hide and Seek');
  const shown = await b.eval('(() => { const g = document.querySelector("[data-state=reveal]"); return { result: JSON.parse(g.dataset.result), points: Number(g.dataset.points), crowd: document.querySelectorAll("[data-crowd-card]").length, you: document.querySelectorAll("[data-you-card]").length, hide: document.querySelector("[data-hide]").dataset.hide, seek: document.querySelector("[data-seek]").dataset.seek }; })()');
  const text = await b.text();
  expect(words(await b.eval(svgText), 'HIDE AND SEEK') <= 25, 'the reveal to keep to 25 words');
  // H2: each half is a plate on the picture, on the stage above its edge; G-24 5c (ruling 289):
  // the plates name the half, and the title says both, each number once
  expect(text.includes('YOUR HIDE') && text.includes('YOUR LOOK') && !text.includes('IN 100 LOOKED HERE') && !text.includes('IN 100 HID HERE'), 'the plates name the halves');
  const title = `Your hide: ${100 - Number(shown.hide)} looked. | Your look: ${shown.seek} hid.`;
  // whether this play hid behind the piece the most hid behind, worked out by hand (the plan's branches)
  const hides = values(F.hides);
  const counts = F.playground.map((p) => hides.filter((h) => h.x === p.x && h.y === p.y).length);
  const yours = counts[spot] === Math.max(...counts);
  expect(text.includes(title), `the title to be "${title}", got: ${text.slice(0, 160)}`);
  const plateYs = await b.eval('[...document.querySelectorAll("[data-plate]")].map((p) => p.querySelector("rect").getBBox().y)');
  expect(plateYs.length === 2 && plateYs.every((y) => y > 140 && y < 536), 'the two plates to sit on the stage, got ' + plateYs);
  const rail = (await railOf(b)).split(' ');
  expect(rail.length === 7 && rail[4] === 'at' && rail.slice(5).every((s) => s === 'to') && rail.slice(0, 4).every((s) => s !== 'to'), 'seven footlights, the four before played and Hide and Seek marked, got ' + rail.join(' '));
  expect(shown.crowd > 0 && shown.you === 1, 'the crowd\'s cards and your one card to be up');

  // the same play, worked out here from the stored record and the rules alone
  const rec = shown.result.play;
  expect(rec.spot === spot && !('choice' in rec) && shown.result.dares === undefined, 'the record to hold the piece, and no choice or dare: none was offered');
  expect(rec.seek.x === put.x && rec.seek.y === put.y, 'the record to hold where the spot was put');
  const mine = F.playground.find((s) => s.id === rec.spot);
  const hide = hideScore(mine, values(F.seeks));
  const seek = seekScore(rec.seek, values(F.hides));
  // G-23 ruling 233: the points are each half against the best there was; the plates keep the shares
  const hp = Math.round(hidePoints(mine, values(F.seeks), F.playground));
  const sp = Math.round(seekPoints(rec.seek, values(F.hides)));
  const base = hideSeekPoints(hp, sp);
  // G-23 ruling 241: the number is how many in 100 of the crowd the base beats; with no lever it
  // is paid as it is, under 50 or not
  const points = placeOf(card, 'hideseek', base);
  const expected = stepResult('hideseek', points, { play: { spot: rec.spot, seek: rec.seek, hide: Math.round(hide), seekScore: Math.round(seek), hidePoints: hp, seekPoints: sp } });
  expect(same(shown.result, expected), `the stored result to be the rules' own: stored ${JSON.stringify(shown.result)}, rules ${JSON.stringify(expected)}`);
  expect(shown.points === points, 'the points on the page to be the points stored');
  // G-23 D4: the big number is what the step paid into Hunch, captioned IN 100
  await resultSays(b, 'Hide and Seek', { points: shown.result.hunch });
  expect(Number(shown.hide) === Math.round(hide) && Number(shown.seek) === Math.round(seek), 'the two halves shown to be the rules\' halves');
  expect(shown.result.hands === 0 && shown.result.hunch === points, 'Hide and Seek to pay into Hunch');

  await b.press('next');
  await b.waitFor('document.querySelector("[data-screen]").dataset.screen === "pair"', 4000, 'Next to reach the next step');
  expect(b.errors.length === 0, 'no page errors, got: ' + b.errors.join('; '));
  return { base, points, yours, title };
}

const b = await launch();
try {
  const best = await play(b, 43, 'best');
  // G-23 ruling 233: the best play pays near the top, not near 55 as it did
  // G-23 ruling 241: and its number, how many in 100 it beats, is near the top too
  expect(best.base >= 70 && best.points >= 70, 'the best play to score 70 or more and beat 70 or more in 100, got ' + best.base + ', ' + best.points);
  // the worst play is under 50: it pays its number, where a bank paid 0 and a double lost it
  const worst = await play(b, 46, 'worst');
  expect(worst.base >= 0 && worst.base < 20 && worst.points < 20, 'the worst play to pay its number, got ' + worst.points);
  const other = await play(b, 45, 'best');
  expect(other.points >= 50, 'card 45 to pay its number');
  const big = await play(b, 44, 'biggest');
  expect(big.yours && !best.yours, 'one play behind the piece the most hid behind, and one not');
  console.log(`hideseek: four cards by finger and key, no lever; the best play paid ${best.points} ("${best.title}"), the worst ${worst.points}, card 45 ${other.points}, card 44 behind the biggest crowd ${big.points} ("${big.title}"); each stored result equals the rules worked out in Node, and the title says the shares the screen holds`);
} finally {
  await b.close();
  await vite.close();
}
