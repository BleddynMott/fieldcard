// G-10: Long jump, played from its first state to Next on two cards: a jump taken while the light
// is on the runway, and a go where the player never taps (a no-jump). The stored result is
// recomputed in Node from the play record with the rules' own functions, loaded from source, to
// prove the screen did not compute the score. G-18 J2: the runway is empty while you play, the
// edge is marked and the rule is by the thumb; the crowd comes with the result, which is in H2's
// form (points, the dial at your place at Long jump, one line), with eight footlights.
import { expect, launch } from './cdp.mjs';
import { focusIsWhite, heard, openingSays, railOf, resultSays, rulesServer } from './same.mjs';

const vite = await rulesServer('jump');
const b = await launch();
const state = () => b.eval('document.querySelector("[data-state]").dataset.state');
const light = () => b.eval('Number(document.querySelector("[data-light]").dataset.light)');
const crowdCards = () => b.eval('document.querySelectorAll("[data-crowd-card]").length');

async function open(card) {
  await b.goto(`${process.env.BASE}/?card=${card}&at=jump`);
  await b.waitFor('document.querySelector("[data-screen]").dataset.screen === "jump"', 4000, 'Long jump to open');
  expect((await state()) === 'ready', 'the screen to wait for a tap');
  expect((await light()) === 100, 'the light to wait at the back of the stage');
  const words = await b.text();
  expect(words.includes('Tap to start'), 'the first call to say Tap to start');
  await openingSays(b, 'Long jump', 'JUMP', 4); // G-18 FL1
  await b.sleep(400);
  expect((await state()) === 'ready' && (await light()) === 100, 'the light not to start on its own');
  // nothing of the day shows before the tap: the crowd's take-off cards come with the light (ruling 130)
  expect((await crowdCards()) === 0, 'no crowd card on Tap to start, got ' + (await crowdCards()));
  expect((await b.eval('document.querySelectorAll("svg.stage .title-l").length')) === 0, 'no title at the large size');
  // J2: the edge is marked, and the rule is one line by the thumb (G-23 B10), not a title at the top
  const lines = await b.eval('[...document.querySelectorAll("[data-line]")].map((t) => t.textContent)');
  expect(JSON.stringify(lines) === JSON.stringify(['As late as you dare.']), 'the rule by the thumb, got ' + JSON.stringify(lines));
  expect(words.includes('THE EDGE'), 'the edge to be marked');
  expect((await b.eval('document.querySelectorAll("svg.stage .t-title:not(.call)").length')) === 0, 'no title at the top while playing');
  const rail = (await railOf(b)).split(' ');
  expect(rail[3] === 'at' && rail.slice(4).every((s) => s === 'to') && rail.slice(0, 3).every((s) => s !== 'to'), 'eight footlights, the three before played and Long jump marked, got ' + rail.join(' '));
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
  // J2: the crowd's cards are marked EVERYONE ELSE, and your planted card YOU (none on a no-jump)
  const marks = await b.eval('[...document.querySelectorAll("[data-mark]")].map((m) => m.dataset.mark + ":" + m.textContent.trim())');
  expect(marks.includes('crowd:EVERYONE ELSE') && marks.includes('you:YOU') === !wantNoJump, 'the crowd and you marked, got ' + JSON.stringify(marks));
  expect(!words.includes('THE EDGE') && !/later than \d+ in 100/.test(words), 'no edge plate and no second "in 100" on the reveal');
  await b.press('next');
  await b.waitFor('document.querySelector("[data-screen]").dataset.screen === "hideseek"', 4000, 'the next step to open');
  return { stored, words };
}

try {
  // card 43: start, wait until the light is well down the runway, tap
  await open(43);
  // the start is a double tap: the second tap is not a jump (ruling 57)
  await b.press('go');
  await b.tapStage(195, 400);
  await b.waitFor('document.querySelector("[data-state]").dataset.state === "run"', 2000, 'the light to run');
  await b.sleep(200);
  expect((await state()) === 'run', 'a double tap on the start not to spend the go');
  expect((await b.text()).includes('Tap to jump'), 'the call to say Tap to jump');
  expect((await crowdCards()) === 0, 'the runway empty while the light runs (J2), got ' + (await crowdCards()));
  await focusIsWhite(b, 'Long jump', '[data-btn=go]', 'text.call:not([filter])', 'fill');
  await b.waitFor('Number(document.querySelector("[data-light]").dataset.light) < 50', 6000, 'the light to pass 50');
  await heard(b, 'Long jump', ['lamp', 'crowd'], () => b.tapStage(195, 400)); // the take-off, on the tap
  await b.waitFor('document.querySelector("[data-state]").dataset.state === "reveal"', 2000, 'the reveal');
  expect(!(await b.eval('!!document.querySelector("[data-btn=next]")')), 'Next not to be there the moment the jump lands (ruling 52)');
  const a = await check(43, false);
  expect(a.stored.play.takeoff >= 0 && a.stored.play.takeoff < 50, 'the take-off to be where the light was, got ' + a.stored.play.takeoff);
  expect(/Later than most\.|Ahead of most\.|Most went later\./.test(a.words), 'the fact title, got: ' + a.words.slice(-300));

  // card 46: start and never tap
  // the start is a long press: letting go is not a jump
  await open(46);
  const [x, y] = await b.stagePoint(195, 400);
  await b.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  await b.sleep(1100);
  await b.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await b.sleep(120);
  expect((await state()) === 'run', 'letting go of a long press on the start not to spend the go');
  const c = await check(46, true);
  expect(c.stored.hands === 0 && c.stored.play.takeoff === -4.2, 'a no-jump to store 0 at the end of the overrun, got ' + JSON.stringify(c.stored));
  // G-23 B11: the title alone says it; no second line
  expect(c.words.includes('Over the edge.') && !c.words.includes('A no-jump scores nothing.'), 'the no-jump told by its title alone');

  expect(b.errors.length === 0, 'no page errors, got: ' + b.errors.join('; '));
  console.log(`jump: card 43 took off at ${a.stored.play.takeoff} for ${a.stored.hands}; card 46 never tapped, a no-jump for 0; a double tap and a long press on the start spent nothing; both stored as the rules score them`);
} finally {
  await b.close();
  await vite.close();
}
