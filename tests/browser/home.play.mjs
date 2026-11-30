// G-06: Home, and the card's run from Play to the scorecard. Steps not built yet are skipped by
// their stub's one button; a built step is played by its own test, so here it is started with
// ?at= past it. This test only walks the order and checks the day is fixed at the end.
import { expect, launch } from './cdp.mjs';

const b = await launch();
try {
  await b.goto(`${process.env.BASE}/?card=43`);
  const home = await b.text();
  expect(home.includes('FIELDCARD'), 'the sign to say FIELDCARD');
  // G-24 C2 and 9b (his picks): the date on the sign, not the card's number; the test 100 named
  // once, in his sentence; no SIMULATED CROWD and no day count (ruling 252)
  expect(!/CARD 43/.test(home) && /THU 7 JAN/i.test(home), 'the sign to give the date, not card 43');
  const intro = await b.eval('[...document.querySelectorAll("[data-intro]")].map((t) => t.textContent).join(" ")');
  expect(intro === '100 test players played these games. Beat as many as you can: a score out of 100 on each.', 'his sentence under the sign, got: ' + intro);
  expect((await b.eval('document.querySelector("[data-btn=play]")?.getAttribute("aria-label")')) === 'Play', 'a Play button');
  expect(!home.includes('SIMULATED CROWD') && !/DAY \d/.test(home), 'no SIMULATED CROWD and no day count on Home');
  // G-18 FL1: the day ahead, eight dark footlights (G-20), none marked before Play
  const rail = await b.eval(`document.querySelector('[data-foot-rail]')?.dataset.footRail ?? null`);
  expect(rail === 'to to to to to to to', 'seven dark footlights on Home (G-24 ruling 260), got ' + rail);
  // G-19 part D: the mute lamp. Sound starts on; a tap mutes it; nothing is heard while muted. On a
  // test link (?card=) the choice is kept in memory only, as everything there is (review 9); on the
  // real page it is kept on the device and a reload keeps it.
  const sounds = () => b.eval('[document.documentElement.dataset.sound ?? null, Number(document.documentElement.dataset.sounds ?? 0)]');
  const lamp = () => b.eval('document.querySelector("[data-btn=sound]")?.dataset.sound ?? null');
  const kept = () => b.eval('localStorage.getItem("fieldcard-sound")');
  expect((await lamp()) === 'on' && (await kept()) === null, 'the sound lamp to start on, with nothing stored');
  await b.press('sound');
  expect((await lamp()) === 'off' && (await kept()) === null, 'a tap on the lamp to mute; on a test link nothing is written to the device');
  expect((await b.text()).includes('MUTED'), 'the lamp to say MUTED');
  const [, quiet] = await sounds();
  await b.press('play');
  await b.waitFor('document.querySelector("[data-screen]")?.dataset.screen === "stop"', 4000, 'Stop to be the first step');
  expect((await sounds())[1] === quiet, 'nothing to sound while muted');
  // the real page: kept on the device over a reload
  await b.goto(`${process.env.BASE}/`);
  await b.waitFor('document.querySelector("[data-btn=sound]")', 4000, 'the real Home');
  expect((await lamp()) === 'on', 'the real page to start on: the test link left nothing behind');
  await b.press('sound');
  expect((await lamp()) === 'off' && (await kept()) === 'off', 'the real page to keep the mute on the device');
  await b.goto(`${process.env.BASE}/`);
  await b.waitFor('document.querySelector("[data-btn=sound]")', 4000, 'the real Home again');
  expect((await lamp()) === 'off', 'a reload to keep it muted');
  await b.press('sound');
  expect((await lamp()) === 'on' && (await kept()) === 'on', 'a second tap to bring the sound back');
  expect((await sounds())[0] === 'lamp', 'the lamp to be heard as it comes back on');
  await b.eval('(localStorage.removeItem("fieldcard-sound"), true)');
  // a test link again, sound on: Play is heard
  await b.goto(`${process.env.BASE}/?card=43`);
  await b.waitFor('document.querySelector("[data-btn=sound]")', 4000, 'Home again');
  await b.waitFor('document.documentElement.dataset.soundLoaded === "true"', 8000, 'the recordings to be in at page load');
  const startedBefore = Number(await b.eval('document.documentElement.dataset.soundsStarted ?? 0'));
  const [, before] = await sounds();
  await b.press('play');
  await b.waitFor('document.querySelector("[data-screen]")?.dataset.screen === "stop"', 4000, 'Stop to be the first step');
  // Play's press, then Stop's sign dropping in to its snare roll: both on the tap itself (G-21)
  const [last, after] = await sounds();
  expect(after === before + 2 && last === 'sign', `Play to sound its press and the sign its roll, got ${after - before} sounds, the last ${last}`);
  // the very first touch is heard, not only named: both recordings started (G-21 review B3)
  const startedAfter = Number(await b.eval('document.documentElement.dataset.soundsStarted ?? 0'));
  expect(startedAfter - startedBefore === 2, `the first touch's press and sign to start their recordings, ${startedAfter - startedBefore} did`);
  // and the audio is running, not scheduled on a sleeping context (review round 2)
  await b.waitFor('document.documentElement.dataset.audioState === "running"', 3000, 'the audio to be running after the first touch');
  // the house came in on that first touch, and is back as it was on the game's opening (G-21 A6)
  await b.waitFor('document.documentElement.dataset.houseOn === "true"', 6000, 'the house to start on the first touch');
  expect((await b.eval('document.documentElement.dataset.house')) === 'rest', 'the house at rest on the opening, got ' + (await b.eval('document.documentElement.dataset.house')));

  // a browser that cannot save (review 2): his sentence still shows, the warning under it, clear of Play
  const { identifier } = await b.send('Page.addScriptToEvaluateOnNewDocument', { source: 'Storage.prototype.setItem = function () { throw new Error("no room"); };' });
  await b.goto(`${process.env.BASE}/`);
  await b.waitFor('document.querySelector("[data-btn=play]")', 4000, 'Home in a browser that cannot save');
  const unsaved = await b.eval('(() => { const intro = [...document.querySelectorAll("[data-intro]")].map((t) => t.textContent).join(" "); const note = [...document.querySelectorAll("svg.stage text.note")].map((t) => [t.textContent, t.getBBox().y + t.getBBox().height]); const play = document.querySelector("[data-btn=play] .btn-face rect").getBBox().y; return { intro, note, play }; })()');
  expect(unsaved.intro === '100 test players played these games. Beat as many as you can: a score out of 100 on each.', 'his sentence on a browser that cannot save, got: ' + unsaved.intro);
  expect(unsaved.note.length === 1 && unsaved.note[0][0] === 'This browser is not saving, so a reload starts again.' && unsaved.note[0][1] < unsaved.play, 'the warning under it, clear of Play, got ' + JSON.stringify(unsaved));
  await b.send('Page.removeScriptToEvaluateOnNewDocument', { identifier });

  // the scorecard, with every step filled: the day adds up and is stored once
  await b.goto(`${process.env.BASE}/?card=43&at=scorecard`);
  await b.waitFor('document.querySelector("[data-screen]")?.dataset.screen === "scorecard"', 4000, 'the scorecard');
  // opened cold, with no touch: its curtain falls silently (review 7)
  expect((await sounds())[1] === 0, 'a scorecard opened with no touch to make no sound, got ' + (await sounds())[1]);
  const card = await b.text();
  // G-23 ruling 242: the day is the average of the games, by hand: every game filled at 50 on a
  // test link, so the average of the seven (G-24 ruling 260) is 50
  expect((await b.eval('document.querySelector("[data-points]")?.dataset.points')) === '50' && card.includes('AVERAGE OF YOUR 7 GAMES'), 'the day to be the average of the seven, 50, got: ' + card.slice(0, 200));
  expect(!card.includes('SIMULATED CROWD') && !/CARD 43/.test(card), 'no SIMULATED CROWD and no card number on the scorecard (G-24 9b)');
  expect(!/HANDS|HUNCH|Better than \d+ in 100 today/.test(card), 'no Hands, Hunch or better-than sentence (G-23)');
  expect(b.errors.length === 0, 'no page errors, got: ' + b.errors.join('; '));
  console.log('home: the sign, the mute lamp (on, muted, silent, memory only on a test link, kept over a reload on the real page, back on), Play to the first step with its press and the sign\'s roll, both heard on the first touch, the house in on it, and a filled card averages 50');
} finally {
  await b.close();
}
