<script lang="ts">
  // Stop on the open track (picked screens 2 and 3, and the peek, u2p and u2q; tasks/G-07-stop.md).
  // No notch. One lit bulb, yours, runs back and forth along the bar of thirteen; its beam falls
  // down the seats under it. Tap to stop it where nobody else does. Three goes; the crowd stays
  // dark until the reveal. From card 2 on, a free look at yesterday is offered once, first.
  // The clock is the signed Stop's (markerAt); every number shown comes from lib/rules.
  import Beam from '../components/stage/Beam.svelte';
  import BulbBar from '../components/stage/BulbBar.svelte';
  import Call from '../components/stage/Call.svelte';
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
  import { values } from '../lib/rules/field';
  import { fieldsFor } from '../lib/rules/fields';
  import { stepResult, type StepId, type StepResult } from '../lib/rules/for-day';
  import { openStopPoints, peekField, simPeekLine } from '../lib/rules/for-stop';
  import { BAR, crowdedThird, goScores, stopColumn } from '../lib/rules/for-stop-reveal';
  import { columns, CX, type BulbKind } from '../lib/stage';
  import { tokenMs } from '../lib/tokens';

  let { card, onstart, onresult, onnext }: { card: number; results: Partial<Record<StepId, StepResult>>; onstart: () => void; onresult: (r: StepResult) => void; onnext: () => void } = $props();

  const p = stopParams();
  const PILE = 8; // the tallest pile of cards, so your card has a seat to stand on above it
  const goes = $derived(dareStopCard(card).goes);
  const fields = $derived(fieldsFor(card).openStop.places.map((go) => values(go)));
  const yesterday = $derived(peekField(card));

  // offer: the peek. ready: the bar is dark until your first tap. running: the bulb runs.
  // between: it rests where you stopped it. reveal: the crowd's cards go up.
  type Phase = 'offer' | 'ready' | 'running' | 'between' | 'reveal';
  // svelte-ignore state_referenced_locally
  let phase = $state((yesterday ? 'offer' : 'ready') as Phase);
  let peeked = $state(false);
  let go = $state(0);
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

  function answer(look: boolean) {
    if (phase !== 'offer') return;
    peeked = look;
    begin(); // the choice is part of the play: it is stored with the result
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
    if (phase === 'ready') {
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
    cancelAnimationFrame(frame);
    const m = markerAt(at - started, goes[go]);
    pos = round(m.pos, 4);
    dir = m.dir;
    places = [...places, pos];
    phase = 'between';
    if (places.length >= goes.length) {
      result = stepResult('stop', openStopPoints(places, fields), { play: { places: [...places], peeked } });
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

  $effect(() => () => {
    cancelAnimationFrame(frame);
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

  // the reveal: everyone's stops today, the three goes on one house, and yours among them
  const crowd = $derived(columns(fields.flat(), 0, 1, BAR, PILE));
  const points = $derived(result ? result.hunch : 0);
  const fact = $derived(crowdedThird(fields));
  const factLines = $derived(fact ? [`${fact.share}% stopped`, fact.third === 'middle' ? 'in the middle.' : `on the ${fact.third}.`] : ['Nobody else', 'played today.']);
  const peekers = $derived(result ? simPeekLine(card, { peeked, points }) : null);
  const peekersLine = $derived(peekers ? `Peekers scored ${peekers.peekers} today. The rest, ${peekers.rest}.` : '');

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

{#if phase === 'offer'}
  <Stage label="Stop: peek at yesterday?">
    <g data-state="offer">
      <Tag label="STOP" gel="var(--stop)" />
      <Title lines={['Peek at', 'yesterday?']} sub="It might help. It might not." />
      <TopStage />
      <BulbBar y={204} states={[]} />
      <House counts={none} />
      <rect x="0" y="252" width="390" height="468" opacity=".25" style="fill:var(--dark)" />
      <Shade y={540} />
      <TwoButtons y={606} a="Play blind" b="Peek" ona={() => answer(false)} onb={() => answer(true)} />
    </g>
  </Stage>
{:else if phase === 'reveal' && result}
  <Stage label="Stop: where everyone stopped, and your score">
    <g data-state="reveal" data-points={points} data-places={JSON.stringify((result.play as { places: number[] }).places)} data-peeked={(result.play as { peeked: boolean }).peeked}>
      <Tag label="STOP" gel="var(--stop)" />
      <Title lines={factLines} sub={peekersLine} />
      <TopStage />
      {#each labels as l (l.i)}
        <text x={l.x} y={l.y} class="t-dots dots-{l.size} num mid" data-go-score={l.text} data-col={mine[l.i]}>{l.text}</text>
      {/each}
      <BulbBar y={204} states={CX.map((_, c) => (mine.includes(c) ? 'you' : 'off'))} />
      <House counts={crowd} you={mine} rise />
      <Shade y={560} />
      <Score value={points} caption="OF 100" />
      <NextButton onclick={onnext} />
    </g>
  </Stage>
{:else}
  <Stage label="Stop: tap to stop the light where nobody else does">
    <g data-state={phase} data-go={go + 1} data-column={lit ? col : ''} data-peeked={peeked}>
      <Tag label="STOP" gel="var(--stop)" />
      <Title lines={['Stop where', 'nobody does.']} sub="Empty spots pay more." />
      <TopStage />
      <BulbBar y={204} states={bar} />
      <House counts={peeked ? yesterdayCards : none} rise={peeked} />
      {#if peeked}<rect x="0" y="252" width="390" height="468" opacity=".5" style="fill:var(--dark)" />{/if}
      {#if lit}<Beam x={CX[col]} />{/if}
      {#each ticks as c, i (i)}
        <path d="M{CX[c]} {peeked ? 223 : 226} v{peeked ? 4 : 10}" stroke-width="4" stroke-linecap="round" style="stroke:var(--you)" />
        <circle cx={CX[c]} cy={peeked ? 225 : 231} r={peeked ? 7 : 9} opacity=".4" filter="url(#fc-blur3)" style="fill:var(--you)" />
      {/each}
      {#if peeked}<Dots x={195} y={244} text="YESTERDAY" size="s" paint="var(--crowd)" wide />{/if}
      <Shade y={560} />
      <g bind:this={tapEl} class="hit" role="button" tabindex="0" aria-label={phase === 'ready' ? 'Start' : 'Stop the light'} aria-disabled={phase === 'between'} data-btn="tap" onpointerdown={press} onclick={click} onkeydown={key}>
        <rect width="390" height="720" fill="transparent" />
        <g opacity={phase === 'between' ? 0.35 : 1}>
          <Call text={phase === 'ready' ? 'Tap to start' : 'Tap to stop'} note="GO {go + 1} OF {goes.length}" />
        </g>
      </g>
    </g>
  </Stage>
{/if}
