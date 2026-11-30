// G-07: Stop on the open track, played by tap from its first state to Next, one go since G-20
// (ruling 180; it was three). Since G-24 it opens on the card over the closed curtains; Ready
// opens them; the look at the test 100 is offered; then the light starts by itself (ruling 265):
// card 43 peeking,
// card 44 blind, card 1 where no peek is offered. Taps land at arbitrary moments (any place is a
// valid stop). The result the screen handed over is read from the page, and its points are
// recomputed here in Node, by the rules' own functions, from the stored play record: the screen
// did not make the score. The rules are TypeScript, so Vite loads them (no browser involved).
import { expect, launch } from './cdp.mjs';
import { focusIsWhite, heard, resultSays, rulesServer, tagBehind } from './same.mjs';

const vite = await rulesServer('stop');
let b;
const state = (s) => `document.querySelector('[data-state]')?.dataset.state === '${s}'`;
const data = () => b.eval(`(() => { const d = document.querySelector('[data-state]'); return d ? { ...d.dataset } : null; })()`);

try {
  b = await launch();
  const { openStopPoints, peekField, stopFields } = await vite.ssrLoadModule('/src/lib/rules/for-stop.ts');
  const { placeOf } = await vite.ssrLoadModule('/src/lib/rules/for-day.ts');
  const { stopColumn } = await vite.ssrLoadModule('/src/lib/rules/for-stop-reveal.ts');
  const { fieldsFor } = await vite.ssrLoadModule('/src/lib/rules/fields.ts');
  const { values } = await vite.ssrLoadModule('/src/lib/rules/field.ts');
  const { stopParams } = await vite.ssrLoadModule('/src/lib/config.ts');
  expect(stopParams().goes === 1, 'Stop to be one go (G-20 ruling 180)');

  async function play(card, mode) {
    await b.goto(`${process.env.BASE}/?card=${card}&at=stop`);
    // the page may not have drawn yet right after goto (review 1: a load race read null)
    await b.waitFor('document.querySelector("[data-screen]")?.dataset.screen === "stop"', 4000, 'Stop');
    // G-24 X1 and 1b: every card opens on the card over the closed curtains: the sign (GAME 1 OF 7),
    // the picture, his line, Ready; the footlights under it with Stop's marked
    await b.waitFor(state('card'), 4000, 'the card');
    const sign = await b.eval(`(() => { const s = document.querySelector('[data-sign]'); return s ? s.dataset.sign + '|' + s.dataset.signSub : null; })()`);
    expect(sign === 'STOP|GAME 1 OF 7', `the sign to say STOP, GAME 1 OF 7, got ${sign}`);
    const lines = await b.eval(`[...document.querySelectorAll('[data-line]')].map((t) => t.textContent)`);
    expect(JSON.stringify(lines) === JSON.stringify(['Stop the light where the', 'fewest of the test 100 stopped.']), 'his line on the card (G-24 1b), got ' + JSON.stringify(lines));
    expect((await b.eval(`document.querySelector('[data-foot-rail]')?.dataset.footRail`)) === 'at to to to to to to', 'seven footlights, Stop\'s marked');
    expect((await b.eval('document.querySelectorAll("[data-curtain=closed] [data-picture] [data-example]").length')) === 1, 'a picture on the card');
    expect(!(await b.text()).includes('Show me'), 'no look offered before Ready');
    // ruling 273: behind the curtains, the screen Stop opens on: its tag, and with a look to offer
    // the offer's even stand-in under its overlay, so neither snaps in as the curtains open
    await tagBehind(b, 'Stop', 'STOP');
    // what is drawn, read from the drawing (review 2, J): the overlay's opacity, the shade's top, the piles
    // the piles as House drew them (its own data-counts, not a copy; review 3)
    const drawn = (sel) => `(() => { const g = document.querySelector('${sel}'); const o = g.querySelector(':scope > rect[height="468"]'); const sh = g.querySelector(':scope > rect[fill="url(#fc-shade)"]'); const h = g.querySelector(':scope > g[data-counts]'); return { overlay: o ? getComputedStyle(o).opacity : null, shade: sh ? sh.getAttribute('y') : null, cards: h ? h.dataset.counts : null }; })()`;
    const behind = await b.eval(drawn('[data-state=card]'));
    expect(behind.shade !== null && behind.cards !== null, `the shade and the house found behind the curtains, got ${JSON.stringify(behind)}`);
    expect((behind.overlay !== null) === (mode !== 'none'), `the offer's overlay behind the curtains only when a look is offered, got ${JSON.stringify(behind)}`);
    // the curtains take every touch: what is under a finger on the stage is the curtain card's (review 1)
    const [cx, cy] = await b.stagePoint(195, 400);
    expect(await b.eval(`!!document.elementFromPoint(${cx}, ${cy})?.closest('[data-curtain]')`), 'the curtains to be what a finger meets');
    await b.tapAt(cx, cy);
    await b.sleep(200);
    expect(await b.eval(state('card')), 'a tap on the closed curtains to do nothing');
    // on cards 44 and 1 the whole go is played from a keyboard: Ready, the offer's No, and the stop
    // by Enter on whatever has the focus (reviews 1 and 2)
    const byKey = mode !== 'peek';
    const enter = () => b.eval('(document.activeElement.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })), true)');
    const readyByKey = () => b.eval('(() => { const r = document.querySelector("[data-btn=ready]"); r.focus(); r.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })); return true; })()');
    await heard(b, 'Stop', ['press', 'curtain'], () => (byKey ? readyByKey() : b.press('ready')));
    if (mode === 'none') {
      expect(peekField(card) === null, `card ${card} to have no yesterday`);
      // with no look, behind the curtains is the play screen: no overlay, the same shade (review 2, J)
      await b.waitFor(`${state('ready')} || ${state('running')}`, 4000, `card ${card}: the play once the curtains are open`);
      const play = await b.eval(drawn('[data-state=ready], [data-state=running]'));
      expect(JSON.stringify(play) === JSON.stringify(behind), `behind the curtains to be the play screen, got ${JSON.stringify(behind)} then ${JSON.stringify(play)}`);
    } else {
      await b.waitFor(state('offer'), 4000, `card ${card}: the offer once the curtains are open`);
      if (byKey) await b.waitFor('document.activeElement?.dataset?.btn === "a"', 2000, 'a keyboard\'s focus on the offer\'s first button');
      const offer = await b.text();
      expect(offer.includes("See where yesterday's test 100 stopped?") && offer.includes('No') && offer.includes('Show me'), 'the offer and its two buttons (G-24 1b′)');
      // the offer's cards are an even stand-in with no label over them, so nothing of the test 100
      // shows before it is answered and nothing claims to (ruling 167)
      // ruling 273: what was behind the curtains is the offer's own screen: the same seats, overlay and shade
      const offerDrawn = await b.eval(drawn('[data-state=offer]'));
      expect(JSON.stringify(offerDrawn) === JSON.stringify(behind), `behind the curtains to be the offer's screen, got ${JSON.stringify(behind)} then ${JSON.stringify(offerDrawn)}`);
      const cards = (await b.eval(`document.querySelector('[data-state=offer]').dataset.cards`)).split(' ');
      expect(cards.length === 13 && new Set(cards).size === 1, 'the offer\'s cards to be an even stand-in, got ' + cards.join(' '));
      expect(!offer.includes('THE TEST 100') && !offer.includes('YESTERDAY'), 'no label over the stand-in');
      // a tap on the heels of Ready must not answer it, though it lands where its buttons are
      const [x, y] = await b.stagePoint(106, 635);
      await b.tapAt(x, y);
      expect(await b.eval(state('offer')), 'a tap on the heels of Ready not to answer the offer');
      await b.sleep(450);
      if (byKey) {
        // Enter on the focused No answers it
        await enter();
      } else {
        // answered by a slow double tap: its second tap, 500 ms on, lands while the bar is still dark
        // (review 2; the beat is --dur-offer-beat, 840 ms, so the margin holds on a slow machine), so
        // it does not stop the light
        const [bx, by] = await b.stagePoint(284, 635);
        await b.tapAt(bx, by);
        await b.sleep(500);
        expect(await b.eval(state('ready')), 'the bar still dark 650 ms after the answer');
        await b.tapAt(bx, by);
      }
      await b.waitFor(`${state('ready')} || ${state('running')}`, 4000, 'the light, after the offer');
    }
    expect((await b.text()).includes('THE TEST 100') === (mode === 'peek'), `THE TEST 100 over the seats only having looked (${mode})`);
    expect(!(await b.text()).includes('Tap to start'), 'no Tap to start: the light starts by itself (G-24 ruling 265)');
    expect(!(await b.text()).includes('ONE GO') && !/GO 1 OF|GOES/.test(await b.text()), 'no note under the call with one go (G-23 B2)');
    await b.waitFor(`${state('running')} && document.querySelector('[data-state]').dataset.go === '1'`, 8000, 'the light to start by itself');
    // card 44 stops early, 200 ms after the light starts, which must count (review 3: a guard while
    // the light ran had dropped real stops); the others wait and check no offer tap stopped it
    await b.sleep(mode === 'blind' ? 200 : 300);
    expect(await b.eval(state('running')), 'the light still running: no tap from the offer stopped it');
    if (byKey) expect((await b.eval('document.activeElement?.dataset?.btn')) === 'tap', 'a keyboard\'s focus on the play once the light runs');
    // on the card played by finger (focusIsWhite takes the focus off again when it is done)
    if (mode === 'peek') await focusIsWhite(b, 'Stop', '[data-btn=tap]', 'text.call:not([filter])', 'fill');
    expect((await b.eval('document.documentElement.dataset.house')) === 'play', 'the house to drop away once the play begins (G-21 A6)');
    if (mode !== 'blind') await b.sleep(300 + Math.floor(Math.random() * 600));
    // the stop clicks on the tap itself (G-19 part D), and with one go it also sounds the result
    await heard(b, 'Stop', ['lamp', 'crowd'], () => (byKey ? enter() : b.press('tap')));
    await b.press('tap'); // a tap while the bulb rests is not a second stop
    expect(await b.eval(state('between')), 'the bulb to rest where it stopped');
    expect((await b.text()).includes('THE TEST 100') === (mode === 'peek'), 'the look to stay up for the go only having looked');
    await b.waitFor(state('reveal'), 8000, 'the reveal');
    expect((await b.eval('document.documentElement.dataset.house')) === 'reveal', 'the house to swell on the result (G-21 A6)');

    const d = await data();
    const places = JSON.parse(d.places);
    const points = Number(d.points);
    const peeked = d.peeked === 'true';
    expect(places.length === 1 && places.every((x) => x >= 0 && x <= 1), 'one place on the track, got ' + d.places);
    expect(peeked === (mode === 'peek'), `peeked to be stored as ${mode === 'peek'}`);

    // the score is the rules': recomputed here from the play record; since G-23 (ruling 241) the
    // number is how many in 100 of the crowd that score beats
    const fields = stopFields(card);
    const want = placeOf(card, 'stop', openStopPoints(places, fields));
    expect(points === want, `card ${card}: stored ${points} to equal placeOf(openStopPoints) ${want} for ${d.places}`);
    // G-24 1d (ruling 259): no number over the bulb; a plate on it says how many stopped there, by
    // hand: the share of today's field in your bulb's column
    expect((await b.eval('document.querySelectorAll("[data-go-score]").length')) === 0, 'no number over the bulb (it read as a count of people)');
    const col = stopColumn(places[0]);
    const here = Math.round((100 * fields[0].filter((x) => stopColumn(x) === col).length) / fields[0].length);
    const plate = await b.eval('[...document.querySelectorAll("[data-plate]")].map((p) => p.dataset.plate)');
    expect(plate.includes(`YOU · ${here} HERE`), `the plate on your bulb to say YOU · ${here} HERE, got ${plate}`);
    await resultSays(b, 'Stop', { points });

    const text = await b.text();
    // ruling 279 (his S1): no headline on the reveal (ruling 259's is withdrawn)
    expect(!/More stopped|As many busier|Nobody else/.test(text) && (await b.eval('document.querySelectorAll("svg.stage .t-title:not(.call)").length')) === 0, 'no headline on the reveal (ruling 279)');
    expect(!text.includes('Peekers'), 'no peekers line (G-23 B3)');
    expect(!text.includes('YESTERDAY'), 'the reveal to show today, not yesterday');

    await b.press('next');
    await b.waitFor('document.querySelector("[data-screen]")?.dataset.screen === "count"', 4000, 'the card to move on to Count');
    expect((await b.eval('document.documentElement.dataset.house')) === 'rest', 'the house back at rest on the next game\'s opening (G-21 A6)');
    return { points, columns: places.map((x) => stopColumn(x)) };
  }

  const a = await play(43, 'peek');
  const c = await play(44, 'blind');
  const e = await play(1, 'none');
  expect(b.errors.length === 0, 'no page errors, got: ' + b.errors.join('; '));
  console.log(`stop: the card over the curtains, Ready, then one go on cards 43 (looked, ${a.points}), 44 (did not look, ${c.points}) and 1 (no offer, ${e.points}); stored points equal openStopPoints recomputed in Node; no headline, and the plate by hand; behind the curtains, the tag and the offer's own seats and overlay`);
} finally {
  await b?.close();
  await vite.close();
}
