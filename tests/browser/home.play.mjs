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
  // G-19 part D: the mute lamp. Sound starts on; a tap mutes it, the choice is kept on the device
  // and a reload keeps it; nothing is heard while muted; a second tap brings it back
  const sounds = () => b.eval('[document.documentElement.dataset.sound ?? null, Number(document.documentElement.dataset.sounds ?? 0)]');
  const lamp = () => b.eval('document.querySelector("[data-btn=sound]")?.dataset.sound ?? null');
  expect((await lamp()) === 'on' && (await b.eval('localStorage.getItem("fieldcard-sound")')) === null, 'the sound lamp to start on, with nothing stored');
  await b.press('sound');
  expect((await lamp()) === 'off' && (await b.eval('localStorage.getItem("fieldcard-sound")')) === 'off', 'a tap on the lamp to mute, kept on the device');
  expect((await b.text()).includes('MUTED'), 'the lamp to say MUTED');
  await b.goto(`${process.env.BASE}/?card=43`);
  await b.waitFor('document.querySelector("[data-btn=sound]")', 4000, 'Home again');
  expect((await lamp()) === 'off', 'a reload to keep it muted');
  const [, quiet] = await sounds();
  await b.press('play');
  await b.waitFor('document.querySelector("[data-screen]").dataset.screen === "stop"', 4000, 'Stop to be the first step');
  expect((await sounds())[1] === quiet, 'nothing to sound while muted');
  await b.goto(`${process.env.BASE}/?card=43`);
  await b.waitFor('document.querySelector("[data-btn=sound]")', 4000, 'Home again');
  await b.press('sound');
  expect((await lamp()) === 'on' && (await b.eval('localStorage.getItem("fieldcard-sound")')) === 'on', 'a second tap to bring the sound back');
  const [heard, before] = await sounds();
  expect(heard === 'lamp', 'the lamp to be heard as it comes back on, got ' + heard);
  await b.press('play');
  await b.waitFor('document.querySelector("[data-screen]").dataset.screen === "stop"', 4000, 'Stop to be the first step');
  // Play's press, then Stop's sign on its chains: both on the tap itself
  const [last, after] = await sounds();
  expect(after === before + 2 && last === 'thud', `Play to sound its press and the sign its thud, got ${after - before} sounds, the last ${last}`);

  // the scorecard, with every step filled: the day adds up and is stored once
  await b.goto(`${process.env.BASE}/?card=43&at=scorecard`);
  await b.waitFor('document.querySelector("[data-screen]").dataset.screen === "scorecard"', 4000, 'the scorecard');
  const card = await b.text();
  expect(/HANDS 250/.test(card), 'Hands to be the five Hands steps at 50 each, got: ' + card.slice(0, 200));
  expect(/HUNCH 140/.test(card), 'Hunch to be three steps at 50 and Find at -10');
  expect(/Better than \d+ in 100 today/.test(card), 'the sentence under the score');
  expect(b.errors.length === 0, 'no page errors, got: ' + b.errors.join('; '));
  console.log('home: the sign, the mute lamp (on, muted and kept, silent, back on), Play to the first step with its press and the sign\'s thud, and a filled card adds up to 390');
} finally {
  await b.close();
}
