// G-12: Pair played through by tap from Ready to Next, on several cards: the twin tapped on one
// and a wrong shape on others, keep on one and switch on another where the four disagree. Pair
// offers no lever (G-18: one lever a day, on Sort since ruling 163), so the reveal follows keep or switch. The twin, the four and the score are worked out here in Node
// from the rules (loaded through Vite, no browser), and the stored result must equal them: the
// screen asks and shows, it does not score.
import { expect, launch } from './cdp.mjs';
import { doubleTapStays, focusIsWhite, heard, noLever, openingSays, paidSays, readyInPlace, rulesServer } from './same.mjs';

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
    { name: 'the twin, the four agree', twin: true, offered: false, meet: null, waitMs: 2600 },
    { name: 'a wrong shape, switch', twin: false, offered: true, meet: 'switch', waitMs: 0 },
    { name: 'a wrong shape, keep', twin: false, offered: true, meet: 'keep', waitMs: 0 },
    { name: 'the twin, the four disagree, keep', twin: true, offered: true, meet: 'keep', waitMs: 600 },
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
    await b.waitFor('document.querySelector("[data-screen]").dataset.screen === "pair"', 4000, 'Pair');
    expect((await out('key')) === KEY, 'the stored player key to be used');
    expect((await out('state')) === 'ready', 'Pair to open on Ready, shapes not yet shown');
    expect((await b.eval('document.querySelectorAll("[data-btn^=shape-]").length')) === 0, 'no cut-outs before Ready');
    await readyInPlace(b, 'Pair', 'One shadow is lit. Tap its twin.');
    await openingSays(b, 'Pair', 'PAIR', 6); // G-18 FL1
    await b.press('ready');
    await b.waitFor('document.querySelectorAll("[data-btn^=shape-]").length === 12', 4000, 'twelve cut-outs');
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
    expect((await out('result')) === '', 'nothing stored before keep or switch is settled');
    // Switch and Carry on are double-tapped where Next will be (G-18: Next is deaf for a moment)
    if (c.offered && c.meet !== 'switch') await b.press('a');
    else if (c.offered) await doubleTapStays(b, 284, 645, 'pair', 'Pair, Switch');
    else {
      expect((await b.eval('!!document.querySelector("[data-btn=a]")')) === false, 'no keep or switch when the four agree with you');
      await doubleTapStays(b, 284, 645, 'pair', 'Pair, Carry on');
    }
    // no lever: the reveal is the very next state
    await b.waitFor('document.querySelector("output").dataset.state !== "four"', 4000, 'the four to be left');
    expect((await out('state')) === 'reveal', 'the reveal straight after keep or switch, got ' + (await out('state')));
    await noLever(b, 'Pair');

    // the stored result against the rules, from the play record alone
    const stored = JSON.parse(await out('result'));
    const play = stored.play;
    expect(play.blind === tap && !('choice' in play) && stored.dares === undefined && play.offered === c.offered && play.kept === (c.meet !== 'switch'), 'the play record to be what was played, with no choice and no dare: ' + JSON.stringify(play));
    expect(JSON.stringify(play.four) === JSON.stringify(meet.four) && play.crowd === meet.crowd, 'the four and the crowd in the record to be the rules\' for this key');
    expect(Number.isInteger(play.ms) && play.ms >= c.waitMs && play.ms < c.waitMs + 4000, 'the time to run from the shapes showing to Lock in, got ' + play.ms);
    const twin = play.blind === board.twin;
    const base = P.pairPickScore(twin, play.ms, P.pairField(c.card).ms);
    const points = base; // with no lever the step pays its score as it is
    const hunch = R.meetHunch(play.blind, play.crowd, play.kept ? 'keep' : 'switch', board.twin, R.pickDistance);
    const want = D.stepResult('pair', points, { extraHunch: hunch, play });
    expect(JSON.stringify(stored) === JSON.stringify(want), `the stored result to be the rules' ${JSON.stringify({ ...want, play: undefined })}, got ${JSON.stringify({ ...stored, play: undefined })}`);
    expect(c.twin ? stored.hands === base && base > 0 : stored.hands === 0, 'Hands to be the blind tap\'s score');

    // the reveal shows that result, on the same screen
    // the big number is the stored Hands, captioned OF 100 as every step with no lever is;
    // keep or switch's Hunch, when it is not 0, is the one line under it (ruling 124)
    await paidSays(b, 'Pair', { paid: stored.hands, caption: D.PLAIN_CAPTION, choice: null, right: true, hunch });
    expect(stored.hunch === hunch, 'the stored Hunch to be keep or switch\'s');
    expect((await b.eval('document.querySelector("[data-truth]").dataset.truth')) === String(board.twin), 'the white ring to be on the twin');
    expect((await b.eval('document.querySelector("[data-mine]").dataset.mine')) === String(c.meet === 'switch' ? meet.crowd : tap), 'your yellow light to be on your final pick');
    const end = await b.text();
    expect(end.includes(`${P.pairFound(c.card)} in 100 found it.`), 'the fact line from the field');
    expect(!end.includes('Hunch '), 'no wording of the screen\'s own for the Hunch');
    expect(end.includes(c.twin ? 'Found in ' : 'Your tap missed.'), 'the line under the fact to say what your tap did');
    await b.press('next');
    await b.waitFor('document.querySelector("[data-screen]").dataset.screen === "interval"', 4000, 'Next to reach the interval after act II (G-18 FL3)');
    await b.sleep(450);
    await b.press('go-on');
    await b.waitFor('document.querySelector("[data-screen]").dataset.screen === "sort"', 4000, 'Go on to reach Sort');
    lines.push(`card ${c.card}: ${c.name} = ${stored.hands} Hands, ${stored.hunch} Hunch`);
  }
  expect(b.errors.length === 0, 'no page errors, got: ' + b.errors.join('; '));
  console.log('pair: ' + lines.join('; '));
} finally {
  await b?.close();
  await vite.close();
}
