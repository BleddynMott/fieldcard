<script lang="ts">
  // Count (picked screens 4 to 7). The signed game's figures cross the boards once; the lit ones
  // are the ones to count. You slide your lamp along the arc rail to your number and lock it in,
  // meet the crowd's answer (keep or switch, every day: G-19 ruling 170), throw the lever on a day Count offers it (double or
  // bank; one lever a day, on Pair since G-20 ruling 178), and see the truth.
  // Every score comes from src/lib/rules/for-count.ts, which calls the rules; this file draws.
  // G-18 FL1: it opens on its sign with its rule by the thumb; a footlight a game on the stage edge.
  import ArcRail from '../components/count/ArcRail.svelte';
  import Figure from '../components/count/Figure.svelte';
  import Footlights from '../components/understood/Footlights.svelte';
  import Opening from '../components/understood/Opening.svelte';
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
  import { countDay, countFinal, countOutcome, crowdOff, hill, meetRail, revealRail, type CountOutcome } from '../lib/rules/for-count';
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

  function ready() {
    if (phase !== 'ready') return;
    onstart(); // before any figure of the puzzle is shown, so a reload cannot buy a second look
    phase = 'watch';
    const t0 = performance.now();
    const tick = () => {
      t = performance.now() - t0;
      if (t < endMs) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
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

  // the reveal
  const numbers = $derived(outcome ? revealRail(outcome.play, day.max) : []);
  const crowdHill = $derived(hill(day.answers, numbers));
  const yourColumn = $derived(outcome ? numbers.indexOf(outcome.play.final) : -1);
  const truthColumn = $derived(outcome ? numbers.indexOf(outcome.play.truth) : -1);
  const fact = $derived.by(() => {
    if (!outcome) return '';
    const { blind, crowd, final: f, truth } = outcome.play;
    if (crowd === null) return `You said ${f}.`;
    const off = crowdOff(crowd, truth);
    const how = off === 0 ? 'spot on' : `${Math.abs(off)} ${off > 0 ? 'over' : 'under'}`;
    if (crowd === blind && f === blind) return off === 0 ? `You and the crowd said ${f}.` : `You and the crowd said ${f}: ${how}.`;
    return `${f === blind ? `You kept ${f}` : `You switched to ${f}`}. The crowd was ${how}.`;
  });
</script>

{#if phase === 'ready' || phase === 'watch' || phase === 'answer'}
  <Stage label={phase === 'ready' ? 'Count: count the lit ones' : 'Count: how many?'}>
    <g data-count data-state={phase} data-value={n} data-max={day.max} data-figures={game.figures.length}>
      <Boards {gel} {hz} {front} />
      <Shade top={150} />
      <path d="M135 -10 L255 -10 L372 {front} L18 {front}Z" fill="url(#fc-beam)" filter="url(#fc-blur14)" opacity=".8" />
      {#if phase === 'ready'}
        <Figure x={166} y={laneY(p.lanes - 2)} s={sizeAt(laneY(p.lanes - 2))} lit />
        <Figure x={226} y={laneY(p.lanes - 2)} s={sizeAt(laneY(p.lanes - 2))} />
      {:else if phase === 'watch'}
        {#each troupe as f (f.i)}
          {#if t >= f.startMs && t <= f.startMs + f.crossMs}
            <Figure x={wingLeft + ((wingRight - wingLeft) * (t - f.startMs)) / f.crossMs} y={f.y} s={sizeAt(f.y)} lit={f.lit} />
          {/if}
        {/each}
      {/if}
      <Curtains w={40} y2={front} />
      {#if phase !== 'ready'}<Tag label="COUNT" {gel} />{/if}
      <Apron y={front} sill />
      <Footlights y={front} {results} at="count" />
      <ArcRail value={n} max={day.max} active={phase !== 'ready'} onchange={(v) => (n = v)} />
      <FlapNumber cx={195} y={524} value={n} />
      <Heads rows={[[672, 2, 11], [708, 2.7, 8]]} rim="var(--you)" seed={52} />
      <Shade y={600} />
      <!-- drawn after the shade, so the line by the thumb is over everything (G-18 FL1) -->
      {#if phase === 'ready'}
        <Opening step="count" line="Count the lit ones. They cross once." y={614} />
      {:else}
        <text x="195" y="614" class="t-body line cream mid" data-line>How many lit ones?</text>
      {/if}
      {#if phase === 'ready'}
        <Button y={630} label="Ready" onclick={ready} id="ready" />
      {:else}
        <Button y={630} label={`Lock in ${n}`} onclick={lock} disabled={phase !== 'answer'} id="lock" />
      {/if}
    </g>
  </Stage>
{:else if phase === 'meet'}
  <Stage label="Count: keep or switch">
    <g data-count data-state={phase} data-value={n} data-crowd={day.crowd} data-offer={mine.offer}>
      <Wash {gel} />
      <Tag label="COUNT" {gel} />
      <Title lines={[mine.agreed ? `The crowd says ${n} too.` : `The crowd says ${day.crowd}.`]} sub={mine.agreed ? `Next most said: ${mine.offer}.` : `You said ${n}.`} subTone={mine.agreed ? 'sub' : 'you'} />
      <TopStage />
      <Rail y={192} numbers={meetNumbers} you={n} crowd={day.crowd} offer={mine.agreed ? mine.offer : null} />
      <!-- the crowd it names is simulated, said where it is named (G-19 review 4) -->
      <text x="24" y="150" class="t-dots dots-xs cap" style="fill:var(--mute)" data-sim>SIMULATED CROWD</text>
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
      <Title lines={[`It was ${outcome.play.truth}.`]} sub={fact} />
      <TopStage />
      <Rail y={192} {numbers} you={outcome.play.final} crowd={day.crowd} truth={outcome.play.truth} />
      <House counts={crowdHill} you={yourColumn >= 0 ? [yourColumn] : []} seed={181} />
      <Footlights y={250} {results} at="count" />
      {#if truthColumn >= 0}<Beam x={CX[truthColumn]} y1={204} truth />{/if}
      <Shade y={560} />
      <Paid step="count" paid={outcome.result.hands} base={outcome.base} right={outcome.right} choice={outcome.play.choice} hunch={outcome.result.hunch} />
      <NextButton onclick={held.next} />
    </g>
  </Stage>
{/if}
