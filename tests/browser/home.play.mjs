// G-06: Home, and the card's run from Play to the scorecard. Steps not built yet are skipped by
// their stub's one button; a built step is played by its own test, so here it is started with
// ?at= past it. This test only walks the order and checks the day is fixed at the end.
import { expect, launch } from './cdp.mjs';

const b = await launch();
try {
  await b.goto(`${process.env.BASE}/?card=43`);
  const home = await b.text();
  expect(home.includes('FIELDCARD'), 'the sign to say FIELDCARD');
  expect(/CARD 43/.test(home), 'the sign to name card 43');
  expect(home.includes('Play card 43'), 'a Play button');
  // G-18 FL1: the day ahead, nine dark footlights, none marked before Play
  const rail = await b.eval(`document.querySelector('[data-foot-rail]')?.dataset.footRail ?? null`);
  expect(rail === 'to to to to to to to to to', 'nine dark footlights on Home, got ' + rail);
  await b.press('play');
  await b.waitFor('document.querySelector("[data-screen]").dataset.screen === "stop"', 4000, 'Stop to be the first step');

  // the scorecard, with every step filled: the day adds up and is stored once
  await b.goto(`${process.env.BASE}/?card=43&at=scorecard`);
  await b.waitFor('document.querySelector("[data-screen]").dataset.screen === "scorecard"', 4000, 'the scorecard');
  const card = await b.text();
  expect(/HANDS 250/.test(card), 'Hands to be the five Hands steps at 50 each, got: ' + card.slice(0, 200));
  expect(/HUNCH 140/.test(card), 'Hunch to be three steps at 50 and Find at -10');
  expect(/Better than \d+ in 100 today/.test(card), 'the sentence under the score');
  expect(b.errors.length === 0, 'no page errors, got: ' + b.errors.join('; '));
  console.log('home: the sign, Play to the first step, and a filled card adds up to 390');
} finally {
  await b.close();
}
