<script lang="ts">
  // Pair as one pick (G-12; picked screens 10 and 11, and the lever of screen 6). A shadow screen
  // of twenty cut-outs (G-23 ruling 238; sixteen in G-20, twelve before): one is lit, and you tap its twin. That tap, locked in, is your blind
  // answer and its time is the score. Then four of the crowd show what they tapped (shown, not
  // offered: G-23 ruling 245, revised); then double or bank (the one lever, on Pair since G-20 ruling 178: it stakes what finding the twin pays at your time); then the twin is ringed on
  // the same screen.
  // Every number here comes from src/lib/rules/: this file only asks and shows.
  import { tick } from 'svelte';
  import { click } from '../lib/click';
  import Cutouts from '../components/pair/Scrim.svelte';
  import { playerKey } from '../components/pair/key';
  import Ask from '../components/lever/Ask.svelte';
  import Paid from '../components/lever/Paid.svelte';
  import Apron from '../components/stage/Apron.svelte';
  import Button from '../components/stage/Button.svelte';
  import Curtains from '../components/stage/Curtains.svelte';
  import Heads from '../components/stage/Heads.svelte';
  import House from '../components/stage/House.svelte';
  import NextButton from '../components/stage/NextButton.svelte';
  import Shade from '../components/stage/Shade.svelte';
  import Stage from '../components/stage/Stage.svelte';
  import Tag from '../components/stage/Tag.svelte';
  import Title from '../components/stage/Title.svelte';
  import type { DareChoice } from '../lib/rules/dare';
  import { doubles, type StepId, type StepResult } from '../lib/rules/for-day';
  import { fourTally, pairFound, pairLook, pairMeet, pairOutcome, pairPickCard, pairStake, type PairMeet } from '../lib/rules/for-pair';
  import { CX10 } from '../lib/stage';
  import { heldNext } from '../lib/press';
  import Footlights from '../components/understood/Footlights.svelte';
  import CurtainCard from '../components/understood/CurtainCard.svelte';
  import Cutout from '../components/pair/Cutout.svelte';
  import { tokenMs } from '../lib/tokens';

  let { card, results, onstart, onresult, onnext }: { card: number; results: Partial<Record<StepId, StepResult>>; onstart: () => void; onresult: (r: StepResult) => void; onnext: () => void } = $props();

  const gel = 'var(--pair)';
  const board = $derived(pairPickCard(card));
  const looks = $derived(board.shapes.map(pairLook));
  const who = playerKey();

  type Phase = 'ready' | 'play' | 'four' | 'lever' | 'reveal';
  let phase: Phase = $state('ready');
  let pick = $state(-1); // the shape lit yellow: your tap
  let blind = $state(-1); // your tap as locked in, before you met anyone
  let ms = $state(0);
  let meet = $state<PairMeet | null>(null);
  let choice = $state<DareChoice | null>(null);
  let stored = $state<StepResult | null>(null);
  let right = $state(false); // what the rules said of your blind tap
  let base = $state(0); // its score before the lever, 0 to 100
  let stake = $state(0); // what the lever stakes: what finding the twin pays at your time (G-20 ruling 178)
  let shown = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const crowd = $derived(meet?.crowd ?? -1);
  const offered = $derived(crowd >= 0 && crowd !== blind);
  const tally = $derived(fourTally(meet?.four ?? [], blind));
  const found = $derived(pairFound(card));

  /** The curtains are open (G-24 6a): the cut-outs come up and the clock starts. */
  function ready(byKey = false) {
    if (phase !== 'ready') return;

    // the step is marked started before anything of the puzzle shows, so a reload cannot buy a
    // second look; the clock starts when the cut-outs are painted
    onstart();
    phase = 'play';
    // from a keyboard, the first cut-out takes the focus once drawn (as B1's games)
    if (byKey) tick().then(() => document.querySelector<SVGElement>('[data-btn^=shape-]')?.focus({ preventScroll: true }));
    shown = performance.now();
    requestAnimationFrame(() => {
      if (phase === 'play') shown = performance.now();
    });
  }

  function tap(i: number) {
    if (phase === 'play' && i !== board.lit) {
      click('lamp'); // the pick, on the tap itself (G-19 part D)
      pick = i;
    }
  }

  function lock() {
    if (phase !== 'play' || pick < 0) return;
    ms = Math.max(0, Math.round(performance.now() - shown));
    blind = pick;
    meet = pairMeet(card, who);
    if (meet.four.length > 0) phase = 'four';
    else toLever();
  }

  /** One lever a day (G-18): where Pair does not offer it, the reveal follows at once. */
  function toLever() {
    if (doubles('pair')) {
      stake = pairStake(card, ms);
      phase = 'lever';
    }
    else choose(null);
  }

  function settle() {
    if (phase !== 'four') return;
    toLever();
  }

  /** c null: no lever was offered, and Pair pays its score as it is. */
  function choose(c: DareChoice | null) {
    if (stored || !meet) return;
    choice = c;
    // the rules put the result together (pairOutcome): the score, right, the stake; your own tap
    // is your answer, so kept is always true (ruling 245, revised)
    const out = pairOutcome(card, { blind, ms, meet, kept: true }, c);
    ({ base, right, stake } = out);
    stored = out.result;
    onresult(stored);
    if (!c) return void reveal();
    timer = setTimeout(reveal, tokenMs('--dur-step'));
  }

  // Next is deaf for a moment after the reveal: a double tap on Carry on or Lock in lands on it
  const held = heldNext(() => onnext(), () => tokenMs('--dur-step'));
  function reveal() {
    held.open();
    phase = 'reveal';
  }

  $effect(() => () => clearTimeout(timer));

  const fourTitle = $derived(
    tally.others === 0
      ? [tally.of === 4 ? 'All four chose' : `All ${tally.of} chose`, 'yours.']
      : [tally.others === tally.of ? (tally.of === 4 ? 'All four chose' : `All ${tally.of} chose`) : `${tally.others} of ${tally.of} chose`, 'another one.'],
  );
  const holding = $derived(CX10.map((_, c) => (c >= 5 - Math.ceil(tally.of / 2) && c < 5 - Math.ceil(tally.of / 2) + tally.of ? 1 : 0)));
  // what your tap did: the one you locked in is the one that scores (ruling 245, revised)
  const told = $derived(!stored ? '' : blind === board.twin ? `Found in ${(ms / 1000).toFixed(1)} s${right ? '' : ', slower than most'}.` : 'Your tap missed.');
  const label = $derived({ ready: 'Pair: get ready', play: 'Pair: tap the twin of the lit shadow', four: 'Pair: what four of the crowd tapped', lever: 'Pair: double or bank', reveal: 'Pair: the twin' }[phase]);
</script>

<Stage {label}>
  {#if phase === 'lever'}
    <g data-pair="lever" data-stake={stake}>
      <Ask step="pair" tag="PAIR" {gel} onchoose={choose} {stake} />
    </g>
  {:else}
    <Cutouts
      {looks}
      lit={board.lit}
      {gel}
      seed={191 + card}
      up={phase !== 'ready'}
      litRing={phase === 'reveal' ? 0.5 : 1}
      mine={pick}
      four={phase === 'four' ? (meet?.four ?? []) : []}
      crowd={phase === 'four' ? crowd : -1}
      truth={phase === 'reveal' ? board.twin : -1}
      ontap={phase === 'play' ? tap : undefined}
    />
    <Curtains w={38} y2={484} />
    <Apron y={478} />
    <ellipse cx="195" cy="504" rx="170" ry="24" opacity=".28" filter="url(#fc-blur14)" style:fill={gel} />
    <Footlights y={478} {results} at="pair" />
    <!-- ruling 273: the tag from the first frame, behind the curtains too -->
    <Tag label="PAIR" {gel} />
    {#if phase === 'four'}
      <Title lines={fourTitle} />
      <House counts={holding} xs={CX10} rows={3} y0={568} dy={40} seed={191} />
      <Shade y={590} />
      <!-- G-23 ruling 245, as revised after review: your own tap is your answer, so the four are
           shown, not offered; switching to them would hand over their answer at your time -->
      <Button y={630} label="Carry on" onclick={settle} id="on" />
    {:else if phase === 'reveal' && stored}
      <Title lines={[found === null ? 'The twin.' : `${found} in 100 found it.`]} sub={told} />
      <Heads rows={[[560, 1.7, 13], [610, 2.2, 10], [676, 2.8, 8]]} rim="var(--pair-rim)" seed={191} />
      <Shade y={560} />
      <Paid step="pair" paid={stored.hands} {base} {right} {choice} />
      <NextButton onclick={held.next} />
    {:else}
      <Heads rows={[[560, 1.7, 13], [610, 2.2, 10], [676, 2.8, 8]]} rim="var(--pair-rim)" seed={191} />
      <Shade y={590} />
      <!-- ruling 272: nothing to read once open; Lock in waits, dim, for a pick -->
      <Button y={630} label="Lock in" onclick={lock} disabled={pick < 0} id="lock" />
      {#if phase === 'ready'}
        <CurtainCard step="pair" lines={['Find the twin of', 'the ringed shape. Fast.']} onready={ready}>
          {#snippet picture()}
            <!-- G-24 6a: the ringed shadow, its twin, and a near-twin one bead off -->
            <g data-example>
              <!-- the lit shadow screen behind them, as on the stage, so the shadows read -->
              <rect x={52} y={200} width={286} height={190} rx={6} fill="url(#fc-scrim)" />
              <rect x={52} y={200} width={286} height={190} rx={6} opacity=".18" style:fill={gel} />
              <rect x={52} y={200} width={286} height={190} rx={6} fill="none" stroke-width="4" style="stroke:var(--hard)" />
              <Cutout look={{ form: 'star', style: 'solid', beads: 1 }} x={110} y={330} to={200} sz={26} />
              <circle cx={110} cy={330} r={33} fill="none" stroke-width="3" style="stroke:var(--cream)" />
              <Cutout look={{ form: 'star', style: 'solid', beads: 2 }} x={195} y={330} to={200} sz={26} />
              <Cutout look={{ form: 'star', style: 'solid', beads: 1 }} x={280} y={330} to={200} sz={26} />
            </g>
          {/snippet}
        </CurtainCard>
      {/if}
    {/if}
  {/if}
</Stage>
<output hidden data-state={phase} data-stake={phase === 'lever' || stored ? stake : ''} data-base={stored ? base : ''} data-right={stored ? String(right) : ''} data-key={who} data-pick={pick} data-offered={phase === 'four' ? String(offered) : ''} data-result={stored ? JSON.stringify(stored) : ''}></output>
