// The whole card in one sitting, twice: Home, Play, the nine steps in the order of STEPS by tap
// and drag as a player plays them, Next on each reveal, to the scorecard. Nothing is started with
// ?at=: every step is reached through the one before it. At each reveal the result the screen
// handed to the card is read from the page and kept; on the scorecard the big number, Hands,
// Hunch, the nine footlights and "better than N" are checked (and that no personality word shows) against
// dayScore, placeSoFar and dayPersonality worked out here in Node from the nine results kept
// (the rules are TypeScript, loaded through Vite; no browser involved).
// Find yourself's truth and the scorecard's "better than" are one number (G-18 F2, ruling 165).
//   Card 43 (the graph read is Draw): peek; Count kept; Repeat gone on once, then banked; Pair
//   kept and doubled; Sort in order.
//   Card 44 (the graph read is Select): blind; Count switched; Repeat banked at once; Pair
//   switched and banked; Long jump never tapped; Sort one pair out.
// One lever a day, on Pair (G-20 ruling 178): Count, Hide and Seek and Sort go from the answer
// straight to the reveal, and the test fails if any of them shows a lever.
// Each step is driven the way its own play test drives it; the places on the drawing (the arc
// rail, the pools, the dial, the lever) are those tests' own numbers. Waits are on states. Count
// and Repeat run on the game's own clock, so the whole test takes a minute or two.
import { expect, launch } from './cdp.mjs';
import { noLever, rulesServer } from './same.mjs';

const BASE = process.env.BASE;
const vite = await rulesServer('card');
const load = (f) => vite.ssrLoadModule(f);
let b;

try {
  const D = await load('/src/lib/rules/for-day.ts');
  const S = await load('/src/lib/rules/for-scorecard.ts');
  const { STEP_NAME } = await load('/src/lib/run.ts');
  const { fieldsFor } = await load('/src/lib/rules/fields.ts');
  const { values } = await load('/src/lib/rules/field.ts');
  const { peekField } = await load('/src/lib/rules/for-stop.ts');
  const { generateCount } = await load('/src/lib/events/count.ts');
  const { countParams } = await load('/src/lib/config.ts');
  const { countPeak } = await load('/src/lib/rules/read.ts');
  const { generateRepeat, roundLengths } = await load('/src/lib/events/repeat.ts');
  const { hideScore, seekScore } = await load('/src/lib/rules/hideseek.ts');
  const { toStage, onPlayground } = await load('/src/components/hideseek/floor.ts');
  const P = await load('/src/lib/rules/for-pair.ts');
  const { generateSort } = await load('/src/lib/events/sort.ts');

  b = await launch();
  const same = (x, y) => JSON.stringify(x) === JSON.stringify(y);
  const sign = (n) => String(n).replace('-', '−');
  const screen = () => b.eval('document.querySelector("[data-screen]").dataset.screen');
  const notice = () => b.eval('document.querySelector(".notice")?.textContent ?? ""');
  // a new screen takes no finger for a beat (App holds it for --dur-step), so wait one, as a person does
  const onScreen = async (s, ms = 6000) => {
    await b.waitFor(`document.querySelector("[data-screen]").dataset.screen === "${s}"`, ms, `the card to be on ${s}`);
    await b.sleep(450);
  };
  const quiet = async (where) => expect((await notice()) === '', `no notice ${where}, got: ${await notice()}`);

  /** Presses Next on a reveal, as a thumb does: again if the button was not yet listening (some
   *  reveals keep Next deaf for a moment so a double tap on the last button cannot skip them). */
  async function next(from, to) {
    await b.waitFor('document.querySelector("[data-btn=next]")', 15000, `Next on ${from}'s reveal`);
    for (let tries = 0; tries < 15 && (await screen()) === from; tries++) {
      try {
        await b.tap('[data-btn="next"]');
        await onScreen(to, 600);
      } catch {
        /* not listening yet, or already gone: look again */
      }
    }
    expect((await screen()) === to, `Next on ${STEP_NAME[from]} to reach ${to}, got ${await screen()}`);
    await quiet(`after ${STEP_NAME[from]}`);
  }

  /** The lever, thrown by hand to Double (as Sort's test throws it), or Bank pressed. */
  async function lever(choice, byHand) {
    if (choice === 'double' && byHand) {
      const from = await b.stagePoint(195, 474);
      const to = await b.stagePoint(287, 566);
      await b.drag([from, [(from[0] + to[0]) / 2, from[1] + 20], to]);
    } else await b.press(choice);
  }

  // ---- the nine steps: each plays its step from its first state to its reveal and returns the
  // ---- result the screen handed over, with a line saying what was done

  async function stop(card, c) {
    const st = (s) => `document.querySelector('[data-state]')?.dataset.state === '${s}'`;
    const offered = peekField(card) !== null;
    // G-18 S1: Stop opens on its sign; the first tap asks the peek where there is one
    await b.waitFor(st('intro'), 4000, 'Stop to open on its sign');
    if (offered) {
      await b.tapStage(195, 400);
      await b.waitFor(st('offer'), 4000, 'the peek to be offered');
      await b.sleep(450); // the offer takes no answer from the tap that brought it up
      await b.press(c.peek ? 'b' : 'a');
      await b.waitFor(st('ready'), 4000, 'Stop to wait for the first tap');
      await b.sleep(450); // a tap on the heels of the answer is the answer's own, not a start
    }
    await b.tapStage(195, 640);
    for (let go = 1; go <= 3; go++) {
      await b.waitFor(`${st('running')} && document.querySelector('[data-state]').dataset.go === '${go}'`, 8000, `go ${go} to run`);
      await b.sleep(c.stopAfter[go - 1]);
      await b.press('tap');
    }
    await b.waitFor(st('reveal'), 8000, "Stop's reveal");
    const d = await b.eval('({ ...document.querySelector("[data-state=reveal]").dataset })');
    const places = JSON.parse(d.places);
    const peeked = d.peeked === 'true';
    expect(places.length === 3 && peeked === (offered && c.peek), `Stop to store three places and peeked ${offered && c.peek}, got ${d.places}, ${d.peeked}`);
    // Stop shows its result in parts (points, places, peeked), not as one JSON: put together here
    // the way the screen builds it
    return { result: D.stepResult('stop', Number(d.points), { play: { places, peeked } }), did: `${offered ? (peeked ? 'peeked' : 'blind') : 'no peek offered'}, stopped at ${places.join(' ')}` };
  }

  async function count(card, c) {
    const MAX = countParams().guessMax;
    const bulb = (k) => {
      const a = ((-46 + (92 * k) / MAX) * Math.PI) / 180;
      return [195 + 236 * Math.sin(a), 700 - 236 * Math.cos(a)];
    };
    const data = (key) => b.eval(`document.querySelector('[data-count]')?.dataset.${key} ?? null`);
    const state = (s, ms = 8000) => b.waitFor(`document.querySelector('[data-count]')?.dataset.state === '${s}'`, ms, 'Count to be at ' + s);
    const truth = generateCount(card).target;
    const crowd = countPeak(values(fieldsFor(card).count.answers));
    const blind = Math.min(MAX, truth + c.countOff);
    await state('ready');
    await b.press('ready');
    await state('answer', 40000); // the troupe crosses on the game's own clock
    const from = Number(await data('value'));
    if (from !== blind) {
      const pts = [];
      for (let k = from; k !== blind + Math.sign(blind - from); k += Math.sign(blind - from)) pts.push(await b.stagePoint(...bulb(k)));
      await b.drag(pts, 8);
    }
    expect(Number(await data('value')) === blind, `the lamp to be dragged to ${blind}, got ${await data('value')}`);
    await b.press('lock');
    const offered = crowd !== null && crowd !== blind;
    if (offered) {
      await state('meet');
      await b.press(c.meet === 'keep' ? 'a' : 'b');
    }
    await state('reveal', 4000);
    expect((await data('state')) === 'reveal', "Count's reveal straight after the answer, with no lever");
    await noLever(b, 'Count');
    const result = JSON.parse(await data('result'));
    const p = result.play;
    expect(p.blind === blind && p.choice === null && result.dares === undefined && p.truth === truth && p.kept === (!offered || c.meet === 'keep'), `Count's record to be what was played, with no dare, got ${JSON.stringify(result)}`);
    return { result, did: `said ${blind} (truth ${truth}, crowd ${crowd}), ${offered ? (p.kept ? 'kept' : `switched to ${p.final}`) : 'agreed with the crowd'}`, kept: offered && p.kept, switched: offered && !p.kept };
  }

  async function repeat(card, c) {
    const at = (key) => `document.querySelector('[data-repeat]')?.dataset.${key}`;
    const seq = generateRepeat(card).sequence;
    const lengths = roundLengths();
    const round = async (n) => {
      await b.waitFor(`${at('state')} === 'turn' && ${at('round')} === '${n}'`, 40000, `your turn in round ${n}`);
      for (let i = 0; i < lengths[n - 1]; i++) {
        await b.press(`lamp-${seq[i]}`);
        await b.waitFor(`${at('tapped')} === '${i + 1}'`, 4000, `press ${i + 1} of round ${n} to count`);
      }
      await b.waitFor(`${at('state')} === 'bank'`, 6000, `bank or go on after round ${n}`);
    };
    await b.waitFor(`${at('state')} === 'ready'`, 8000, 'Repeat to open on Ready');
    await b.press('ready');
    await round(1);
    for (let n = 2; n <= 1 + c.goOn; n++) {
      await b.press('b'); // go on
      await round(n);
    }
    await b.press('a'); // bank
    await b.waitFor(`${at('state')} === 'end'`, 6000, "Repeat's end");
    const result = JSON.parse(await b.eval(at('result')));
    expect(result.play.cleared === 1 + c.goOn && result.play.outcome === 'banked', `Repeat's record to be ${1 + c.goOn} rounds, banked, got ${JSON.stringify(result.play)}`);
    expect(same(result.dares, { taken: c.goOn, offered: 1 + c.goOn, cameOff: c.goOn }), `Repeat's dares to count ${c.goOn} go-on, got ${JSON.stringify(result.dares)}`);
    return { result, did: `cleared ${1 + c.goOn} round${c.goOn ? 's' : ''}, went on ${c.goOn} time${c.goOn === 1 ? '' : 's'}, banked` };
  }

  async function jump(card, c) {
    const st = (s) => `document.querySelector("[data-state]")?.dataset.state === "${s}"`;
    await b.waitFor(st('ready'), 4000, 'Long jump to wait for a tap');
    await b.press('go');
    await b.waitFor(st('run'), 3000, 'the light to run');
    if (c.jumpAt !== null) {
      await b.waitFor(`Number(document.querySelector("[data-light]").dataset.light) < ${c.jumpAt}`, 8000, `the light to pass ${c.jumpAt}`);
      await b.tapStage(195, 400);
    }
    await b.waitFor(st('reveal'), 12000, "Long jump's reveal");
    await b.waitFor('document.querySelector("[data-result]")', 4000, "Long jump's result");
    const result = JSON.parse(await b.eval('document.querySelector("[data-result]").dataset.result'));
    expect(result.play.noJump === (c.jumpAt === null), `Long jump to be ${c.jumpAt === null ? 'a no-jump' : 'a jump'}, got ${JSON.stringify(result.play)}`);
    return { result, did: c.jumpAt === null ? 'never tapped: a no-jump' : `took off at ${result.play.takeoff}` };
  }

  async function hideseek(card, c) {
    const F = fieldsFor(card).hideSeek;
    const seeks = values(F.seeks);
    const hides = values(F.hides);
    const byHide = F.playground.slice().sort((x, y) => hideScore(x, seeks) - hideScore(y, seeks));
    const bySeek = F.playground.slice().sort((x, y) => seekScore(x, hides) - seekScore(y, hides));
    const spot = (c.hide === 'best' ? byHide[byHide.length - 1] : byHide[0]).id;
    const look = c.hide === 'best' ? bySeek[bySeek.length - 1] : { x: 0, y: 0 };
    await b.waitFor('document.querySelector("[data-state=hide]")', 8000, 'Hide');
    await b.press(`spot-${spot}`);
    await b.waitFor(`document.querySelector("[data-state]").dataset.picked === "${spot}"`, 3000, 'a tap to pick a piece');
    await b.press('hide-here');
    await b.waitFor('document.querySelector("[data-state=seek]")', 4000, 'Seek');
    const from = toStage({ x: 0.5, y: 0.5 });
    const to = toStage(look);
    const path = [];
    for (const t of [0, 0.25, 0.5, 0.75, 1]) path.push(await b.stagePoint(from.x + (to.x - from.x) * t, from.y + (to.y - from.y) * t));
    await b.drag(path);
    const put = await b.eval('(() => { const d = document.querySelector("[data-state]").dataset; return { x: Number(d.seekX), y: Number(d.seekY) }; })()');
    const want = onPlayground(look);
    expect(Math.abs(put.x - want.x) < 0.02 && Math.abs(put.y - want.y) < 0.02, `the follow spot to go to ${JSON.stringify(want)}, got ${JSON.stringify(put)}`);
    await b.press('look-here');
    await b.waitFor('document.querySelector("[data-state]").dataset.state !== "seek"', 4000, 'Seek to be left');
    expect((await b.eval('document.querySelector("[data-state]").dataset.state')) === 'reveal', "Hide and Seek's reveal straight after Seek, with no lever");
    await noLever(b, 'Hide and Seek');
    const result = JSON.parse(await b.eval('document.querySelector("[data-state=reveal]").dataset.result'));
    expect(result.play.spot === spot && !('choice' in result.play) && result.dares === undefined, `Hide and Seek's record to be what was played, with no dare, got ${JSON.stringify(result.play)}`);
    return { result, did: `hid in the ${c.hide} piece (${result.play.hide} in 100 missed it), found ${result.play.seekScore} in 100` };
  }

  async function pair(card, c) {
    const out = (name) => b.eval(`document.querySelector('output[data-key]').dataset.${name}`);
    const board = P.pairPickCard(card);
    await b.waitFor('document.querySelector("output[data-key]")?.dataset.state === "ready"', 4000, 'Pair to open on Ready');
    expect((await out('key')) === c.key, 'Pair to use the player key on this device');
    await b.press('ready');
    await b.waitFor('document.querySelectorAll("[data-btn^=shape-]").length === 16', 4000, 'sixteen cut-outs');
    await b.press('shape-' + board.twin);
    await b.press('lock');
    const meet = P.pairMeet(card, c.key);
    const offered = meet.crowd !== null && meet.crowd !== undefined && meet.crowd !== board.twin;
    if (meet.four.length > 0) {
      await b.waitFor('document.querySelector("output[data-key]").dataset.state === "four"', 4000, 'the four');
      expect((await out('offered')) === String(offered), `keep or switch to be ${offered ? 'offered' : 'skipped'} on card ${card}`);
      await b.press(offered ? (c.meet === 'keep' ? 'a' : 'b') : 'on');
    }
    await b.waitFor('!["play", "four"].includes(document.querySelector("output[data-key]").dataset.state)', 4000, 'Pair to leave keep or switch');
    expect((await out('state')) === 'lever', "Pair's lever straight after keep or switch");
    await lever(c.lever, true);
    await b.waitFor('document.querySelector("output[data-key]").dataset.state === "reveal"', 5000, "Pair's reveal after the lever");
    const result = JSON.parse(await out('result'));
    const p = result.play;
    expect(p.blind === board.twin && p.choice === c.lever && result.dares?.offered === 1 && p.offered === offered && p.kept === (!offered || c.meet === 'keep'), `Pair's record to be what was played, with its one dare, got ${JSON.stringify(result)}`);
    return { result, did: `tapped the twin in ${p.ms} ms, ${offered ? (p.kept ? 'kept it against the four' : "switched to the four's") : 'the four agreed'}, ${c.lever}`, kept: offered && p.kept, switched: offered && !p.kept };
  }

  async function sort(card, c) {
    const XS = [52, 123, 195, 267, 338];
    const Y0 = 318;
    const game = generateSort(card);
    const orderNow = async () => {
      const places = await b.eval('[...document.querySelectorAll("[data-pool]")].sort((p, q) => p.dataset.pool - q.dataset.pool).map((p) => Number(p.dataset.at))');
      const out = [];
      places.forEach((place, k) => (out[place] = game.start[k]));
      return out;
    };
    await b.waitFor('document.querySelector("[data-sort=ready]")', 8000, 'Sort to open on Ready');
    await b.press('ready');
    await b.waitFor('document.querySelector("[data-sort=play]") && document.querySelectorAll("[data-pool]").length === 5', 8000, 'five pools');
    for (let to = 0; to < c.order.length; to++) {
      const from = (await orderNow()).indexOf(c.order[to]);
      if (from === to) continue;
      const p0 = await b.stagePoint(XS[from], Y0);
      const p1 = await b.stagePoint(XS[to], Y0);
      const mid = (f) => [p0[0] + (p1[0] - p0[0]) * f, p0[1] - 30];
      await b.drag([p0, mid(0.25), mid(0.5), mid(0.75), [p1[0], p1[1] - 30], p1]);
    }
    expect(same(await orderNow(), c.order), `the curtain to show ${c.order}, got ${await orderNow()}`);
    await b.press('done');
    await b.waitFor('document.querySelector("[data-sort=reveal]")', 5000, "Sort's reveal straight after Done");
    await noLever(b, 'Sort');
    const result = JSON.parse(await b.eval('document.querySelector("[data-sort=reveal]").dataset.result'));
    expect(same(result.play.order, c.order) && !('choice' in result.play) && result.dares === undefined, `Sort's record to be what was played, with no dare, got ${JSON.stringify(result)}`);
    return { result, did: `left ${result.play.pairsOut} pair${result.play.pairsOut === 1 ? '' : 's'} out of order` };
  }

  async function read(card, c) {
    const out = (name) => b.eval(`document.querySelector('output[data-read]').dataset.${name}`);
    await b.waitFor('document.querySelector("output[data-read]")?.dataset.state === "ready"', 4000, 'the graph read to open on its sign');
    await b.press('ready');
    await b.waitFor('document.querySelector("output[data-read]")?.dataset.state === "play"', 4000, 'the graph read\'s form');
    await b.sleep(450); // the form takes no finger for a beat after Ready (App's hold)
    const form = await out('read');
    expect(form === D.readForm(card) && form === c.form, `the graph read on card ${card} to be ${c.form}, got ${form} (the rule says ${D.readForm(card)})`);
    if (form === 'draw') {
      const pts = [];
      for (const [x, y] of [[70, 270], [120, 330], [160, 470], [190, 520], [215, 430], [250, 330], [300, 280], [340, 262]]) pts.push(await b.stagePoint(x, y));
      await b.drag(pts);
    } else if (form === 'select') {
      await b.press(c.select);
      await b.waitFor(`document.querySelector("[data-picked]")?.dataset.picked === "${c.select}"`, 3000, `the ${c.select} crowd to be picked`);
    } else throw new Error(`this test plays Draw and Select; card ${card} is ${form}`);
    await b.waitFor('document.querySelector("[data-btn=done]")?.getAttribute("aria-disabled") !== "true"', 3000, 'Done to come on');
    await b.press('done');
    await b.waitFor('document.querySelector("output[data-read]").dataset.state === "reveal"', 5000, "the graph read's reveal");
    const play = JSON.parse(await out('play'));
    expect(play.form === form, `the graph read's record to be a ${form}, got ${JSON.stringify(play).slice(0, 120)}`);
    // the read shows its points and its play record apart: put together the way the screen builds it
    return { result: D.stepResult('read', Number(await out('points')), { play }), did: form === 'draw' ? 'drew a hill' : `picked the ${play.picked} crowd` };
  }

  async function find(card, c, kept) {
    const at = (name) => b.eval(`document.querySelector('[data-find]').dataset.${name}`);
    const onDial = (v) => {
      const a = Math.PI * (1 - v / 100);
      return [195 + 146 * Math.cos(a), 452 - 146 * Math.sin(a)];
    };
    await b.waitFor(`document.querySelector('[data-find]')?.dataset.find === 'play'`, 4000, 'Find yourself to open');
    const path = [];
    for (let v = 50; v !== c.guess; v += Math.sign(c.guess - v)) path.push(await b.stagePoint(...onDial(v)));
    path.push(await b.stagePoint(...onDial(c.guess)));
    await b.drag(path, 4);
    expect((await at('guess')) === String(c.guess), `the needle to be pushed to ${c.guess}, got ${await at('guess')}`);
    await b.press('lock');
    await b.waitFor(`document.querySelector('[data-find]').dataset.find === 'reveal' && document.querySelector('[data-find]').dataset.stored`, 5000, "Find yourself's reveal");
    const result = JSON.parse(await at('stored'));
    // the one step that reads the steps before it: its truth is the share of the field whose eight
    // games before Find this card's beat, worked out here from the results kept on the way
    const truth = D.placeSoFar(card, kept);
    expect(result.play.guess === c.guess && result.play.truth === truth, `Find yourself's truth to be your place on the eight games before it (${truth}), got ${JSON.stringify(result.play)}`);
    await b.waitFor(`document.querySelector('[data-find]').dataset.phase === '4'`, 10000, 'the whole reveal');
    return { result, did: `said ${c.guess}, came ${truth}` };
  }

  const PLAY = { stop, count, repeat, jump, hideseek, pair, sort, read, find };

  /** One card from Home to the scorecard. */
  async function playCard(card, c) {
    await b.goto(`${BASE}/?card=${card}`);
    await b.eval(`localStorage.setItem('fieldcard:player-key', ${JSON.stringify(c.key)}); true`); // a returning player's key
    await b.goto(`${BASE}/?card=${card}`);
    expect((await screen()) === 'home', 'the card to open on Home');
    expect((await b.text()).includes(`Play card ${card}`), `Home to offer card ${card}`);
    await b.press('play');
    await onScreen(D.STEPS[0]);
    await quiet('after Play');

    const kept = {};
    const lines = [];
    let keeps = 0;
    let switches = 0;
    for (let i = 0; i < D.STEPS.length; i++) {
      const step = D.STEPS[i];
      expect((await screen()) === step, `step ${i + 1} of card ${card} to be ${step}, got ${await screen()}`);
      const played = await PLAY[step](card, c, kept);
      await quiet(`on ${STEP_NAME[step]}'s reveal`);
      const r = played.result;
      expect(Number.isInteger(r.hands) && Number.isInteger(r.hunch), `${step} to hand over whole Hands and Hunch, got ${JSON.stringify(r).slice(0, 120)}`);
      expect(r.hands === 0 || D.BUCKET[step] === 'hands', `${step} to pay Hands only if it is a Hands step, got ${r.hands}`);
      kept[step] = r;
      keeps += played.kept ? 1 : 0;
      switches += played.switched ? 1 : 0;
      lines.push(`${STEP_NAME[step]}: ${played.did} = ${sign(r.hands + r.hunch)}`);
      // G-18 FL3: after the third and the sixth game the curtain comes down for an interval
      const act = step === 'repeat' ? 0 : step === 'pair' ? 1 : null;
      if (act === null) await next(step, D.STEPS[i + 1] ?? 'scorecard');
      else {
        await next(step, 'interval');
        const shown = await b.eval('(() => { const g = document.querySelector("[data-interval]"); return { act: Number(g.dataset.interval), drawn: g.querySelector("[data-so-far]").textContent, lamps: [...g.querySelectorAll("[data-act-lamp]")].map((l) => [l.dataset.actLamp, Number(l.dataset.paid)]) }; })()');
        // worked out here from the results kept, not through the screen's own function
        const acts = [['stop', 'count', 'repeat'], ['jump', 'hideseek', 'pair']][act];
        const wantLamps = acts.map((s) => [s, kept[s].hands + kept[s].hunch]);
        expect(shown.act === act && shown.drawn === sign(D.dayScore(kept).points) && JSON.stringify(shown.lamps) === JSON.stringify(wantLamps), `the interval after act ${act + 1} to show its three games and the points so far, got ${JSON.stringify(shown)}`);
        const nextAct = act === 0 ? 'NEXT, ACT II: JUMP · HIDE · PAIR' : 'NEXT, ACT III: SORT · GRAPH · FIND';
        expect((await b.text()).includes(nextAct), `the interval to name the next act, "${nextAct}"`);
        expect(!(await b.text()).includes('in 100'), 'the interval not to say your place');
        await b.sleep(450);
        await b.press('go-on');
        await onScreen(D.STEPS[i + 1]);
      }
    }

    // ---- the scorecard against the nine results kept
    await b.waitFor('document.querySelector("[data-points]")', 5000, 'the scorecard to be drawn');
    const score = D.dayScore(kept);
    const better = D.placeSoFar(card, kept);
    expect(better === kept.find.play.truth, `card ${card}: the scorecard's number (${better}) to be Find yourself's truth (${kept.find.play.truth})`);
    const who = D.dayPersonality(card, score.dares);
    const q = (sel) => b.eval(`document.querySelector(${JSON.stringify(sel)})?.textContent ?? null`);
    expect((await q('[data-points]')) === sign(score.points), `card ${card}: the big number to be ${score.points}, got ${await q('[data-points]')}`);
    expect((await q('[data-hands]')) === `HANDS ${sign(score.hands)} · HUNCH ${sign(score.hunch)}`, `card ${card}: Hands ${score.hands} and Hunch ${score.hunch}, got ${await q('[data-hands]')}`);
    expect((await q('[data-better]')) === `Better than ${better} in 100 today.`, `card ${card}: the sentence to say ${better}, got ${await q('[data-better]')}`);
    expect((await q('[data-find-said]')) === S.saidLine(kept.find, better), `card ${card}: the line under it to be "${S.saidLine(kept.find, better)}", got ${await q('[data-find-said]')}`);
    const lamps = S.footlights(D.dayRecord(card, kept), kept);
    const shown = await b.eval('[...document.querySelectorAll("[data-foot]")].map((g) => [g.dataset.foot, g.querySelector("[data-foot-number]").textContent, g.dataset.state])');
    expect(shown.length === 9, `card ${card}: nine footlights, got ${shown.length}`);
    D.STEPS.forEach((step, i) => {
      expect(shown[i][0] === step, `card ${card}: footlight ${i + 1} to be ${step}, got ${shown[i][0]}`);
      expect(shown[i][1] === sign(score.paid[step]), `card ${card}: ${step}'s footlight to show ${score.paid[step]}, got ${shown[i][1]}`);
      expect(shown[i][2] === lamps[i].state, `card ${card}: ${step}'s footlight to be ${lamps[i].state}, got ${shown[i][2]}`);
    });
    expect(D.STEPS.reduce((t, s) => t + score.paid[s], 0) === score.points, 'the nine footlights to add up to the big number');
    // the record keeps a word; the scorecard shows none (G-18, his "161 no")
    expect((await q('[data-word]')) === null && (await q('[data-word-line]')) === null && !(who && (await b.text()).includes(who.word)), `card ${card}: no personality word on the scorecard`);
    await quiet('on the scorecard');
    return { card, kept, score, better, who, lines, keeps, switches, states: shown.map((s) => s[2]) };
  }

  // a player key under which the four disagree with the twin on both cards, so keep or switch is
  // offered on Pair and both answers to it are played
  const twinOf = (card) => P.pairPickCard(card).twin;
  const disagree = (card, key) => {
    const m = P.pairMeet(card, key);
    return m.four.length > 0 && m.crowd !== null && m.crowd !== undefined && m.crowd !== twinOf(card);
  };
  const A = 43;
  const B = 44;
  const key = Array.from({ length: 400 }, (_, i) => `card-play-key-${i}`).find((k) => disagree(A, k) && disagree(B, k)) ?? 'card-play-key-0';
  expect(D.readForm(A) !== D.readForm(B), `cards ${A} and ${B} to take different forms of the graph read`);

  const a = await playCard(A, { key, peek: true, stopAfter: [450, 700, 350], countOff: 0, meet: 'keep', lever: 'double', goOn: 1, jumpAt: 25, hide: 'best', order: [0, 1, 2, 3, 4], form: 'draw', guess: 70 });
  // the lever on Pair, and Repeat's offers after rounds 1 and 2 (it banks after 2): three chances, two taken
  expect(same(a.score.dares, { taken: 2, offered: 3, cameOff: a.score.dares.cameOff }) && a.keeps >= 1, `card ${A} to take a go-on and the one double of three chances, and to keep once, got ${JSON.stringify(a.score.dares)}, ${a.keeps} kept`);
  expect(a.who !== null, `card ${A}: a day with dares to have a personality word`);

  const c = await playCard(B, { key, peek: false, stopAfter: [600, 300, 800], countOff: 3, meet: 'switch', lever: 'bank', goOn: 0, jumpAt: null, hide: 'worst', order: [0, 1, 3, 2, 4], form: 'select', select: 'up', guess: 30 });
  expect(c.switches >= 1, `card ${B} to switch at least once, got ${c.switches}`);
  // banked on the lever and banked Repeat after round 1: two chances, none taken, and still a word
  expect(same(c.score.dares, { taken: 0, offered: 2, cameOff: 0 }), `card ${B} to take neither of its two chances, got ${JSON.stringify(c.score.dares)}`);
  expect(c.who?.word === 'Careful', `card ${B}: a day of two chances, none taken, to be Careful, got ${c.who?.word}`);

  // with sound on (G-19 part D): the last card's touches were heard (over a hundred sounds in one page's life)
  const heard = await b.eval('[document.documentElement.dataset.sound ?? null, Number(document.documentElement.dataset.sounds ?? 0)]');
  expect(heard[1] > 50 && ['press', 'lamp', 'thud', 'tick', 'result'].includes(heard[0]), 'the card to be played with sound on, got ' + JSON.stringify(heard));
  expect(b.errors.length === 0, 'no page errors, got: ' + b.errors.join('; '));
  const say = (r) => `card ${r.card}: ${r.score.points} points (Hands ${r.score.hands}, Hunch ${r.score.hunch}), better than ${r.better}, dares ${r.score.dares.taken} of ${r.score.dares.offered} with ${r.score.dares.cameOff} come off, ${r.who ? r.who.word : 'no word'}; paid ${D.STEPS.map((s) => `${s} ${sign(r.score.paid[s])}`).join(', ')}`;
  for (const r of [a, c]) {
    console.log(`card ${r.card}, step by step:`);
    for (const l of r.lines) console.log('  ' + l);
    console.log('  footlights: ' + r.states.join(' '));
  }
  console.log(`card: two whole cards from Home to the scorecard by tap and drag, nine steps in order, no notice, no page error; the scorecard equals dayScore, placeSoFar (Find's own truth) and dayPersonality of the nine results kept (${say(a)} | ${say(c)})`);
} finally {
  await b?.close();
  await vite.close();
}
