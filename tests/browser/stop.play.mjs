// G-07: Stop on the open track, played by tap from its first state to Next, one go since G-20
// (ruling 180; it was three): card 43 peeking,
// card 44 blind, card 1 where no peek is offered. Taps land at arbitrary moments (any place is a
// valid stop). The result the screen handed over is read from the page, and its points are
// recomputed here in Node, by the rules' own functions, from the stored play record: the screen
// did not make the score. The rules are TypeScript, so Vite loads them (no browser involved).
import { expect, launch } from './cdp.mjs';
import { focusIsWhite, heard, revealInPlace, rulesServer } from './same.mjs';

const vite = await rulesServer('stop');
let b;
const state = (s) => `document.querySelector('[data-state]')?.dataset.state === '${s}'`;
const data = () => b.eval(`(() => { const d = document.querySelector('[data-state]'); return d ? { ...d.dataset } : null; })()`);

try {
  b = await launch();
  const { openStopPoints, peekField, simPeekLine, stopFields } = await vite.ssrLoadModule('/src/lib/rules/for-stop.ts');
  const { goScores, crowdedThird, stopColumn } = await vite.ssrLoadModule('/src/lib/rules/for-stop-reveal.ts');
  const { fieldsFor } = await vite.ssrLoadModule('/src/lib/rules/fields.ts');
  const { values } = await vite.ssrLoadModule('/src/lib/rules/field.ts');
  const { stopParams } = await vite.ssrLoadModule('/src/lib/config.ts');
  expect(stopParams().goes === 1, 'Stop to be one go (G-20 ruling 180)');

  async function play(card, mode) {
    await b.goto(`${process.env.BASE}/?card=${card}&at=stop`);
    await b.waitFor('document.querySelector("[data-screen]").dataset.screen === "stop"', 4000, 'Stop');
    // G-18 S1: every card opens on the sign, the light running once, the line by the thumb and
    // eight footlights with Stop's marked (nothing played yet, so the rest are to come)
    await b.waitFor(state('intro'), 4000, 'the intro');
    const sign = await b.eval(`(() => { const s = document.querySelector('[data-sign]'); return s ? s.dataset.sign + '|' + s.dataset.signSub : null; })()`);
    expect(sign === 'STOP|ACT I · 1 OF 3', `the sign to say STOP, ACT I · 1 OF 3, got ${sign}`);
    expect((await b.eval(`document.querySelector('[data-line]')?.textContent`)) === 'Stop the light over empty seats.', 'one line above the thumb');
    expect((await b.eval(`document.querySelector('[data-foot-rail]')?.dataset.footRail`)) === 'at to to to to to to to', 'eight footlights, Stop\'s marked');
    expect(!(await b.text()).includes('Peek'), 'no peek asked before the first tap');
    if (mode === 'none') {
      expect(peekField(card) === null, `card ${card} to have no yesterday`);
    } else {
      await b.tapStage(195, 400);
      await b.waitFor(state('offer'), 4000, `card ${card}: the offer after the first tap`);
      const offer = await b.text();
      expect(offer.includes('See where everyone') && offer.includes('Play blind') && offer.includes('Peek'), 'the offer and its two buttons');
      // the offer's cards are an even stand-in with no YESTERDAY over them, so nothing of yesterday
      // shows before it is answered and nothing claims to (ruling 167)
      const cards = (await b.eval(`document.querySelector('[data-state=offer]').dataset.cards`)).split(' ');
      expect(cards.length === 13 && new Set(cards).size === 1, 'the offer\'s cards to be an even stand-in, got ' + cards.join(' '));
      expect(!offer.includes('YESTERDAY'), 'no YESTERDAY over the stand-in');
      // the tap that brought the offer up must not answer it, though it lands where its buttons are
      const [x, y] = await b.stagePoint(106, 635);
      await b.tapAt(x, y);
      expect(await b.eval(state('offer')), 'a tap on the heels of the first not to answer the offer');
      await b.sleep(450);
      // answered by a double tap: its second tap lands on the play and must not start go 1
      const [bx, by] = await b.stagePoint(mode === 'peek' ? 284 : 106, 635);
      await b.tapAt(bx, by);
      await b.sleep(60);
      await b.tapAt(bx, by);
      await b.waitFor(state('ready'), 4000, 'play, after the offer');
      await b.sleep(150);
      expect(await b.eval(state('ready')), 'a double tap on the offer\'s button to leave go 1 waiting');
      await b.sleep(400);
    }
    expect((await b.text()).includes('YESTERDAY') === (mode === 'peek'), `YESTERDAY to show only having peeked (${mode})`);

    expect((await b.text()).includes('Tap to start'), 'Stop to start on a tap anywhere (ruling 122)');
    expect((await b.text()).includes('ONE GO') && !/GO 1 OF|GOES/.test(await b.text()), 'the call to say ONE GO, not a count of goes');
    if (mode === 'none') await focusIsWhite(b, 'Stop', '[data-btn=tap]', 'text.call:not([filter])', 'fill');
    if (mode === 'blind') {
      // a click with no finger behind it, as a screen reader sends, starts the light too
      await b.eval(`document.querySelector('[data-btn="tap"]').dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 0 })) && true`);
    } else {
      // the first tap starts the light; a second tap on its heels is the same tap, not a stop
      const [x, y] = await b.stagePoint(195, 640);
      await b.tapAt(x, y);
      await b.tapAt(x, y);
      expect(await b.eval(state('running')), 'a double tap on start to leave go 1 running');
    }
    await b.waitFor(`${state('running')} && document.querySelector('[data-state]').dataset.go === '1'`, 8000, 'the go to run');
    expect((await b.eval('document.documentElement.dataset.house')) === 'play', 'the house to drop away once the play begins (G-21 A6)');
    await b.sleep(300 + Math.floor(Math.random() * 600));
    // the stop clicks on the tap itself (G-19 part D), and with one go it also sounds the result
    await heard(b, 'Stop', ['lamp', 'crowd'], () => b.press('tap'));
    await b.press('tap'); // a tap while the bulb rests is not a second stop
    expect(await b.eval(state('between')), 'the bulb to rest where it stopped');
    expect((await b.text()).includes('YESTERDAY') === (mode === 'peek'), 'yesterday to stay up for the go only having peeked');
    await b.waitFor(state('reveal'), 8000, 'the reveal');
    expect((await b.eval('document.documentElement.dataset.house')) === 'reveal', 'the house to swell on the result (G-21 A6)');

    const d = await data();
    const places = JSON.parse(d.places);
    const points = Number(d.points);
    const peeked = d.peeked === 'true';
    expect(places.length === 1 && places.every((x) => x >= 0 && x <= 1), 'one place on the track, got ' + d.places);
    expect(peeked === (mode === 'peek'), `peeked to be stored as ${mode === 'peek'}`);

    // the score is the rules': recomputed here from the play record
    const fields = stopFields(card);
    const want = openStopPoints(places, fields);
    expect(points === want, `card ${card}: stored ${points} to equal openStopPoints ${want} for ${d.places}`);
    const shown = await b.eval('[...document.querySelectorAll("[data-go-score]")].map((t) => t.dataset.goScore)');
    const each = goScores(places, fields).map(String);
    expect(JSON.stringify(shown) === JSON.stringify(each), `each go's number: ${shown} against ${each}`);
    const over = await b.eval('[...document.querySelectorAll("[data-go-score]")].map((t) => [Number(t.dataset.col), Number(t.getAttribute("x"))])');
    places.forEach((x, i) => expect(over[i][0] === stopColumn(x) && over[i][1] === 33 + 27 * stopColumn(x), `go ${i + 1}'s number to stand over bulb ${stopColumn(x)}`));
    expect((await revealInPlace(b, 'Stop')).number === String(points), 'the big number to be the stored points');

    const text = await b.text();
    expect(text.includes('OF 100 · SIMULATED CROWD'), 'the caption under the score');
    const fact = crowdedThird(fields);
    expect(text.includes(`${fact.share}% stopped | ${fact.third === 'middle' ? 'in the middle.' : `on the ${fact.third}.`}`), `the fact line: ${fact.share}% ${fact.third}`);
    const line = simPeekLine(card, { peeked, points });
    if (line) expect(text.includes(`Peekers scored ${line.peekers} today. The rest, ${line.rest}.`), 'the peekers line');
    else expect(!text.includes('Peekers'), 'no peekers line when the rules give none');
    expect(mode !== 'none' || line === null, 'card 1 to have no peekers line');
    expect(!text.includes('YESTERDAY'), 'the reveal to show today, not yesterday');

    await b.press('next');
    await b.waitFor('document.querySelector("[data-screen]").dataset.screen === "count"', 4000, 'the card to move on to Count');
    expect((await b.eval('document.documentElement.dataset.house')) === 'rest', 'the house back at rest on the next game\'s opening (G-21 A6)');
    return { points, columns: places.map((x) => stopColumn(x)) };
  }

  const a = await play(43, 'peek');
  const c = await play(44, 'blind');
  const e = await play(1, 'none');
  expect(b.errors.length === 0, 'no page errors, got: ' + b.errors.join('; '));
  console.log(`stop: one go by tap on cards 43 (peeked, ${a.points}), 44 (blind, ${c.points}) and 1 (no offer, ${e.points}); stored points equal openStopPoints recomputed in Node`);
} finally {
  await b?.close();
  await vite.close();
}
