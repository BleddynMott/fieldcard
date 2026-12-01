// G-12: Pair played through by tap from Ready to Next, on several cards: the twin tapped on one
// and a wrong shape on others, the four disagreeing on three (they are shown, not offered: G-23 ruling 245, revised). Since
// G-20 (rulings 177, 178) Pair carries the one lever, after keep or switch: it stakes P, what
// finding the twin pays at your time, so bank pays P or 0 and double 2P or -P. The lever's four
// numbers are read off the page and checked against P worked out here by hand from the field.
// The twin, the four and the score are worked out here in Node from the rules (loaded through
// Vite, no browser), and the stored result must equal them: the screen asks and shows, it does
// not score.
import { expect, launch } from './cdp.mjs';
import { cardInPlace, nothingToRead, readyByKey, doubleTapStays, focusIsWhite, heard, leverAsks, paidSays, revealAfterStep, rulesServer, watchTimers } from './same.mjs';

const KEY = 'play-test-key';
const vite = await rulesServer('pair');
let b;
try {
  b = await launch();
  const P = await vite.ssrLoadModule('/src/lib/rules/for-pair.ts');
  const D = await vite.ssrLoadModule('/src/lib/rules/for-day.ts');
  const R = await vite.ssrLoadModule('/src/lib/rules/read.ts');

  // choose the plays: for each case, the first card where the four (for this test's key) fit it
  const wrongFor = (board) => board.shapes.findIndex((_, i) => i !== board.lit && i !== board.twin);
  const find = (want, used) => {
    for (let card = 20; card < 400; card++) {
      if (used.includes(card)) continue;
      const board = P.pairPickCard(card);
      const tap = want.twin ? board.twin : wrongFor(board);
      const offered = P.pairMeet(card, KEY).crowd !== tap;
      if (offered === want.offered) return card;
    }
    return null;
  };
  const cases = [
    { name: 'the twin, the four agree, banked', twin: true, offered: false, meet: null, waitMs: 2600, choice: 'bank' },
    { name: 'a wrong shape, the four disagree, carried on, doubled', twin: false, offered: true, meet: null, waitMs: 0, choice: 'double' },
    { name: 'a wrong shape, the four disagree, carried on, banked', twin: false, offered: true, meet: null, waitMs: 0, choice: 'bank' },
    { name: 'the twin, the four disagree, carried on, doubled', twin: true, offered: true, meet: null, waitMs: 600, choice: 'double' },
  ];
  const used = [];
  for (const c of cases) {
    c.card = find(c, used);
    if (c.card !== null) used.push(c.card);
  }
  expect(cases.slice(0, 3).every((c) => c.card !== null), 'a card for each of the first three cases');

  const out = (name) => b.eval(`document.querySelector('output').dataset.${name}`);
  const lines = [];
  // the key is set once, as a returning player's would be, so the four can be worked out here
  await b.goto(`${process.env.BASE}/?card=20&at=pair`);
  await b.eval(`localStorage.setItem('fieldcard:player-key', ${JSON.stringify(KEY)})`);

  for (const c of cases) {
    if (c.card === null) {
      lines.push(`not played: ${c.name} (no card under 400 fits)`);
      continue;
    }
    const board = P.pairPickCard(c.card);
    const tap = c.twin ? board.twin : wrongFor(board);
    await b.goto(`${process.env.BASE}/?card=${c.card}&at=pair`);
    await b.waitFor('document.querySelector("[data-screen]")?.dataset.screen === "pair"', 4000, 'Pair');
    expect((await out('key')) === KEY, 'the stored player key to be used');
    expect((await out('state')) === 'ready', 'Pair to open on Ready, shapes not yet shown');
    expect((await b.eval('document.querySelectorAll("[data-btn^=shape-]").length')) === 0, 'no cut-outs before Ready');
    await cardInPlace(b, 'Pair', 'PAIR', 6, ['Find the twin of', 'the ringed shape. Fast.']); // G-24 6a
    // Ready from a keyboard: the first cut-out takes the focus; nothing to read once open (review 1 of B2)
    await readyByKey(b, 'Pair', '[data-btn^=shape-]');
    await nothingToRead(b, 'Pair');
    await b.waitFor('document.querySelectorAll("[data-btn^=shape-]").length === 20', 4000, 'twenty cut-outs');
    expect((await b.eval('[...document.querySelectorAll("[data-btn^=shape-]")].findIndex((e) => e.hasAttribute("data-lit"))')) === board.lit, 'the lit shape to be the board\'s');
    // what is drawn is what the rules say each shape shows: its look, and that many beads
    const drawn = await b.eval('[...document.querySelectorAll("[data-look]")].map((e) => [e.dataset.look, e.querySelectorAll("[data-bead]").length])');
    const looks = board.shapes.map((s) => P.pairLook(s));
    expect(JSON.stringify(drawn) === JSON.stringify(looks.map((l) => [P.lookKey(l), l.beads])), 'each cut-out to be drawn as its look, beads counted: ' + JSON.stringify(drawn));
    expect(drawn.filter(([k]) => k === drawn[board.lit][0]).length === 2, 'only the twin to be drawn like the lit shape');
    // the lit shape is the question: a tap on it picks nothing, and Lock in stays shut
    await b.press('shape-' + board.lit);
    expect((await out('pick')) === '-1', 'a tap on the lit shape to pick nothing');
    await b.press('lock');
    expect((await out('state')) === 'play', 'Lock in to do nothing before a pick');
    if (c === cases[0]) await focusIsWhite(b, 'Pair', `[data-btn=shape-${tap}]`, '.reach');
    if (c.waitMs) await b.sleep(c.waitMs);
    await heard(b, 'Pair', ['lamp'], () => b.press('shape-' + tap)); // the pick clicks (G-19 part D)
    expect((await out('pick')) === String(tap), 'the tapped shape to be the pick');
    await b.press('lock');
    await b.waitFor('document.querySelector("output").dataset.state === "four"', 4000, 'the four');

    const meet = P.pairMeet(c.card, KEY);
    expect((await out('offered')) === String(c.offered), `keep or switch offered: ${c.offered}`);
    const rings = await b.eval('[...document.querySelectorAll("[data-ring]")].map((e) => [Number(e.dataset.ring), Number(e.dataset.cards)])');
    const tally = [...new Set(meet.four)].map((i) => [i, meet.four.filter((p) => p === i).length]);
    expect(JSON.stringify(rings) === JSON.stringify(tally), `the rings and cards to be the four's picks ${JSON.stringify(tally)}, got ${JSON.stringify(rings)}`);
    const said = await b.text();
    const t = P.fourTally(meet.four, tap);
    expect(t.others === 0 ? /All four chose \| yours\./.test(said) : t.others === 4 ? /All four chose \| another one\./.test(said) : said.includes(`${t.others} of 4 chose | another one.`), 'the title to be a fact from the four, got: ' + said.slice(0, 160));
    expect((await out('result')) === '', 'nothing stored before Carry on');
    // G-23 ruling 245 (revised): the four are shown, never offered; Carry on, double-tapped where
    // Next will be (G-18: Next is deaf for a moment)
    expect((await b.eval('!!document.querySelector("[data-btn=a]") || !!document.querySelector("[data-btn=b]")')) === false, 'no keep or switch: your own tap is your answer');
    await doubleTapStays(b, 284, 645, 'pair', 'Pair, Carry on');
    // the lever follows the four (G-20 ruling 178)
    await b.waitFor('document.querySelector("output").dataset.state !== "four"', 4000, 'the four to be left');
    expect((await out('state')) === 'lever', 'the lever straight after the four, got ' + (await out('state')));
    expect((await b.text()).includes('PAIR'), 'the lever to carry Pair\'s tag');
    await leverAsks(b, 'Pair', D.leverAsk('pair'));
    const odds = await b.eval(`['bank', 'double'].map((c) => [document.querySelector('[data-odds-right=' + c + ']')?.textContent, document.querySelector('[data-odds-wrong=' + c + ']')?.textContent])`);
    expect((await out('result')) === '', 'nothing stored before the lever is thrown');
    await watchTimers(b);
    if (c.choice === 'double') {
      // throw the lever by hand
      const from = await b.stagePoint(195, 474);
      const to = await b.stagePoint(287, 566);
      // past its catch the lever clicks, and thrown it sounds the steel lever and the bell (G-21 V10)
      await heard(b, 'Pair, Double', ['tick', 'double'], () => b.drag([from, [(from[0] + to[0]) / 2, from[1] + 20], to]));
    } else await heard(b, 'Pair, Bank', ['lever'], () => b.press('bank'));
    await b.waitFor('document.querySelector("output").dataset.state === "reveal"', 4000, 'the reveal');
    await revealAfterStep(b, 'Pair');

    // the stored result against the rules, from the play record alone
    const stored = JSON.parse(await out('result'));
    const play = stored.play;
    expect(play.blind === tap && play.choice === c.choice && play.offered === c.offered && play.kept === true, 'the play record to be what was played: ' + JSON.stringify(play));
    expect(JSON.stringify(play.four) === JSON.stringify(meet.four) && play.crowd === meet.crowd, 'the four and the crowd in the record to be the rules\' for this key');
    expect(Number.isInteger(play.ms) && play.ms >= c.waitMs && play.ms < c.waitMs + 4000, 'the time to run from the shapes showing to Lock in, got ' + play.ms);
    // G-23 ruling 245 (revised): the tap you locked in is the one scored, and pays no Hunch
    const twin = play.blind === board.twin;
    // P by hand: the share of the field's blind taps that finding the twin at this time beats,
    // a miss beaten, a slower tap beaten, a tie half (G-20 ruling 178)
    const field = P.pairField(c.card).ms;
    let beat = 0;
    for (const t of field) beat += t === null || t > play.ms ? 1 : t === play.ms ? 0.5 : 0;
    const raw = Math.round((beat / field.length) * 100);
    // G-23 rulings 241, 244: the lever stakes P's number, how many in 100 of the crowd P beats
    const stake = D.placeOf(c.card, 'pair', raw);
    const minus = (x) => (x < 0 ? `\u2212${-x}` : `${x}`);
    expect(JSON.stringify(odds) === JSON.stringify([[`${stake}`, 'WRONG 0'], [`${2 * stake}`, `WRONG ${minus(-stake)}`]]), `the lever to show bank ${stake} or 0, double ${2 * stake} or -${stake}, got ${JSON.stringify(odds)}`);
    const base = twin ? raw : 0;
    expect(base === P.pairPickScore(twin, play.ms, field), 'the base to be the rules\' score');
    const right = twin && base >= 50;
    // the pay written out by hand, not through the rules' functions
    const points = { 'bank:true': stake, 'bank:false': 0, 'double:true': 2 * stake, 'double:false': stake === 0 ? 0 : -stake }[`${c.choice}:${right}`];
    const dares = { 'bank:true': [0, 0], 'bank:false': [0, 0], 'double:true': [1, 1], 'double:false': [1, 0] }[`${c.choice}:${right}`];
    const hunch = 0;
    const want = D.stepResult('pair', points, { dares: { taken: dares[0], offered: 1, cameOff: dares[1] }, play });
    expect(JSON.stringify(stored) === JSON.stringify(want), `the stored result to be the rules' ${JSON.stringify({ ...want, play: undefined })}, got ${JSON.stringify({ ...stored, play: undefined })}`);
    expect(stored.hands === points, 'Hands to be what the lever paid');
    c.paid = { stake, base, right, points, old: twin ? stake : 0 }; // old: its number with no lever

    // the reveal shows that result, on the same screen: the big number is the stored Hands,
    // captioned by the lever (G-23 D4); no Hunch line
    await paidSays(b, 'Pair', { paid: stored.hands, base, caption: D.leverCaption(base, right, c.choice, 'pair'), choice: c.choice, right });
    expect(stored.hunch === hunch, 'no Hunch stored (G-23 ruling 245)');
    expect((await b.eval('document.querySelector("[data-truth]").dataset.truth')) === String(board.twin), 'the white ring to be on the twin');
    expect((await b.eval('document.querySelector("[data-mine]").dataset.mine')) === String(tap), 'your yellow light to be on your tap');
    const end = await b.text();
    expect(end.includes(`${P.pairFound(c.card)} in 100 found it.`), 'the fact line from the field');
    expect(!end.includes('Hunch '), 'no wording of the screen\'s own for the Hunch');
    expect(end.includes(twin ? 'Found in ' : 'Your tap missed.'), 'the line under the fact to say what your tap did');
    await b.press('next');
    await b.waitFor('document.querySelector("[data-screen]")?.dataset.screen === "interval"', 4000, 'Next to reach the interval after act II (G-18 FL3)');
    await b.sleep(450);
    await b.press('go-on');
    await b.waitFor('document.querySelector("[data-screen]")?.dataset.screen === "ink"', 4000, 'Go on to reach INK (act III since G-20)');
    lines.push(`card ${c.card}: ${c.name}: P ${c.paid.stake}, paid ${stored.hands} (was ${c.paid.old}), Hunch ${stored.hunch}`);
  }
  expect(b.errors.length === 0, 'no page errors, got: ' + b.errors.join('; '));
  console.log('pair: ' + lines.join('; '));
} finally {
  await b?.close();
  await vite.close();
}
