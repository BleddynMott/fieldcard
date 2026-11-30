<script lang="ts">
  // Count (picked screens 4 to 7). The signed game's figures cross the boards once; the lit ones
  // are the ones to count. You slide your lamp along the arc rail to your number and lock it in,
  // meet the crowd's answer (keep or switch, every day: G-19 ruling 170), throw the lever on a day Count offers it (double or
  // bank; one lever a day, on Pair since G-20 ruling 178), and see the truth.
  // Every score comes from src/lib/rules/for-count.ts, which calls the rules; this file draws.
  // G-24 B2 (2a, ruling 272): it opens on its card over the closed curtains, the game drawn behind
  // them as it will start; once they are open there is nothing to read, only Lock in.
  import { tick } from 'svelte';
  import ArcRail from '../components/count/ArcRail.svelte';
  import Figure from '../components/count/Figure.svelte';
  import Footlights from '../components/understood/Footlights.svelte';
  import CurtainCard from '../components/understood/CurtainCard.svelte';
  import Ask from '../components/lever/Ask.svelte';
  import Paid from '../components/lever/Paid.svelte';
  import Apron from '../components/stage/Apron.svelte';
  import Beam from '../components/stage/Beam.svelte';
  import Boards from '../components/stage/Boards.svelte';
  import Button from '../components/stage/Button.svelte';
  import Curtains from '../components/stage/Curtains.svelte';
  import FlapNumber from '../components/stage/FlapNumber.svelte';
  import Heads from '../components/stage/Heads.svelte';
  import House from '../components/stage/House.svelte';
  import NextButton from '../components/stage/NextButton.svelte';
  import Rail from '../components/stage/Rail.svelte';
  import Shade from '../components/stage/Shade.svelte';
  import Stage from '../components/stage/Stage.svelte';
  import Tag from '../components/stage/Tag.svelte';
  import Title from '../components/stage/Title.svelte';
  import TopStage from '../components/stage/TopStage.svelte';
  import TwoButtons from '../components/stage/TwoButtons.svelte';
  import Wash from '../components/stage/Wash.svelte';
  import { countParams } from '../lib/config';
  import { generateCount } from '../lib/events/count';
  import type { DareChoice } from '../lib/rules/dare';
  import { countDay, countFinal, countOutcome, hill, meetRail, meetTitle, revealRail, type CountOutcome } from '../lib/rules/for-count';
  import { doubles, type StepId, type StepResult } from '../lib/rules/for-day';
  import type { Meet } from '../lib/rules/read';
  import { CX } from '../lib/stage';
  import { heldNext } from '../lib/press';
  import { tokenMs } from '../lib/tokens';

  let { card, results, onstart, onresult, onnext }: { card: number; results: Partial<Record<StepId, StepResult>>; onstart: () => void; onresult: (r: StepResult) => void; onnext: () => void } = $props();

  const gel = 'var(--count)';
  const p = countParams();
  const game = $derived(generateCount(card));
  const day = $derived(countDay(card));

  // the stage the troupe crosses: the horizon, the stage front, and a lane for each of the game's
  const hz = 170;
  const front = 412;
  const laneY = (lane: number) => 226 + (lane * 160) / Math.max(1, p.lanes - 1);
  const sizeAt = (y: number) => 0.62 + ((y - hz) / (388 - hz)) * 0.74;
  // the wings: just behind the curtains' edges, so a figure is in sight for nearly all of its crossing
  const wingLeft = 22;
  const wingRight = 368;
  const troupe = $derived(game.figures.map((f, i) => ({ ...f, i, y: laneY(f.lane), lit: f.kit === game.todayKit })).sort((a, b) => a.lane - b.lane));
  const endMs = $derived(Math.max(...game.figures.map((f) => f.startMs + f.crossMs)));

  type Phase = 'ready' | 'watch' | 'answer' | 'meet' | 'dare' | 'reveal';
  let phase = $state<Phase>('ready');
  let n = $state(0); // your lamp's number
  let t = $state(0); // ms since the troupe set off: the game's own clock
  let meet = $state<Meet>('keep');
  let outcome = $state<CountOutcome | null>(null);
  let frame = 0;
  let timers: ReturnType<typeof setTimeout>[] = [];

  const mine = $derived(countFinal(day, n, meet)); // what the rules take your number to be

  let root = $state<SVGGElement>();
  /** The curtains are open: the troupe sets off. From a keyboard, the rail takes the focus (as B1's games). */
  function ready(byKey = false) {
    if (phase !== 'ready') return;
    onstart(); // before any figure of the puzzle is shown, so a reload cannot buy a second look
    phase = 'watch';
    if (byKey) tick().then(() => root?.querySelector<SVGElement>('[data-rail=count]')?.focus({ preventScroll: true }));
    const t0 = performance.now();
    const run = () => {
      t = performance.now() - t0;
      if (t < endMs) frame = requestAnimationFrame(run);
    };
    frame = requestAnimationFrame(run);
    timers.push(setTimeout(() => (phase = 'answer'), endMs));
  }

  function lock() {
    if (phase !== 'answer') return;
    if (mine.offer === null) toLever();
    else phase = 'meet';
  }

  function met(m: Meet) {
    if (phase !== 'meet') return;
    meet = m;
    toLever();
  }

  /** One lever a day (G-18): where Count does not offer it, the answer goes straight to the reveal. */
  function toLever() {
    if (doubles('count')) phase = 'dare';
    else choose(null);
  }

  /** choice null: no lever was offered, and Count pays its score as it is. */
  function choose(choice: DareChoice | null) {
    if (outcome) return;
    outcome = countOutcome(card, n, meet, choice);
    onresult(outcome.result);
    if (!choice) return void reveal();
    // the lever is seen to land before the lights change
    timers.push(setTimeout(reveal, tokenMs('--dur-step')));
  }

  // Next is deaf for a moment after the reveal: a double tap on Switch or Lock in lands on it
  const held = heldNext(() => onnext(), () => tokenMs('--dur-step'));
  function reveal() {
    held.open();
    phase = 'reveal';
  }

  $effect(() => () => {
    cancelAnimationFrame(frame);
    timers.forEach(clearTimeout);
  });

  // keep or switch: the rail laid straight, and the crowd's hill under it. When the crowd's answer
  // is yours, Switch offers its next most-said answer (countOffer)
  const meetNumbers = $derived(mine.offer === null ? [] : meetRail(n, mine.offer, day.max));
  const meetHill = $derived(hill(day.answers, meetNumbers));
  const said = $derived(meetTitle(day.answers, n));

  // the reveal
  const numbers = $derived(outcome ? revealRail(outcome.play, day.max) : []);
  const crowdHill = $derived(hill(day.answers, numbers));
  const yourColumn = $derived(outcome ? numbers.indexOf(outcome.play.final) : -1);
  const truthColumn = $derived(outcome ? numbers.indexOf(outcome.play.truth) : -1);
</script>

{#if phase === 'ready' || phase === 'watch' || phase === 'answer'}
  <Stage label={phase === 'ready' ? 'Count: count the lit ones' : 'Count: how many?'}>
    <g data-count data-state={phase} data-value={n} data-max={day.max} data-figures={game.figures.length} bind:this={root}>
      <Boards {gel} {hz} {front} />
      <Shade top={150} />
      <path d="M135 -10 L255 -10 L372 {front} L18 {front}Z" fill="url(#fc-beam)" filter="url(#fc-blur14)" opacity=".8" />
      {#if phase === 'watch'}
        {#each troupe as f (f.i)}
          {#if t >= f.startMs && t <= f.startMs + f.crossMs}
            <Figure x={wingLeft + ((wingRight - wingLeft) * (t - f.startMs)) / f.crossMs} y={f.y} s={sizeAt(f.y)} lit={f.lit} />
          {/if}
        {/each}
      {/if}
      <Curtains w={40} y2={front} />
      <!-- ruling 273: the tag from the first frame, behind the curtains too -->
      <Tag label="COUNT" {gel} />
      <Apron y={front} sill />
      <Footlights y={front} {results} at="count" />
      <ArcRail value={n} max={day.max} active={phase !== 'ready'} onchange={(v) => (n = v)} />
      <FlapNumber cx={195} y={524} value={n} />
      <Heads rows={[[672, 2, 11], [708, 2.7, 8]]} rim="var(--you)" seed={52} />
      <Shade y={600} />
      <!-- ruling 272: nothing to read once open; Lock in waits, dim, until the troupe has crossed -->
      <Button y={630} label={`Lock in ${n}`} onclick={lock} disabled={phase !== 'answer'} id="lock" />
      {#if phase === 'ready'}
        <CurtainCard step="count" lines={['Count the lit ones.']} onready={ready}>
          {#snippet picture()}
            <!-- G-24 2a: two of the troupe, one lit, and the flaps counting it: 1 -->
            <g data-example>
              <Figure x={150} y={330} s={1.25} lit />
              <Figure x={240} y={330} s={1.25} />
              <FlapNumber cx={195} y={392} value={1} w={44} h={44} gap={4} digits={1} />
            </g>
          {/snippet}
        </CurtainCard>
      {/if}
    </g>
  </Stage>
{:else if phase === 'meet'}
  <Stage label="Count: keep or switch">
    <g data-count data-state={phase} data-value={n} data-crowd={day.crowd} data-offer={mine.offer}>
      <Wash {gel} />
      <Tag label="COUNT" {gel} />
      <!-- G-24 2b (ruling 287): the test 100 named; "said most" (the answer said most often), not
           "most of them said", which a spread field would make false; every tied answer named -->
      <!-- a three-way tie runs past the margin at the middle size (measured 381 of 342 px) -->
      <Title lines={said} size={said[1].length > 20 ? 's' : 'm'} />
      <TopStage />
      <Rail y={192} numbers={meetNumbers} you={n} crowd={day.crowd} offer={mine.agreed ? mine.offer : null} />
      <House counts={meetHill} seed={181} />
      <Footlights y={250} {results} at="count" />
      <Shade y={540} />
      <TwoButtons y={606} a={`Keep ${n}`} b={`Switch to ${mine.offer}`} ona={() => met('keep')} onb={() => met('switch')} />
    </g>
  </Stage>
{:else if phase === 'dare'}
  <Stage label="Count: double or bank">
    <g data-count data-state={phase} data-value={mine.final} data-crowd={day.crowd}>
      <Ask step="count" tag="COUNT" {gel} onchoose={choose} />
    </g>
  </Stage>
{:else if outcome}
  <Stage label="Count: the reveal">
    <g data-count data-state={phase} data-value={outcome.play.final} data-crowd={day.crowd} data-points={outcome.points} data-base={outcome.base} data-right={outcome.right} data-hunch={outcome.hunch} data-result={JSON.stringify(outcome.result)}>
      <Wash {gel} />
      <Tag label="COUNT" {gel} />
      <!-- G-24 2d: spot on said when your number was the truth -->
      <Title lines={outcome.play.final === outcome.play.truth ? ['Spot on.', `It was ${outcome.play.truth}.`] : [`It was ${outcome.play.truth}.`]} />
      <TopStage />
      <Rail y={192} {numbers} you={outcome.play.final} crowd={day.crowd} truth={outcome.play.truth} />
      <House counts={crowdHill} you={yourColumn >= 0 ? [yourColumn] : []} seed={181} />
      <Footlights y={250} {results} at="count" />
      {#if truthColumn >= 0}<Beam x={CX[truthColumn]} y1={204} truth />{/if}
      <Shade y={560} />
      <Paid step="count" paid={outcome.result.hands} base={outcome.base} right={outcome.right} choice={outcome.play.choice} />
      <NextButton onclick={held.next} />
    </g>
  </Stage>
{/if}
