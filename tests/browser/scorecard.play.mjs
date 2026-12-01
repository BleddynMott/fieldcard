// G-16: the scorecard. On two cards with every step filled (as App.svelte fills ?at=scorecard) it
// reads the big number (since G-23 the average, ruling 242) and the seven footlights (G-24 ruling 260) from the page and checks
// each against dayRecord(card, results) recomputed here in Node from the same rules. It presses
// Share and checks the text copied, and the text shown when copying fails, against shareText.
// Then a varied day, stored on the device as a finished card, is opened the way a returning
// player opens it: the lamps' states, the minus signs, and no personality word (G-18).
import { rulesServer } from './same.mjs';
import { expect, launch } from './cdp.mjs';

const BASE = process.env.BASE;
const vite = await rulesServer('scorecard');
const b = await launch();
try {
  const { dayRecord, stepResult, abandonedStep, STEPS } = await vite.ssrLoadModule('/src/lib/rules/for-day.ts');
  const { footlights, shareText } = await vite.ssrLoadModule('/src/lib/rules/for-scorecard.ts');
  const { boardDate, cardNumber, dayOfCard, localDay } = await vite.ssrLoadModule('/src/lib/card.ts');
  const { config } = await vite.ssrLoadModule('/src/lib/config.ts');

  const q = (sel, what = 'textContent') => b.eval(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); return e ? ${what === 'textContent' ? 'e.textContent' : `e.getAttribute(${JSON.stringify(what)})`} : null; })()`);
  const onScorecard = () => b.waitFor('document.querySelector("[data-screen]")?.dataset.screen === "scorecard" && document.querySelector("[data-points]")', 4000, 'the scorecard');
  await b.send('Browser.grantPermissions', { origin: BASE, permissions: ['clipboardReadWrite', 'clipboardSanitizedWrite'] });
  await b.send('Emulation.setFocusEmulationEnabled', { enabled: true });

  /** Reads the page and checks it against the record. */
  async function checkPage(card, day, results) {
    const lamps = footlights(day, results);
    // G-23 ruling 242: the big number is the average of what the seven lamps show, worked out by hand
    const avg = Math.round(lamps.reduce((t, l) => t + l.paid, 0) / lamps.length);
    expect(lamps.length === 7 && (await q('[data-points]')) === String(avg), `card ${card}: the big number to be the average of the seven lamps, ${avg}, got ${await q('[data-points]')}`);
    expect((await q('[data-points]')) === String(day.score.points), `card ${card}: the big number to be ${day.score.points}, got ${await q('[data-points]')}`);
    expect((await q('[data-better]')) === null && (await q('[data-hands]')) === null && (await q('[data-find-said]')) === null, `card ${card}: no better-than sentence, Hands and Hunch or find-said line (G-23)`);
    const sign = (n) => String(n).replace('-', '−');
    const shown = await b.eval('[...document.querySelectorAll("[data-foot]")].map((g) => [g.dataset.foot, g.querySelector("[data-foot-number]").textContent, g.dataset.state])');
    expect(shown.length === 7, `card ${card}: seven footlights, got ${shown.length}`);
    // G-24 9b: one row, in the order played, left to right
    const xs = await b.eval('[...document.querySelectorAll("[data-foot] .window")].map((r) => [Number(r.getAttribute("x")), Number(r.getAttribute("y"))])');
    expect(xs.every(([x, y], i) => y === xs[0][1] && (i === 0 || x > xs[i - 1][0])), `card ${card}: the lamps in one row, left to right, got ${JSON.stringify(xs)}`);
    lamps.forEach((l, i) => {
      expect(shown[i][0] === l.step, `card ${card}: footlight ${i + 1} to be ${l.step}, got ${shown[i][0]}`);
      expect(shown[i][1] === sign(day.score.paid[l.step] ?? 0), `card ${card}: ${l.step} to show ${day.score.paid[l.step]}, got ${shown[i][1]}`);
      expect(shown[i][2] === l.state, `card ${card}: ${l.step} to be ${l.state}, got ${shown[i][2]}`);
    });
    const text = await b.text();
    expect(!text.includes('SIMULATED CROWD'), `card ${card}: no SIMULATED CROWD (G-24 ruling 252)`);
    expect(text.includes('AVERAGE OF YOUR 7 GAMES') && !text.includes('POINTS TODAY'), `card ${card}: the big number's caption`);
    expect(!/HANDS|HUNCH|Better than/.test(text), `card ${card}: no Hands, Hunch or better-than words`);
    return text;
  }

  // 1. two cards, every step filled
  for (const card of [43, 7]) {
    const results = Object.fromEntries(STEPS.map((s) => [s, stepResult(s, 50, { play: { filled: true } })]));
    const day = dayRecord(card, results);
    const want = shareText(day, card);
    await b.goto(`${BASE}/?card=${card}&at=scorecard`);
    await onScorecard();
    const text = await checkPage(card, day, results);
    expect(text.includes(boardDate(dayOfCard(card)).toUpperCase()) && !text.includes(`CARD ${card}`) && !/DAY \d/.test(text), `card ${card}: the date, not the card's number or a day count (G-24 9b)`);
    expect((await q('[data-word]')) === null && (await q('[data-word-line]')) === null, `card ${card}: no personality word (G-18, his "161 no")`);
    expect((await b.eval('document.querySelectorAll("svg.stage [data-foot][data-state=lit]").length')) === 7, `card ${card}: seven lit lamps (every game filled at 50)`);

    // Share copies the text, and the button says so
    await b.eval('Object.defineProperty(navigator, "share", { value: undefined, configurable: true }); true');
    await b.press('share');
    await b.waitFor('document.querySelector("[data-btn=share]").getAttribute("aria-label") === "Copied"', 3000, 'the button to say Copied');
    const copied = await b.eval('navigator.clipboard.readText()');
    expect(copied === want, `card ${card}: the copied text to be shareText, got ${JSON.stringify(copied)}`);
    expect((await q('[data-share-text]')) === null, `card ${card}: no text shown when the copy worked`);

    // when the phone will not copy, the text is shown to copy by hand
    await b.goto(`${BASE}/?card=${card}&at=scorecard`);
    await onScorecard();
    await b.eval('Object.defineProperty(navigator, "share", { value: undefined, configurable: true }); navigator.clipboard.writeText = () => Promise.reject(new Error("refused")); true');
    await b.press('share');
    await b.waitFor('document.querySelector("[data-share-text]")', 3000, 'the share text to be shown');
    expect((await q('[data-share-text]')) === want, `card ${card}: the shown text to be shareText, got ${JSON.stringify(await q('[data-share-text]'))}`);
    // and it can be closed (G-18 spec 1): by its button, by Escape, by a tap outside; Share shows it again
    const shown = () => b.waitFor('document.querySelector("[data-share-text]")', 3000, 'the share text to be shown again');
    const gone = (how) => b.waitFor('!document.querySelector("[data-share-text]")', 2000, `card ${card}: ${how} to close the share text`);
    expect((await b.eval('document.activeElement?.dataset?.btn')) === 'share-close', `card ${card}: a keyboard to land on Close`);
    await b.tap('[data-share-text]'); // a tap on the text itself, to select it, leaves it up
    expect((await q('[data-share-text]')) === want, `card ${card}: a tap on the share text to leave it shown`);
    expect((await b.eval('document.querySelector("[data-btn=share-close]").getBoundingClientRect().height')) >= 40, `card ${card}: Close to be a finger's height`);
    await b.tap('[data-btn=share-close]');
    await gone('Close');
    await b.press('share');
    await shown();
    await b.eval('window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" })); true');
    await gone('Escape');
    await b.press('share');
    await shown();
    await b.tapAt(195, 500);
    await gone('a tap outside');
    expect((await q('[data-btn=share]', 'aria-label')) === 'Share', `card ${card}: the button still says Share after closing`);

    // where the phone has a share sheet, it is handed the same text
    await b.goto(`${BASE}/?card=${card}&at=scorecard`);
    await onScorecard();
    await b.eval('Object.defineProperty(navigator, "share", { value: (d) => { document.body.dataset.sheet = d.text; return Promise.resolve(); }, configurable: true }); true');
    await b.press('share');
    await b.waitFor('document.body.dataset.sheet', 3000, 'the share sheet to be opened');
    expect((await b.eval('document.body.dataset.sheet')) === want, `card ${card}: the share sheet to get shareText`);
  }

  // a sheet that fails is a copy; a sheet the player closes says nothing, and clears "Copied"
  await b.goto(`${BASE}/?card=7&at=scorecard`);
  await onScorecard();
  await b.eval('navigator.clipboard.writeText("old").then(() => true)');
  expect((await b.eval('navigator.clipboard.readText()')) === 'old', 'the clipboard to start with something else');
  await b.eval('Object.defineProperty(navigator, "share", { value: () => Promise.reject(new DOMException("no", "NotAllowedError")), configurable: true }); true');
  await b.press('share');
  await b.waitFor('document.querySelector("[data-btn=share]").getAttribute("aria-label") === "Copied"', 3000, 'a failed sheet to fall back to copying');
  const seven = shareText(dayRecord(7, Object.fromEntries(STEPS.map((s) => [s, stepResult(s, 50)]))), 7);
  expect((await b.eval('navigator.clipboard.readText()')) === seven, 'the fallback copy to be the share text');
  await b.eval('Object.defineProperty(navigator, "share", { value: () => Promise.reject(new DOMException("closed", "AbortError")), configurable: true }); true');
  await b.press('share');
  await b.waitFor('document.querySelector("[data-btn=share]").getAttribute("aria-label") === "Share"', 1000, 'a closed sheet to leave the button saying Share');
  await b.sleep(300);
  expect((await q('[data-share-text]')) === null && (await q('[data-btn=share]', 'aria-label')) === 'Share', 'a closed sheet to say nothing');

  // one press at a time: a second press while the sheet is open does not open another, or copy
  await b.eval('window.fcSheets = 0; Object.defineProperty(navigator, "share", { value: () => { window.fcSheets++; return new Promise((res) => { window.fcClose = res; }); }, configurable: true }); true');
  await b.press('share');
  await b.press('share');
  await b.sleep(200);
  expect((await b.eval('window.fcSheets')) === 1, 'one sheet for two presses, got ' + (await b.eval('window.fcSheets')));
  expect((await q('[data-btn=share]', 'aria-label')) === 'Share', 'nothing copied behind an open sheet');
  await b.eval('window.fcClose(); true');
  await b.sleep(100);
  await b.press('share');
  await b.waitFor('window.fcSheets === 2', 2000, 'Share to work again once the sheet has closed');
  await b.eval('window.fcClose(); true');

  // 2. Play again (preview builds) goes back to Home
  await b.press('again');
  await b.waitFor('document.querySelector("[data-screen]")?.dataset.screen === "home"', 4000, 'Home after Play again');

  // 3. a varied day, finished and stored on this device, opened as a returning player opens it
  const today = cardNumber(localDay(new Date()));
  const results = {
    stop: stepResult('stop', 64),
    count: stepResult('count', 70),
    repeat: stepResult('repeat', 80, { dares: { taken: 1, offered: 1, cameOff: 1 } }),
    jump: abandonedStep('jump'),
    hideseek: stepResult('hideseek', 120, { dares: { taken: 1, offered: 1, cameOff: 1 } }),
    pair: stepResult('pair', -60, { dares: { taken: 1, offered: 1, cameOff: 0 } }), // the lever is on Pair (G-20 ruling 178)
    ink: stepResult('ink', 0),
    // off the card since G-24 (ruling 260): an old stored result has no lamp
    find: stepResult('find', -13),
  };
  const day = dayRecord(today, results);
  const stored = JSON.stringify({ card: today, steps: { ...results, day }, finished: true });
  await b.goto(`${BASE}/`);
  await b.eval(`localStorage.setItem(${JSON.stringify(`fieldcard:${config.launch}:run:card:${today}`)}, ${JSON.stringify(stored)}); true`);
  await b.goto(`${BASE}/`);
  await onScorecard();
  await checkPage(today, day, results);
  const states = await b.eval('Object.fromEntries([...document.querySelectorAll("[data-foot]")].map((g) => [g.dataset.foot, g.dataset.state]))');
  expect(states.pair === 'lost' && states.count === 'lit' && states.jump === 'left' && states.ink === 'dark' && !('find' in states) && states.hideseek === 'lit' && !('sort' in states) && !('read' in states), 'the varied day’s lamps: ' + JSON.stringify(states));
  // the record still has a word, and the scorecard shows none (G-18, his "161 no")
  expect(day.personality !== null, 'the varied day\'s record to keep its personality word');
  expect((await q('[data-word]')) === null && (await q('[data-word-line]')) === null && !(await b.text()).includes(day.personality.word), `no personality word on the scorecard, got ${await q('[data-word]')}`);
  await b.eval('localStorage.clear(); true');

  expect(b.errors.length === 0, 'no page errors, got: ' + b.errors.join('; '));
  console.log('scorecard: two filled cards and a varied day match dayRecord; Share copies, shows, closes and hands on shareText; Play again reaches Home');
} finally {
  await b.close();
  await vite.close();
}
