<script lang="ts">
  // Stop on the open track (picked screens 2 and 3, and the peek, u2p and u2q; tasks/G-07-stop.md).
  // No notch. One lit bulb, yours, runs back and forth along the bar of thirteen; its beam falls
  // down the seats under it. Tap to stop it where nobody else does. One go (G-20 ruling 180; it was three); the crowd stays
  // dark until the reveal. G-24: it opens on its card over the closed curtains (X1, 1b); once they
  // are open, from card 2 on, a look at where the test 100 stopped is offered (1b′); then the
  // light starts by itself (ruling 265). A small footlight a game on the stage's edge says where you
  // are in the card. The clock is the signed Stop's (markerAt); every number shown comes from lib/rules.
  import { click as sound } from '../lib/click';
  import Beam from '../components/stage/Beam.svelte';
  import BulbBar from '../components/stage/BulbBar.svelte';
  import Call from '../components/stage/Call.svelte';
  import Footlights from '../components/understood/Footlights.svelte';
  import CurtainCard from '../components/understood/CurtainCard.svelte';
  import Plate from '../components/understood/Plate.svelte';
  import Dots from '../components/stage/Dots.svelte';
  import House from '../components/stage/House.svelte';
  import NextButton from '../components/stage/NextButton.svelte';
  import Score from '../components/stage/Score.svelte';
  import Shade from '../components/stage/Shade.svelte';
  import Stage from '../components/stage/Stage.svelte';
  import Tag from '../components/stage/Tag.svelte';
  import TopStage from '../components/stage/TopStage.svelte';
  import TwoButtons from '../components/stage/TwoButtons.svelte';
  import { stopParams } from '../lib/config';
  import { markerAt, round } from '../lib/events/stop';
  import { dareStopCard } from '../lib/rules/dare';
  import { PLAIN_CAPTION, placeOf, stepResult, type StepId, type StepResult } from '../lib/rules/for-day';
  import { signSub } from '../lib/rules/for-scorecard';
  import { openStopPoints, peekField, stopFields } from '../lib/rules/for-stop';
  import { BAR, stopColumn } from '../lib/rules/for-stop-reveal';
  import { columns, CX, type BulbKind } from '../lib/stage';
  import { tokenMs } from '../lib/tokens';

  let { card, results, onstart, onresult, onnext }: { card: number; results: Partial<Record<StepId, StepResult>>; onstart: () => void; onresult: (r: StepResult) => void; onnext: () => void } = $props();

  const p = stopParams();
  const PILE = 8; // the tallest pile of cards, so your card has a seat to stand on above it
  const goes = $derived(dareStopCard(card).goes);
  const fields = $derived(stopFields(card));
  const yesterday = $derived(peekField(card));

  // G-24 (rulings 254, 259, 265): card: the instruction card over the closed curtains (X1, 1b).
  // offer: the look at the test 100, from card 2 on, once the curtains are open (1b′). ready: a
  // beat with the bar dark, then the light starts by itself: no Tap to start, so no tap can start
  // and stop it at once. running: the bulb runs. between: it rests where you stopped it. reveal:
  // the crowd's cards go up.
  type Phase = 'card' | 'offer' | 'ready' | 'running' | 'between' | 'reveal';
  let phase = $state('card' as Phase);
  const LINES = ['Stop the light where the', 'fewest of the test 100 stopped.']; // his words, G-24 1b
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
  let guardUntil = 0; // a tap already on its way as the light starts (no tap starts it since G-24) is not a stop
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
  let keyed = $state(false); // the card's Ready came from a keyboard: the focus follows the play (review 1)
  /** The curtains are open: the offer, or (with nothing to look at) the beat before the light. */
  function opened(byKey: boolean) {
    if (phase !== 'card') return;
    keyed = byKey;
    if (yesterday) {
      offerAt = performance.now();
      phase = 'offer';
    } else soon();
  }
  function answer(look: boolean) {
    // not from the click of the tap that brought the offer up, which lands where its buttons are
    if (phase !== 'offer' || performance.now() - offerAt < tokenMs('--dur-step')) return;
    peeked = look; // the choice is part of the play: it is stored with the result (soon() begins it)
    // after an answer the beat is longer, so the second tap of a slow double tap on No or Show me
    // lands while the bar is dark and the call dim, not on the running light (review 2: a guard
    // while the light ran dropped real stops with no sign)
    soon(tokenMs('--dur-offer-beat'));
  }
  /** A beat with the bar dark and the call dim, then go 1 starts by itself. */
  function soon(beat = tokenMs('--dur-step')) {
    phase = 'ready';
    begin();
    pause = setTimeout(() => {
      run();
      // a tap already on its way as the light starts is not a stop
      guardUntil = started + tokenMs('--dur-tap');
    }, beat);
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
    if (phase === 'ready' && tapEl && keyed) tapEl.focus({ preventScroll: true });
  });
  // the offer, reached from a keyboard: its first button takes the focus
  let offerEl: SVGGElement | undefined = $state();
  $effect(() => {
    if (phase === 'offer' && offerEl && keyed) offerEl.querySelector<SVGGElement>('[data-btn=a]')?.focus({ preventScroll: true });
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
  // the offer shows what a look is with an even, faint pile, not the test 100's, and no label over
  // it: No stays blind and nothing on screen claims to be where they stopped (ruling 167)
  const STAND_IN = 3;
  // the offer's dark overlay and where its shade starts (and the play's), shared with the card's
  // backdrop so what is behind the curtains is the screen it opens on (ruling 273, review 1). The
  // reveal's shade is its own (it lays out the score), so it keeps its own number.
  const OVERLAY = 0.82;
  const OFFER_SHADE = 520;
  const PLAY_SHADE = 560;
  const standIn = CX.map(() => STAND_IN);

  // the reveal: the test 100's stops today, the one go (three before G-20) on the house, and yours among them
  const crowd = $derived(columns(fields.flat(), 0, 1, BAR, PILE));
  const points = $derived(result ? result.hunch : 0);
  // ruling 279 (his S1): the reveal has no headline (ruling 259's "More stopped somewhere busier"
  // confused him); the plate on your bulb says how many stopped there, and the score its place
  const here = $derived(fields.length && mine.length ? Math.round((100 * fields[0].filter((x) => stopColumn(x) === mine[0]).length) / Math.max(1, fields[0].length)) : 0);
  // the card's picture: an uneven house with one quiet seat, the light falling on it (an example,
  // not the day's)
  const EXAMPLE = [5, 7, 4, 6, 8, 1, 6, 7, 5, 3, 6, 8, 5];
  const QUIET = 5;

</script>

{#if phase === 'card'}
  <Stage label={`Stop, ${signSub('stop')}: ${LINES.join(' ')}`}>
    <!-- ruling 273: behind the curtains, the screen Stop opens on, from the first frame: with a look
         to offer, the offer's even stand-in under its dark overlay; with none, the bare house; the
         tag on both. The offer's question and buttons come once the curtains are open. -->
    <g data-state="card" data-cards={yesterday ? standIn.join(' ') : none.join(' ')}>
      <TopStage />
      <BulbBar y={204} states={[]} />
      <House counts={yesterday ? standIn : none} />
      {#if yesterday}<rect x="0" y="252" width="390" height="468" opacity={OVERLAY} style="fill:var(--dark)" />{/if}
      <Tag label="STOP" gel="var(--stop)" />
      <Footlights y={250} {results} at="stop" />
      <Shade y={yesterday ? OFFER_SHADE : PLAY_SHADE} />
      <CurtainCard step="stop" lines={LINES} onready={opened}>
        {#snippet picture()}
          <clipPath id="cc-stop-pic"><rect x="40" y="186" width="310" height="250" /></clipPath>
          <g clip-path="url(#cc-stop-pic)" data-example>
            <g transform="translate(78 96) scale(.6)">
              <BulbBar y={204} states={CX.map((_, c): BulbKind => (c === QUIET ? 'you' : 'off'))} />
              <House counts={EXAMPLE} />
              <Beam x={CX[QUIET]} />
            </g>
          </g>
        {/snippet}
      </CurtainCard>
    </g>
  </Stage>
{:else if phase === 'offer'}
  <Stage label="Stop: see where yesterday's test 100 stopped?">
    <g data-state="offer" data-cards={standIn.join(' ')} bind:this={offerEl}>
      <TopStage />
      <BulbBar y={204} states={[]} />
      <House counts={standIn} />
      <rect x="0" y="252" width="390" height="468" opacity={OVERLAY} style="fill:var(--dark)" />
      <Tag label="STOP" gel="var(--stop)" />
      <Footlights y={250} {results} at="stop" />
      <Shade y={OFFER_SHADE} />
      <text x="195" y="580" class="t-body line cream mid">See where yesterday's test 100 stopped?</text>
      <TwoButtons y={606} a="No" b="Show me" ona={() => answer(false)} onb={() => answer(true)} />
    </g>
  </Stage>
{:else if phase === 'reveal' && result}
  <Stage label="Stop: where the test 100 stopped, and your score">
    <g data-state="reveal" data-points={points} data-places={JSON.stringify((result.play as { places: number[] }).places)} data-peeked={(result.play as { peeked: boolean }).peeked}>
      <Tag label="STOP" gel="var(--stop)" />
      <TopStage />
      <BulbBar y={204} states={CX.map((_, c) => (mine.includes(c) ? 'you' : 'off'))} />
      <House counts={crowd} you={mine} rise />
      {#if mine.length}<g data-here={here}><Plate x={CX[mine[0]]} y={178} text="YOU · {here} HERE" lead={[CX[mine[0]], 185, CX[mine[0]], 196]} /></g>{/if}
      <Footlights y={250} {results} at="stop" />
      <Shade y={560} />
      <Score value={points} caption={PLAIN_CAPTION} better />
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
      {#if peeked}<Dots x={195} y={239} text="THE TEST 100" size="s" paint="var(--crowd)" wide />{/if}
      <Footlights y={250} {results} at="stop" />
      <Shade y={PLAY_SHADE} />
      <!-- G-24: the card said it; while you play, the call alone (dim until the light runs) -->
      <g bind:this={tapEl} class="hit" role="button" tabindex="0" aria-label="Stop the light" aria-disabled={phase !== 'running'} data-btn="tap" onpointerdown={press} onclick={click} onkeydown={key}>
        <rect width="390" height="720" fill="transparent" />
        <g opacity={phase === 'running' ? 1 : 0.35}>
          <Call text="Tap to stop" note={goes.length === 1 ? goesNote : `GO ${go + 1} OF ${goes.length}`} />
        </g>
      </g>
    </g>
  </Stage>
{/if}
