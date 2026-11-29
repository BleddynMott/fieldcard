<script lang="ts">
  // Stop on the open track (picked screens 2 and 3, and the peek, u2p and u2q; tasks/G-07-stop.md).
  // No notch. One lit bulb, yours, runs back and forth along the bar of thirteen; its beam falls
  // down the seats under it. Tap to stop it where nobody else does. One go (G-20 ruling 180; it was three); the crowd stays
  // dark until the reveal. G-18 S1: it opens on its sign over the bar, the light runs once by
  // itself, and one line sits above your thumb; a small footlight a game on the stage's edge say where
  // you are in the card. From card 2 on, the free look at yesterday is asked second, by its
  // buttons, after the first tap. The clock is the signed Stop's (markerAt); every number shown
  // comes from lib/rules.
  import { click as sound } from '../lib/click';
  import Beam from '../components/stage/Beam.svelte';
  import BulbBar from '../components/stage/BulbBar.svelte';
  import Call from '../components/stage/Call.svelte';
  import Footlights from '../components/understood/Footlights.svelte';
  import StepSign from '../components/understood/StepSign.svelte';
  import Dots from '../components/stage/Dots.svelte';
  import House from '../components/stage/House.svelte';
  import NextButton from '../components/stage/NextButton.svelte';
  import Score from '../components/stage/Score.svelte';
  import Shade from '../components/stage/Shade.svelte';
  import Stage from '../components/stage/Stage.svelte';
  import Tag from '../components/stage/Tag.svelte';
  import Title from '../components/stage/Title.svelte';
  import TopStage from '../components/stage/TopStage.svelte';
  import TwoButtons from '../components/stage/TwoButtons.svelte';
  import { stopParams } from '../lib/config';
  import { markerAt, round } from '../lib/events/stop';
  import { dareStopCard } from '../lib/rules/dare';
  import { PLAIN_CAPTION, placeOf, stepResult, type StepId, type StepResult } from '../lib/rules/for-day';
  import { signSub } from '../lib/rules/for-scorecard';
  import { openStopPoints, peekField, stopFields } from '../lib/rules/for-stop';
  import { BAR, crowdedThird, goScores, stopColumn } from '../lib/rules/for-stop-reveal';
  import { columns, CX, type BulbKind } from '../lib/stage';
  import { tokenMs } from '../lib/tokens';

  let { card, results, onstart, onresult, onnext }: { card: number; results: Partial<Record<StepId, StepResult>>; onstart: () => void; onresult: (r: StepResult) => void; onnext: () => void } = $props();

  const p = stopParams();
  const PILE = 8; // the tallest pile of cards, so your card has a seat to stand on above it
  const goes = $derived(dareStopCard(card).goes);
  const fields = $derived(stopFields(card));
  const yesterday = $derived(peekField(card));

  // intro: the sign, and the light running once by itself (G-18 S1). offer: the peek, after the
  // first tap. ready: after the peek, the bar is dark until your tap. running: the bulb runs.
  // between: it rests where you stopped it. reveal: the crowd's cards go up.
  type Phase = 'intro' | 'offer' | 'ready' | 'running' | 'between' | 'reveal';
  let phase = $state('intro' as Phase);
  /** The game's place in the day, for its sign: ACT I · 1 OF 3 (G-18 FL3). */
  const ORDINAL = signSub('stop');
  const LINE = 'Stop the light where the fewest crowd members did.'; // his words (G-23 B2)
  const LINE_TOP = 'Stop the light where the '; // its space kept in the string: Svelte trims it from markup
  const LINE_FOOT = 'fewest crowd members did.';

  // the light runs once along the bar by itself, at go 1's own speed, then goes dark: nothing is
  // scored and the clock has not started. Decoration: still, half way along, under reduced motion.
  let demo = $state(-1);
  let demoTrail: 1 | -1 = $state(1);
  let demoFrame = 0;
  $effect(() => {
    if (phase !== 'intro') return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      demo = 0.5;
      return;
    }
    const t0 = performance.now();
    const step = () => {
      const m = markerAt(performance.now() - t0, goes[0]);
      if (m.dir < 0) return void (demo = -1); // one run along the bar, and it is gone
      demo = m.pos;
      demoTrail = m.dir;
      demoFrame = requestAnimationFrame(step);
    };
    demoFrame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(demoFrame);
  });
  const demoCol = $derived(demo < 0 ? -1 : stopColumn(demo));
  const demoBar = $derived(CX.map((_, c): BulbKind => (c === demoCol ? 'on' : demoCol >= 0 && (c === demoCol - demoTrail || c === demoCol - 2 * demoTrail) ? 'dim' : 'off')));
  let peeked = $state(false);
  let go = $state(0);
  // how many goes, said under the call: one since G-20 ruling 180
  // G-23 B2: one go needs no note
  const goesNote = $derived(goes.length === 1 ? '' : `${goes.length} GOES`);
  let pos = $state(0);
  let dir: 1 | -1 = $state(1);
  let places: number[] = $state([]);
  let result = $state(null as StepResult | null);
  let begun = false;
  let started = 0;
  let guardUntil = 0; // a second tap this soon after the tap that started the light is the same tap
  let tapEl: SVGGElement | undefined = $state();
  let frame = 0;
  let pause: ReturnType<typeof setTimeout> | undefined;

  function begin() {
    if (!begun) {
      begun = true;
      onstart();
    }
  }

  let offerAt = 0;
  let answeredAt = 0; // a tap on the heels of the answer is the answer's own, not a start
  let byKey = false; // the intro was answered from a keyboard: its focus goes on to the offer
  function answer(look: boolean) {
    // not from the click of the tap that brought the offer up, which lands where its buttons are
    if (phase !== 'offer' || performance.now() - offerAt < tokenMs('--dur-step')) return;
    peeked = look;
    begin(); // the choice is part of the play: it is stored with the result
    answeredAt = performance.now();
    phase = 'ready';
  }

  function run() {
    phase = 'running';
    started = performance.now();
    pos = 0;
    dir = 1;
    tick();
  }

  function tick() {
    const m = markerAt(performance.now() - started, goes[go]);
    pos = m.pos;
    dir = m.dir;
    frame = requestAnimationFrame(tick);
  }

  function press(e: Event) {
    e.preventDefault();
    // one finger, the main button; a held key is one press
    if (e instanceof PointerEvent && (e.button > 0 || !e.isPrimary)) return;
    if (e instanceof KeyboardEvent && e.repeat) return;
    if (phase === 'intro') {
      cancelAnimationFrame(demoFrame);
      // the peek is asked second, by its buttons (S1); with none to ask, the first tap starts go 1
      if (yesterday) {
        offerAt = performance.now();
        // a keyboard, or a click with no finger behind it (a screen reader's, which Chrome sends as
        // a PointerEvent of type click): its focus goes on to the offer
        byKey = e instanceof KeyboardEvent || e.type === 'click';
        sound('press');
        return void (phase = 'offer');
      }
    }
    // the second tap of a double tap on Play blind or Peek lands on the play: it does not start go 1
    if (phase === 'ready' && performance.now() - answeredAt < tokenMs('--dur-step')) return;
    if (phase === 'intro' || phase === 'ready') {
      sound('press');
      begin();
      run();
      guardUntil = started + tokenMs('--dur-slide');
      return;
    }
    if (phase !== 'running') return;
    // judged where the bulb was when the finger landed, not when this ran
    const now = performance.now();
    const at = e.timeStamp > started && e.timeStamp <= now ? e.timeStamp : now;
    if (at < guardUntil) return;
    sound('lamp'); // the light stops on the tap itself (G-19 part D)
    cancelAnimationFrame(frame);
    const m = markerAt(at - started, goes[go]);
    pos = round(m.pos, 4);
    dir = m.dir;
    places = [...places, pos];
    phase = 'between';
    if (places.length >= goes.length) {
      // G-23 ruling 241: the number is how many in 100 of the crowd your stop beats
      result = stepResult('stop', placeOf(card, 'stop', openStopPoints(places, fields)), { play: { places: [...places], peeked } });
      onresult(result);
      pause = setTimeout(() => (phase = 'reveal'), p.pauseBetweenGoesMs);
    } else {
      pause = setTimeout(() => {
        go += 1;
        run();
      }, p.pauseBetweenGoesMs);
    }
  }

  function key(e: KeyboardEvent) {
    if (e.key === 'Enter' || e.key === ' ') press(e);
  }
  // a click with no finger behind it (a screen reader's): a finger's was handled as it landed
  function click(e: MouseEvent) {
    if (e.detail === 0) press(e);
  }
  // the offer's button is gone once it is answered: hand the keyboard to the play
  $effect(() => {
    if (phase === 'ready' && tapEl && yesterday) tapEl.focus({ preventScroll: true });
  });
  // the intro's tap is gone once the offer shows: hand the keyboard to Play blind
  let offerEl: SVGGElement | undefined = $state();
  $effect(() => {
    if (phase === 'offer' && offerEl && byKey) offerEl.querySelector<SVGGElement>('[data-btn=a]')?.focus({ preventScroll: true });
  });

  $effect(() => () => {
    cancelAnimationFrame(frame);
    cancelAnimationFrame(demoFrame);
    clearTimeout(pause);
  });

  // play: the lit bulb, the last of its light on the two behind it, a tick under each earlier go's stop
  const col = $derived(stopColumn(pos));
  const lit = $derived(phase === 'running' || phase === 'between');
  const bar = $derived(CX.map((_, c): BulbKind => (!lit ? 'off' : c === col ? 'you' : phase === 'running' && (c === col - dir || c === col - 2 * dir) ? 'trail' : 'off')));
  const mine = $derived(places.map((x) => stopColumn(x)));
  const ticks = $derived(mine.slice(0, go));
  const none = CX.map(() => 0);
  const yesterdayCards = $derived(yesterday ? columns(yesterday, 0, 1, BAR, PILE) : none);
  // the offer shows what a peek is with an even, faint pile, not yesterday's, and no YESTERDAY
  // over it: "Play blind" stays blind and nothing on screen claims to be yesterday (ruling 167)
  const STAND_IN = 3;
  const standIn = CX.map(() => STAND_IN);

  // the reveal: everyone's stops today, the one go (three before G-20) on the house, and yours among them
  const crowd = $derived(columns(fields.flat(), 0, 1, BAR, PILE));
  const points = $derived(result ? result.hunch : 0);
  const fact = $derived(crowdedThird(fields));
  // G-23 B3: "in 100", as every game says it, and no second line
  const factLines = $derived(fact ? [`${fact.share} in 100 stopped`, fact.third === 'middle' ? 'in the middle.' : `on the ${fact.third}.`] : ['Nobody else', 'played today.']);

  // each go's number stands over its bulb. Big when the three stand clear of each other; when
  // two stops are close the numbers go smaller and stack, in the order you played them.
  const TIERS: { size: 'l' | 'm' | 's'; em: number; ys: number[] }[] = [
    { size: 'l', em: 22, ys: [178] },
    { size: 'm', em: 15, ys: [180, 164] },
    { size: 's', em: 13, ys: [182, 168, 154] },
  ];
  const labels = $derived.by(() => {
    if (phase !== 'reveal') return [];
    const each = goScores(places, fields).map((s, i) => ({ text: String(s), x: CX[stopColumn(places[i])], i }));
    for (const tier of TIERS) {
      const rows: [number, number][][] = tier.ys.map(() => []);
      const out: { text: string; x: number; y: number; size: string; i: number }[] = [];
      for (const l of each) {
        const half = (l.text.length * tier.em * 0.62) / 2 + tier.em * 0.3; // room between two numbers, so they never read as one
        const k = rows.findIndex((row) => row.every(([a, b]) => l.x + half <= a || l.x - half >= b));
        if (k < 0) break;
        rows[k].push([l.x - half, l.x + half]);
        out.push({ ...l, y: tier.ys[k], size: tier.size });
      }
      if (out.length === each.length) return out;
    }
    return [];
  });
</script>

{#if phase === 'intro'}
  <Stage label={`Stop, ${ORDINAL}: ${LINE}`}>
    <g data-state="intro" data-demo={demoCol}>
      <TopStage />
      <BulbBar y={204} states={demoBar} />
      <House counts={none} />
      <rect x="0" y="252" width="390" height="468" opacity=".25" style="fill:var(--dark)" />
      <Footlights y={250} {results} at="stop" />
      <!-- the demonstration's beam is warm, not yours: it is not your go yet -->
      {#if demoCol >= 0}
        <path d="M{CX[demoCol] - 9} 214 L{CX[demoCol] - 30} 600 H{CX[demoCol] + 30} L{CX[demoCol] + 9} 214Z" opacity=".3" filter="url(#fc-blur6)" style="fill:var(--amber)" />
        <path d="M{CX[demoCol] - 5} 214 L{CX[demoCol] - 15} 600 H{CX[demoCol] + 15} L{CX[demoCol] + 5} 214Z" opacity=".16" filter="url(#fc-blur3)" style="fill:var(--beam)" />
      {/if}
      <StepSign y={34} h={98} name="STOP" sub={ORDINAL} />
      <Shade y={540} />
      <!-- his line runs past the stage in one: two lines, one sentence (the first keeps its space) -->
      <text x="195" y="576" class="t-body line cream mid" data-line><tspan x="195">{LINE_TOP}</tspan><tspan x="195" dy="24">{LINE_FOOT}</tspan></text>
      <g bind:this={tapEl} class="hit" role="button" tabindex="0" aria-label={yesterday ? 'Begin: first, a look at yesterday is offered' : 'Start'} data-btn="tap" onpointerdown={press} onclick={click} onkeydown={key}>
        <rect width="390" height="720" fill="transparent" />
        <Call text="Tap to start" note={goesNote} y={652} />
      </g>
    </g>
  </Stage>
{:else if phase === 'offer'}
  <Stage label="Stop: see where everyone stopped yesterday?">
    <g data-state="offer" data-cards={standIn.join(' ')} bind:this={offerEl}>
      <TopStage />
      <BulbBar y={204} states={[]} />
      <House counts={standIn} />
      <rect x="0" y="252" width="390" height="468" opacity=".82" style="fill:var(--dark)" />
      <Tag label="STOP" gel="var(--stop)" />
      <Footlights y={250} {results} at="stop" />
      <Shade y={520} />
      <text x="195" y="566" class="t-body line cream mid">See where everyone</text>
      <text x="195" y="588" class="t-body line cream mid">stopped yesterday?</text>
      <TwoButtons y={606} a="Play blind" b="Peek" ona={() => answer(false)} onb={() => answer(true)} />
    </g>
  </Stage>
{:else if phase === 'reveal' && result}
  <Stage label="Stop: where everyone stopped, and your score">
    <g data-state="reveal" data-points={points} data-places={JSON.stringify((result.play as { places: number[] }).places)} data-peeked={(result.play as { peeked: boolean }).peeked}>
      <Tag label="STOP" gel="var(--stop)" />
      <Title lines={factLines} />
      <TopStage />
      {#each labels as l (l.i)}
        <text x={l.x} y={l.y} class="t-dots dots-{l.size} num mid" data-go-score={l.text} data-col={mine[l.i]}>{l.text}</text>
      {/each}
      <BulbBar y={204} states={CX.map((_, c) => (mine.includes(c) ? 'you' : 'off'))} />
      <House counts={crowd} you={mine} rise />
      <Footlights y={250} {results} at="stop" />
      <Shade y={560} />
      <Score value={points} caption={PLAIN_CAPTION} />
      <NextButton onclick={onnext} />
    </g>
  </Stage>
{:else}
  <Stage label="Stop: tap to stop the light over empty seats">
    <g data-state={phase} data-go={go + 1} data-column={lit ? col : ''} data-peeked={peeked}>
      <Tag label="STOP" gel="var(--stop)" />
      <TopStage />
      <BulbBar y={204} states={bar} />
      <House counts={peeked ? yesterdayCards : none} rise={peeked} />
      {#if peeked}<rect x="0" y="252" width="390" height="468" opacity=".5" style="fill:var(--dark)" />{/if}
      {#if lit}<Beam x={CX[col]} />{/if}
      {#each ticks as c, i (i)}
        <path d="M{CX[c]} {peeked ? 223 : 226} v{peeked ? 4 : 10}" stroke-width="4" stroke-linecap="round" style="stroke:var(--you)" />
        <circle cx={CX[c]} cy={peeked ? 225 : 231} r={peeked ? 7 : 9} opacity=".4" filter="url(#fc-blur3)" style="fill:var(--you)" />
      {/each}
      {#if peeked}<Dots x={195} y={239} text="YESTERDAY" size="s" paint="var(--crowd)" wide />{/if}
      <Footlights y={250} {results} at="stop" />
      <Shade y={560} />
      <!-- his line runs past the stage in one: two lines, one sentence (the first keeps its space) -->
      <text x="195" y="576" class="t-body line cream mid" data-line><tspan x="195">{LINE_TOP}</tspan><tspan x="195" dy="24">{LINE_FOOT}</tspan></text>
      <g bind:this={tapEl} class="hit" role="button" tabindex="0" aria-label={phase === 'ready' ? 'Start' : 'Stop the light'} aria-disabled={phase === 'between'} data-btn="tap" onpointerdown={press} onclick={click} onkeydown={key}>
        <rect width="390" height="720" fill="transparent" />
        <g opacity={phase === 'between' ? 0.35 : 1}>
          <Call text={phase === 'ready' ? 'Tap to start' : 'Tap to stop'} note={goes.length === 1 ? goesNote : `GO ${go + 1} OF ${goes.length}`} />
        </g>
      </g>
    </g>
  </Stage>
{/if}
