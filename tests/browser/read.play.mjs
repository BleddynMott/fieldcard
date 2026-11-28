// G-14: the graph read, played by finger in all three forms. The form follows the card number:
// 43 and 46 are Draw, 44 is Select, 45 is Adjust. Each is played from its first state to Next,
// and its stored score is worked out again here in Node, from the stored `play` record and the
// signed rules alone (read.ts, fields.ts), to prove the screen did not compute it.
import { expect, launch } from './cdp.mjs';
import { focusIsWhite, heard, openingSays, readyInPlace, revealInPlace, rulesServer } from './same.mjs';

const BASE = process.env.BASE;
const vite = await rulesServer('read');
const b = await launch();
try {
  const R = await vite.ssrLoadModule('/src/lib/rules/read.ts');
  const F = await vite.ssrLoadModule('/src/lib/rules/fields.ts');
  const D = await vite.ssrLoadModule('/src/lib/rules/for-day.ts');
  const FR = await vite.ssrLoadModule('/src/lib/rules/for-read.ts');
  // the read is about Repeat's crowd: the longest round each cleared, NONE, 4, 6, 8, 10 (his ruling,
  // G-17; lamps in a row in G-18 ruling 162; rounds again since G-19 ruling 173)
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
    // the axis: five columns named as Repeat's rounds (G-19 ruling 173)
    const axisWords = await b.text();
    expect(axisWords.includes('LONGEST ROUND CLEARED IN REPEAT') && ['NONE', '4', '6', '8', '10'].every((w) => axisWords.includes(w)) && !axisWords.includes('LAMPS IN A ROW'), `${form}: the axis to name NONE, 4, 6, 8, 10`);
    expect(JSON.stringify(D.readAxis()) === JSON.stringify(['NONE', '4', '6', '8', '10']) && BINS === 5, 'five columns by the rules');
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
    // the share that cleared 6 or more, counted here from the crowd's longest runs
    const longest = (await vite.ssrLoadModule('/src/lib/crowd.ts')).crowdFor(await cardNow()).players.map((p) => p.results.repeat.longest);
    const f = (longest.filter((l) => l >= 6).length / longest.length) * 100;
    expect(words.includes(`${Math.round(f)}% cleared`) && words.includes('6 lamps or more.'), 'the fact line to be the crowd counted by hand: ' + Math.round(f) + '% cleared 6 lamps or more');
    return { points, play };
  };
  const next = async () => {
    await b.press('next');
    await b.waitFor('document.querySelector("[data-screen]").dataset.screen === "find"', 4000, 'Next to reach the next step');
  };
  const disabled = () => b.eval('document.querySelector("[data-btn=done]").getAttribute("aria-disabled")');

  // ---- Draw, on two cards: a stroke by drag, Done, Next ----
  const hills = {
    // one point in each of the five columns (64 apart from 67), deepest in the middle one
    43: [[70, 270], [131, 330], [195, 520], [259, 330], [330, 262]],
    46: [[340, 300], [259, 380], [195, 560], [131, 420], [60, 264]], // right to left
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
    await heard(b, 'Draw', ['tick'], () => b.drag(pts)); // a tick for each column the line reaches
    expect((await disabled()) === 'false', 'Done to come on once a line is drawn');
    await b.tapStage(60, 560); // a stray touch starts a new line: it is not scored with the last one
    expect((await disabled()) === 'true', 'a stray touch to clear the line, so it is never scored with it');
    await b.drag(pts);
    expect((await disabled()) === 'false', 'Done to come on again once the line is redrawn');
    expect(await b.eval('!!document.querySelector("[data-line=you]")'), 'your line to be drawn');
    // D2 (G-18): faint cards under the line, one per row it reaches in each column
    // each faint card counted in the column it stands in, by its middle on the page
    const faint = await b.eval(`(() => { const g = document.querySelector("[data-faint]"); if (!g) return null; const xs = Array.from({ length: ${BINS} }, (_, k) => 195 + (k - (${BINS} - 1) / 2) * 64); const per = xs.map(() => 0); const rects = [...g.querySelectorAll("rect")].filter((_, i) => i % 2 === 1); for (const r of rects) { const mid = Number(r.getAttribute("x")) + Number(r.getAttribute("width")) / 2; const c = xs.findIndex((x) => Math.abs(x - mid) < 6); if (c >= 0) per[c]++; else per.push(-1); } return { said: g.dataset.faint, cards: rects.length, per }; })()`);
    expect(faint && faint.cards > 0, 'faint cards to rise under the line while drawing, got ' + JSON.stringify(faint));
    await b.press('done');
    const { points, play } = await stored();
    const wantFaint = FR.drawnCards(FR.drawnHeights(play.stroke, BINS), 9);
    expect(faint.said === wantFaint.join(' ') && faint.per.join(' ') === wantFaint.join(' '), `the faint cards in each column to be drawnCards of the stored stroke (${wantFaint.join(' ')}), got ${JSON.stringify(faint)}`);
    expect(!(await b.eval('!!document.querySelector("[data-faint]")')), 'the faint cards to go on the reveal, where the real ones rise');
    expect(play.form === 'draw' && Array.isArray(play.stroke) && play.stroke.length === BINS, 'the stroke to be stored, a point a column, got ' + JSON.stringify(play).slice(0, 120));
    const deepest = play.stroke.reduce((a, p) => (p.y > a.y ? p : a));
    const want = 2; // the column under x = 195 (five columns, 64 apart, from 67: the middle one, 6)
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
      await heard(b, 'Select', ['lamp'], () => b.press(tier));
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

  // ---- Adjust: slide the lamp by drag, Done; once into place and once two columns further (clamped at the end of the rail) ----
  {
    const card = 45;
    const A = D.readAdjust(); // the slide reaches 2 either way on five columns (G-19 ruling 173)
    expect(A.maxShift === 2, 'Adjust to slide 2 either way on five columns, got ' + A.maxShift);
    const shift = R.adjustShift(card, A);
    for (const slide of [-shift, Math.max(-2, Math.min(2, -shift - Math.sign(shift) * 2))]) {
      await open(card, 'adjust');
      if (slide === -shift) await focusIsWhite(b, 'Adjust', '[data-knob]', '[data-knob]');
      // taken hold of off its middle: the lamp must not jump, only follow
      const from = await b.stagePoint(195 + 20, 582);
      const mid = await b.stagePoint(195 + 20 + slide * 22, 580);
      const to = await b.stagePoint(195 + 20 + slide * 45, 582);
      if (slide !== 0) await heard(b, 'Adjust', ['tick'], () => b.drag([from, mid, to])); // a tick a column
      else await b.drag([from, mid, to]);
      expect((await b.eval('document.querySelector("[data-knob]").getAttribute("aria-valuenow")')) === String(slide), `the lamp to stand at ${slide}`);
      await b.press('done');
      const { points, play } = await stored();
      expect(play.form === 'adjust' && play.shift === shift && play.slide === slide, 'the slide to be stored, got ' + JSON.stringify(play));
      const again = Math.round(R.adjustScore(R.adjustShift(card, A), play.slide)); // the signed range scores (ruling 176)
      expect(points === again, `Adjust sliding ${slide}: stored ${points}, the rules say ${again}`);
      if (slide === -shift) expect(points === 100, 'sliding back by the shift to score 100');
      scores.push(`${card} adjust ${slide} ${points}`);
      await next();
    }
    // the arrows step it a seat at a time, and stop at the end of the rail
    await open(card, 'adjust');
    for (let k = 0; k < 2; k++) await b.press('right');
    expect((await b.eval('document.querySelector("[data-knob]").getAttribute("aria-valuenow")')) === '2', 'two taps on the arrow to slide two columns');
    expect(!(await b.eval('!!document.querySelector("[data-btn=right]")')), 'no arrow past the end of the rail');
  }

  expect(b.errors.length === 0, 'no page errors, got: ' + b.errors.join('; '));
  console.log('read: three forms played to Next; every stored score equals the signed rules (' + scores.join(', ') + ')');
} finally {
  await b.close();
  await vite.close();
}
