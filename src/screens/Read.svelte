<script lang="ts">
  // The graph read (G-14): one form a day, by card number: Draw, Select or Adjust. All three read
  // the same pile, the longest round everyone cleared in Repeat today (NONE, 4, 6, 8, 10: G-19
  // ruling 173), and the house is the
  // graph (G-04 ruling 35). Each form is its own component in components/read/; this file picks
  // the form, stores the result once, and shows a test what was stored. Scores come from
  // lib/rules/ only. G-18 FL1: it opens on its sign, with Ready, before the form is shown (as every
  // other game does); footlights on its stage edge.
  import Adjust from '../components/read/Adjust.svelte';
  import BulbBar from '../components/stage/BulbBar.svelte';
  import Button from '../components/stage/Button.svelte';
  import House from '../components/stage/House.svelte';
  import Shade from '../components/stage/Shade.svelte';
  import TopStage from '../components/stage/TopStage.svelte';
  import Footlights from '../components/understood/Footlights.svelte';
  import Opening from '../components/understood/Opening.svelte';
  import { binXs } from '../components/read/geometry';
  import { signSub } from '../lib/rules/for-scorecard';
  import Draw from '../components/read/Draw.svelte';
  import Select from '../components/read/Select.svelte';
  import NextButton from '../components/stage/NextButton.svelte';
  import Score from '../components/stage/Score.svelte';
  import Stage from '../components/stage/Stage.svelte';
  import Tag from '../components/stage/Tag.svelte';
  import Title from '../components/stage/Title.svelte';
  import { stepResult, type StepId, type StepResult } from '../lib/rules/for-day';
  import { readSetup } from '../lib/rules/for-read';

  let { card, results, onstart, onresult, onnext, onopen }: { card: number; results: Partial<Record<StepId, StepResult>>; onstart: () => void; onresult: (r: StepResult) => void; onnext: () => void; onopen?: () => void } = $props();

  const setup = $derived(readSetup(card));
  let started = $state(false);
  let opened = $state(false); // Ready pressed: the form is shown
  /** What the opening says the form asks, by the thumb. */
  const LINES = { draw: 'Draw how far everyone got in Repeat.', select: 'Pick the real crowd from Repeat.', adjust: 'Slide Repeat\u2019s crowd into place.' } as const;
  let stored = $state<StepResult | null>(null);

  /** Play begins when the day's puzzle is shown (Select, Adjust) or at the first touch (Draw):
   *  G-17 ruling 122. Each form calls this; it fires once. */
  function start() {
    if (started) return;
    started = true;
    onstart();
  }

  /** Stores the step once and gives back the points as stored, for the reveal to show. */
  function finish(points: number, play: unknown): number {
    if (stored) return stored.hunch;
    start();
    const r = stepResult('read', points, { play });
    stored = r;
    onresult(r);
    return r.hunch;
  }

  function none() {
    finish(0, { form: 'none' });
    onnext();
  }
  const cols = $derived(setup ? binXs(setup.pile.length) : []);
</script>

{#if !setup}
  <Stage label="The graph read: no crowd today">
    <Tag label="REPEAT" gel="var(--repeat)" />
    <Title lines={['No crowd yet.']} sub="Nothing to read today." />
    <!-- nothing to read pays nothing; Next where every reveal has it (ruling 123) -->
    <Score value={0} caption="OF 100 · NO CROWD TODAY" sim={false} />
    <NextButton onclick={none} />
  </Stage>
{:else if !opened}
  <Stage label="The graph read, {signSub('read')}: {LINES[setup.form]}">
    <TopStage />
    <!-- the read's own columns, so the house does not change from ten seats to five on Ready -->
    <BulbBar y={204} states={cols.map(() => 'off')} xs={cols} />
    <House counts={cols.map(() => 0)} xs={cols} seed={211} />
    <Footlights y={250} {results} at="read" />
    <Shade y={560} />
    <Opening step="read" line={LINES[setup.form]} y={612} />
    <!-- the form takes no finger for a beat (App's hold): a double tap on Ready must not press its Done -->
    <Button y={630} label="Ready" onclick={() => ((opened = true), onopen?.())} id="ready" />
  </Stage>
{:else if setup.form === 'draw'}
  <Draw {card} {setup} onstart={start} onfinish={finish} {onnext} />
{:else if setup.form === 'select'}
  <Select {card} {setup} onstart={start} onfinish={finish} {onnext} />
{:else}
  <Adjust {card} {setup} onstart={start} onfinish={finish} {onnext} />
{/if}
<output hidden data-read={setup?.form ?? 'none'} data-started={started} data-state={stored ? 'reveal' : setup && !opened ? 'ready' : 'play'} data-points={stored ? stored.hunch : ''} data-play={stored ? JSON.stringify(stored.play) : ''}></output>
