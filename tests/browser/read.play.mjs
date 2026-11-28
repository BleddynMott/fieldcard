// G-14: the graph read, played by finger in all three forms. The form follows the card number:
// 43 and 46 are Draw, 44 is Select, 45 is Adjust. Each is played from its first state to Next,
// and its stored score is worked out again here in Node, from the stored `play` record and the
// signed rules alone (read.ts, fields.ts), to prove the screen did not compute it.
import { expect, launch } from './cdp.mjs';
import { focusIsWhite, openingSays, readyInPlace, revealInPlace, rulesServer } from './same.mjs';

const BASE = process.env.BASE;
const vite = await rulesServer('read');
const b = await launch();
try {
  const R = await vite.ssrLoadModule('/src/lib/rules/read.ts');
  const F = await vite.ssrLoadModule('/src/lib/rules/fields.ts');
  const D = await vite.ssrLoadModule('/src/lib/rules/for-day.ts');
  const FR = await vite.ssrLoadModule('/src/lib/rules/for-read.ts');
  // the read is about Repeat's crowd: how many lamps in a row each got (his ruling, G-17; lamps since G-18 ruling 162)
  const realOf = (card) => D.readPile(card);
  const BINS = D.readBins();

  const cardNow = async () => Number(new URL(await b.eval('location.href')).searchParams.get('card'));
  const out = (name) => b.eval(`document.querySelector('output[data-read]').dataset.${name}`);
  const open = async (card, form) => {
    await b.goto(`${BASE}/?card=${card}&at=read`);
    await b.waitFor('document.querySelector("[data-screen]").dataset.screen === "read"', 4000, 'the graph read');
    expect(D.readForm(card) === form, `card ${card} to be ${form} by the rule`);
    expect((await out('read')) === form, `card ${card} to show ${form}, got ${await out('read')}`);
    // G-18 FL1: it opens on its sign with Ready, the form not yet shown, nothing started
    expect((await out('state')) === 'ready' && (await out('started')) === 'false', 'the read to open on Ready, unstarted');
    await openingSays(b, 'The graph read', 'GRAPH', 8);
    const lines = { draw: 'Draw how far everyone got in Repeat.', select: 'Pick the real crowd from Repeat.', adjust: 'Slide Repeat\u2019s crowd into place.' };
    await readyInPlace(b, 'The graph read', lines[form]);
    if (form === 'adjust') {
      // a double tap on Ready: its second tap lands where Adjust's Done will be, and must not press it
      const [x, y] = await b.stagePoint(195, 655);
      await b.tapAt(x, y);
      await b.sleep(80);
      await b.tapAt(x, y);
      await b.sleep(300);
      expect((await out('state')) === 'play', 'a double tap on Ready not to press Done on Adjust');
    } else await b.press('ready');
    await b.waitFor('document.querySelector("output[data-read]").dataset.state === "play"', 3000, 'the form after Ready');
    await b.sleep(450); // the form takes no finger for a beat after Ready (App's hold)
    // Select and Adjust show the day's puzzle as Ready is pressed, so they count as started then;
    // Draw shows dark seats, so it starts at the first touch (ruling 122)
    expect((await out('started')) === String(form !== 'draw'), `${form} to ${form === 'draw' ? 'wait for the first touch' : 'count as started when shown'}, got started ${await out('started')}`);
  };
  const stored = async () => {
    await b.waitFor('document.querySelector("output[data-read]").dataset.state === "reveal"', 4000, 'the reveal');
    const points = Number(await out('points'));
    const play = JSON.parse(await out('play'));
    const shown = (await revealInPlace(b, 'The graph read')).number;
    expect(shown === String(points), `the reveal to show the stored ${points}, got ${shown}`);
    const words = await b.text();
    const f = D.readPile(await cardNow()).slice(D.readBins() / 2).reduce((a, x) => a + x, 0);
    expect(words.includes(`${Math.round(f)}% got`) && words.includes(`${D.readBins() / 2} lamps or more.`), 'the fact line to be the pile summed by hand: ' + Math.round(f) + '% got ' + D.readBins() / 2 + ' lamps or more');
    return { points, play };
  };
  const next = async () => {
    await b.press('next');
    await b.waitFor('document.querySelector("[data-screen]").dataset.screen === "find"', 4000, 'Next to reach the next step');
  };
  const disabled = () => b.eval('document.querySelector("[data-btn=done]").getAttribute("aria-disabled")');

  // ---- Draw, on two cards: a stroke by drag, Done, Next ----
  const hills = {
    43: [[70, 270], [120, 330], [160, 470], [190, 520], [215, 430], [250, 330], [300, 280], [340, 262]],
    46: [[340, 300], [280, 380], [230, 500], [200, 560], [150, 420], [100, 300], [50, 264]], // right to left
  };
  const scores = [];
  for (const card of [43, 46]) {
    await open(card, 'draw');
    expect((await disabled()) === 'true', 'Done to be off before a line is drawn');
    await b.tapStage(195, 400); // one touch is one point: not a drawing yet
    expect((await out('started')) === 'true', 'Draw to count as started at the first touch');
    expect((await disabled()) === 'true', 'Done to stay off after a single touch');
    const pts = [];
    for (const [x, y] of hills[card]) pts.push(await b.stagePoint(x, y));
    await b.drag(pts);
    expect((await disabled()) === 'false', 'Done to come on once a line is drawn');
    await b.tapStage(60, 560); // a stray touch starts a new line: it is not scored with the last one
    expect((await disabled()) === 'true', 'a stray touch to clear the line, so it is never scored with it');
    await b.drag(pts);
    expect((await disabled()) === 'false', 'Done to come on again once the line is redrawn');
    expect(await b.eval('!!document.querySelector("[data-line=you]")'), 'your line to be drawn');
    // D2 (G-18): faint cards under the line, one per row it reaches in each column
    // each faint card counted in the column it stands in, by its middle on the page
    const faint = await b.eval(`(() => { const g = document.querySelector("[data-faint]"); if (!g) return null; const xs = Array.from({ length: ${BINS} }, (_, k) => 195 + (k - (${BINS} - 1) / 2) * 36); const per = xs.map(() => 0); const rects = [...g.querySelectorAll("rect")].filter((_, i) => i % 2 === 1); for (const r of rects) { const mid = Number(r.getAttribute("x")) + Number(r.getAttribute("width")) / 2; const c = xs.findIndex((x) => Math.abs(x - mid) < 6); if (c >= 0) per[c]++; else per.push(-1); } return { said: g.dataset.faint, cards: rects.length, per }; })()`);
    expect(faint && faint.cards > 0, 'faint cards to rise under the line while drawing, got ' + JSON.stringify(faint));
    await b.press('done');
    const { points, play } = await stored();
    const wantFaint = FR.drawnCards(FR.drawnHeights(play.stroke, BINS), 9);
    expect(faint.said === wantFaint.join(' ') && faint.per.join(' ') === wantFaint.join(' '), `the faint cards in each column to be drawnCards of the stored stroke (${wantFaint.join(' ')}), got ${JSON.stringify(faint)}`);
    expect(!(await b.eval('!!document.querySelector("[data-faint]")')), 'the faint cards to go on the reveal, where the real ones rise');
    expect(play.form === 'draw' && Array.isArray(play.stroke) && play.stroke.length >= 8, 'the stroke to be stored, a point a column, got ' + JSON.stringify(play).slice(0, 120));
    const deepest = play.stroke.reduce((a, p) => (p.y > a.y ? p : a));
    const want = card === 43 ? 4 : 5; // the columns under x = 190 and x = 200 (ten columns, 36 apart, from 33)
    expect(Math.floor(deepest.x * BINS) === want, `the line's deepest point to be in column ${want}, got ${Math.floor(deepest.x * BINS)}`);
    const mine = R.strokeToBins(play.stroke, BINS);
    const everyone = D.readDrawings(card);
    const again = Math.round(R.drawResult(mine, realOf(card), everyone).score);
    expect(points === again, `Draw on card ${card}: stored ${points}, the rules say ${again}`);
    expect(await b.eval('!!document.querySelector("[data-line=everyone]")'), "everyone's average drawing on the reveal");
    scores.push(`${card} draw ${points}`);
    await next();
  }

  // ---- Select: tap a crowd, change your mind, confirm; once right and once wrong ----
  {
    const card = 44;
    const realSide = R.selectPiles(card, realOf(card)).realSide;
    for (const tier of ['up', 'down']) {
      await open(card, 'select');
      expect(!(await b.eval('!!document.querySelector("[data-btn=done]")')), 'no button before a crowd is picked');
      if (tier === 'up') await focusIsWhite(b, 'Select', '[data-btn=up]', 'rect');
      await b.press(tier === 'up' ? 'down' : 'up');
      await b.press(tier);
      expect((await b.eval('document.querySelector("[data-picked]").dataset.picked')) === tier, `the ${tier} crowd to be lit after changing to it`);
      await b.press('done');
      const { points, play } = await stored();
      expect(play.form === 'select' && play.picked === tier && play.side === (tier === 'up' ? 'left' : 'right'), 'the pick to be stored, got ' + JSON.stringify(play));
      const again = D.selectScore(play.side === realSide);
      expect(points === again, `Select picking ${tier}: stored ${points}, the rules say ${again}`);
      expect((await b.eval('document.querySelector("[data-real]").dataset.real')) === (realSide === 'left' ? 'up' : 'down'), "the truth's frame to be on the real crowd");
      scores.push(`${card} select ${tier} ${points}`);
      await next();
    }
  }

  // ---- Adjust: slide the lamp by drag, Done; once into place and once two seats past it ----
  {
    const card = 45;
    const shift = R.adjustShift(card);
    for (const slide of [-shift, Math.max(-3, Math.min(3, -shift - Math.sign(shift) * 2))]) {
      await open(card, 'adjust');
      if (slide === -shift) await focusIsWhite(b, 'Adjust', '[data-knob]', '[data-knob]');
      // taken hold of off its middle: the lamp must not jump, only follow
      const from = await b.stagePoint(195 + 20, 582);
      const mid = await b.stagePoint(195 + 20 + slide * 22, 580);
      const to = await b.stagePoint(195 + 20 + slide * 45, 582);
      await b.drag([from, mid, to]);
      expect((await b.eval('document.querySelector("[data-knob]").getAttribute("aria-valuenow")')) === String(slide), `the lamp to stand at ${slide}`);
      await b.press('done');
      const { points, play } = await stored();
      expect(play.form === 'adjust' && play.shift === shift && play.slide === slide, 'the slide to be stored, got ' + JSON.stringify(play));
      const again = Math.round(R.adjustScore(R.adjustShift(card), play.slide));
      expect(points === again, `Adjust sliding ${slide}: stored ${points}, the rules say ${again}`);
      if (slide === -shift) expect(points === 100, 'sliding back by the shift to score 100');
      scores.push(`${card} adjust ${slide} ${points}`);
      await next();
    }
    // the arrows step it a seat at a time, and stop at the end of the rail
    await open(card, 'adjust');
    for (let k = 0; k < 3; k++) await b.press('right');
    expect((await b.eval('document.querySelector("[data-knob]").getAttribute("aria-valuenow")')) === '3', 'three taps on the arrow to slide three seats');
    expect(!(await b.eval('!!document.querySelector("[data-btn=right]")')), 'no arrow past the end of the rail');
  }

  expect(b.errors.length === 0, 'no page errors, got: ' + b.errors.join('; '));
  console.log('read: three forms played to Next; every stored score equals the signed rules (' + scores.join(', ') + ')');
} finally {
  await b.close();
  await vite.close();
}
