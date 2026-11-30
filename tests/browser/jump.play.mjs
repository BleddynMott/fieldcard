// G-10: Long jump, played from its first state to Next on two cards: a jump taken while the light
// is on the runway, and a go where the player never taps (a no-jump). The stored result is
// recomputed in Node from the play record with the rules' own functions, loaded from source, to
// prove the screen did not compute the score. G-18 J2: the runway is empty while you play, the
// edge is marked and the rule is by the thumb; the crowd comes with the result, which is in H2's
// form (points, the dial at your place at Long jump, one line), with seven footlights. G-24: it
// opens on the card over the closed curtains (X1, 4a); Ready opens them; three lamps count down
// (4b) and the light runs by itself: no Tap to start; the reveal has no headline but a no-jump's (4c).
import { expect, launch } from './cdp.mjs';
import { focusIsWhite, heard, openingSays, railOf, resultSays, rulesServer, tagBehind } from './same.mjs';

const vite = await rulesServer('jump');
const b = await launch();
const state = () => b.eval('document.querySelector("[data-state]").dataset.state');
const light = () => b.eval('Number(document.querySelector("[data-light]").dataset.light)');
const crowdCards = () => b.eval('document.querySelectorAll("[data-crowd-card]").length');

async function open(card, byKey = false) {
  await b.goto(`${process.env.BASE}/?card=${card}&at=jump`);
  await b.waitFor('document.querySelector("[data-screen]")?.dataset.screen === "jump"', 4000, 'Long jump to open');
  expect((await state()) === 'ready' && (await b.eval('!!document.querySelector("[data-curtain=closed]")')), 'the card over the closed curtains');
  await openingSays(b, 'Long jump', 'LONG JUMP', 4); // G-18 FL1, G-24 A1
  await tagBehind(b, 'Long jump', 'LONG JUMP');
  const lines = await b.eval('[...document.querySelectorAll("[data-line]")].map((t) => t.textContent)');
  expect(JSON.stringify(lines) === JSON.stringify(['Jump as near the', 'edge as you dare.']), 'the card\'s line (G-24 4a), got ' + JSON.stringify(lines));
  expect((await b.text()).includes('PAST IT: NO JUMP'), 'the card\'s picture to say what is past the edge');
  expect(!(await b.text()).includes('Tap to start'), 'no Tap to start (G-24 4b)');
  // nothing of the day shows before the run: the crowd's take-off cards come with the result (ruling 130)
  expect((await crowdCards()) === 0, 'no crowd card on the card, got ' + (await crowdCards()));
  // the curtains take every touch: what is under a finger is the curtain card's (review 1); a tap
  // does nothing, and the light waits at the back
  const [cx, cy] = await b.stagePoint(195, 400);
  expect(await b.eval(`!!document.elementFromPoint(${cx}, ${cy})?.closest('[data-curtain]')`), 'the curtains to be what a finger meets');
  await b.tapAt(cx, cy);
  await b.sleep(300);
  expect((await state()) === 'ready' && (await light()) === 100, 'a tap on the closed curtains to do nothing');
  const rail = (await railOf(b)).split(' ');
  expect(rail.length === 7 && rail[3] === 'at' && rail.slice(4).every((s) => s === 'to') && rail.slice(0, 3).every((s) => s !== 'to'), 'seven footlights, the three before played and Long jump marked, got ' + rail.join(' '));
  if (byKey) await b.eval('(() => { const r = document.querySelector("[data-btn=ready]"); r.focus(); r.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })); return true; })()');
  else await b.press('ready');
  // the countdown: three lamps, a tap does nothing, then the light runs by itself
  await b.waitFor('document.querySelector("[data-state]").dataset.state === "count"', 3000, 'the countdown');
  // from a keyboard, the focus goes to the jump (review 1)
  if (byKey) await b.waitFor('document.activeElement?.dataset?.btn === "go"', 2000, 'a keyboard\'s focus on the jump');
  // a screen reader hears the countdown 3, 2, 1 (review 2: it read "0 to go"); reduced motion is
  // off for timers, so the lamps still count one a beat
  const label = () => b.eval('document.querySelector("[data-btn=go]")?.getAttribute("aria-label")');
  expect((await label()) === 'Get ready: 3', 'the countdown to start at 3, got ' + (await label()));
  await b.waitFor('document.querySelector("[data-btn=go]")?.getAttribute("aria-label") === "Get ready: 1"', 3000, 'the countdown to reach 1');
  await b.tapStage(195, 400);
  await b.sleep(100);
  expect((await state()) === 'count' && (await light()) === 100, 'a tap during the countdown to do nothing');
  await b.waitFor('document.querySelector("[data-state]").dataset.state === "run"', 4000, 'the light to run by itself');
  expect((await b.eval('document.querySelectorAll("svg.stage .t-title:not(.call)").length')) === 0, 'no title at the top while playing');
  expect(await b.eval('[...document.querySelectorAll("[data-plate]")].some((p) => p.dataset.plate === "EDGE")'), 'the edge to be marked');
}

async function check(card, wantNoJump) {
  const { jumpScore } = await vite.ssrLoadModule('/src/lib/rules/for-events.ts');
  const { placeOf, stepResult } = await vite.ssrLoadModule('/src/lib/rules/for-day.ts');
  const { fieldsFor } = await vite.ssrLoadModule('/src/lib/rules/fields.ts');
  const { values } = await vite.ssrLoadModule('/src/lib/rules/field.ts');
  await b.waitFor('document.querySelector("[data-state]").dataset.state === "reveal"', 6000, 'the reveal');
  const stored = JSON.parse(await b.eval('document.querySelector("[data-result]").dataset.result'));
  const play = stored.play;
  expect(typeof play.takeoff === 'number' && play.noJump === wantNoJump, `card ${card}: a ${wantNoJump ? 'no-jump' : 'jump'}, got ${JSON.stringify(play)}`);
  expect(play.noJump === play.takeoff < 0, 'noJump to mean a take-off below 0');
  const field = values(fieldsFor(card).longJump.takeoffs);
  // G-23 ruling 241: the number is how many in 100 of the crowd the take-off's score beats
  const again = stepResult('jump', placeOf(card, 'jump', jumpScore(play.takeoff, field)), { play });
  expect(JSON.stringify(stored) === JSON.stringify(again), `card ${card}: the stored result to be the rules' own: ${JSON.stringify(stored)} against ${JSON.stringify(again)}`);
  expect(stored.hunch === 0 && stored.hands >= 0 && stored.hands <= 100, 'Long jump to pay Hands, 0 to 100');
  const words = await b.text();
  await b.waitFor('document.querySelector("[data-btn=next]")', 4000, 'Next');
  await resultSays(b, 'Long jump', { points: stored.hands });
  expect((await crowdCards()) > 0, 'the crowd\'s cards to be up on the reveal');
  // J2, G-24 4c: the crowd's cards are marked THE TEST 100, and your planted card YOU (none on a no-jump)
  const marks = await b.eval('[...document.querySelectorAll("[data-mark]")].map((m) => m.dataset.mark + ":" + m.textContent.trim())');
  expect(marks.includes('crowd:THE TEST 100') && marks.includes('you:YOU') === !wantNoJump, 'the crowd and you marked, got ' + JSON.stringify(marks));
  expect(!(await b.eval('[...document.querySelectorAll("[data-plate]")].some((p) => p.dataset.plate === "EDGE")')) && !/later than \d+ in 100/.test(words), 'no edge plate and no second "in 100" on the reveal');
  await b.press('next');
  await b.waitFor('document.querySelector("[data-screen]").dataset.screen === "hideseek"', 4000, 'the next step to open');
  return { stored, words };
}

try {
  // card 43: Ready, the countdown, wait until the light is well down the runway, tap
  // played from a keyboard: Ready, then the jump by Enter on the focused target (reviews 1 and 2)
  await open(43, true);
  expect((await b.text()).includes('Tap to jump'), 'the call to say Tap to jump');
  expect((await crowdCards()) === 0, 'the runway empty while the light runs (J2), got ' + (await crowdCards()));
  await b.waitFor('Number(document.querySelector("[data-light]").dataset.light) < 50', 6000, 'the light to pass 50');
  await heard(b, 'Long jump', ['lamp', 'crowd'], () => b.eval('(document.activeElement.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })), true)')); // the take-off, on the key
  await b.waitFor('document.querySelector("[data-state]").dataset.state === "reveal"', 2000, 'the reveal');
  expect(!(await b.eval('!!document.querySelector("[data-btn=next]")')), 'Next not to be there the moment the jump lands (ruling 52)');
  const a = await check(43, false);
  expect(a.stored.play.takeoff >= 0 && a.stored.play.takeoff < 50, 'the take-off to be where the light was, got ' + a.stored.play.takeoff);
  // G-24 4c: no headline over a jump; the picture and the number say it
  expect(!/Later than most\.|Ahead of most\.|Most went later\./.test(a.words) && (await b.eval('document.querySelectorAll("svg.stage .t-title:not(.call)").length')) === 0, 'no headline over a jump (G-24 4c)');

  // card 46: Ready by finger, and never tap
  await open(46);
  // the focus mark, on the card played by finger (focusIsWhite takes the focus off again when it is done)
  await focusIsWhite(b, 'Long jump', '[data-btn=go]', 'text.call:not([filter])', 'fill');
  const c = await check(46, true);
  expect(c.stored.hands === 0 && c.stored.play.takeoff === -4.2, 'a no-jump to store 0 at the end of the overrun, got ' + JSON.stringify(c.stored));
  // G-23 B11: the title alone says it; no second line
  expect(c.words.includes('Over the edge.') && !c.words.includes('A no-jump scores nothing.'), 'the no-jump told by its title alone');

  expect(b.errors.length === 0, 'no page errors, got: ' + b.errors.join('; '));
  console.log(`jump: the card over the curtains, Ready, three lamps; card 43 took off at ${a.stored.play.takeoff} for ${a.stored.hands}; card 46 never tapped, a no-jump for 0; taps on the curtains and in the countdown did nothing; both stored as the rules score them`);
} finally {
  await b.close();
  await vite.close();
}
