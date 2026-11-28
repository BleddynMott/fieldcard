<script lang="ts">
  // The graph read, Select (picked screen 17): two crowds, upstairs and downstairs, under one
  // bulb bar; one is made up. Tap a crowd and it lights, the other dims; the button locks it in.
  // The two crowds are the day's puzzle, so the step counts as started when they are shown.
  // The reveal is on the same picture: a white frame on the real crowd, the made-up one in the
  // dark, your light still on the one you picked. The score is the signed selectScore.
  import { onMount } from 'svelte';
  import Bulb from '../stage/Bulb.svelte';
  import BulbBar from '../stage/BulbBar.svelte';
  import Button from '../stage/Button.svelte';
  import Dots from '../stage/Dots.svelte';
  import House from '../stage/House.svelte';
  import NextButton from '../stage/NextButton.svelte';
  import Score from '../stage/Score.svelte';
  import Shade from '../stage/Shade.svelte';
  import Stage from '../stage/Stage.svelte';
  import Tag from '../stage/Tag.svelte';
  import Title from '../stage/Title.svelte';
  import TopStage from '../stage/TopStage.svelte';
  import Mark from './Mark.svelte';
  import Footlights from '../understood/Footlights.svelte';
  import type { StepId, StepResult } from '../../lib/rules/for-day';
  import { binXs } from './geometry';
  import { factLines } from './words';
  import { pileCards, scoreSelect, sideOf, type ReadSetup, type Tier } from '../../lib/rules/for-read';

  let { setup, results, onstart, onfinish, onnext }: { card: number; setup: ReadSetup; results: Partial<Record<StepId, StepResult>>; onstart: () => void; onfinish: (points: number, play: unknown) => number; onnext: () => void } = $props();

  onMount(() => onstart());

  const rows = 4;
  const sel = $derived(setup.select!);
  const bins = $derived(setup.pile.length);
  const xs = $derived(binXs(bins));
  // both crowds are the same number of people, so both are on one scale (ruling 91)
  const top = $derived(Math.max(...sel.up, ...sel.down));
  const tiers = $derived([
    { id: 'up' as Tier, name: 'Upstairs', y: 190, h: 182, y0: 238, dy: 34, seed: 221, cards: pileCards(sel.up, rows, top) },
    { id: 'down' as Tier, name: 'Downstairs', y: 418, h: 180, y0: 472, dy: 36, seed: 222, cards: pileCards(sel.down, rows, top) },
  ]);
  const front = Array.from({ length: 11 }, (_, k) => 20 + k * 35);

  let picked = $state<Tier | null>(null);
  let right = $state<boolean | null>(null);
  let points = $state(0);
  const done = $derived(right !== null);
  const name = (t: Tier) => (t === 'up' ? 'Upstairs' : 'Downstairs');

  function pick(t: Tier) {
    if (done) return;
    picked = t;
  }
  function lock() {
    if (done || !picked) return;
    const r = scoreSelect(sel.real, picked);
    points = onfinish(r.score, { form: 'select', picked, side: sideOf(picked), right: r.right });
    right = r.right;
  }
  function key(t: Tier) {
    return (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        pick(t);
      }
    };
  }
</script>

<Stage label={done ? 'The graph read: which crowd was real' : 'The graph read: which crowd is real'}>
  <Tag label="REPEAT" gel="var(--repeat)" />
  {#if done}
    <Title lines={factLines(setup.pile)} sub={`${name(sel.real)} was the real crowd.`} y={84} />
  {:else}
    <!-- the one title at s: at m this line would end at x 378, past the margin, and the bulb
         bar under it leaves no room for a second line (G-17 ruling 144) -->
    <Title lines={['Which crowd is real?']} y={84} size="s" />
  {/if}
  <TopStage y1={112} y2={190} line={false} />
  <BulbBar y={150} r={7} states={xs.map(() => 'off')} {xs} />
  <!-- the axis: how many lamps in a row everyone got in Repeat, 0 to all nine -->
  {#each xs as x, k (k)}<text {x} y={179} class="t-dots dots-s mid" style="fill:var(--num-dim)">{k}</text>{/each}
  <text x="195" y="124" class="t-dots dots-xs cap mid" style="fill:var(--mute)">LAMPS IN A ROW IN REPEAT</text>

  <House counts={tiers[0].cards} {rows} y0={tiers[0].y0} dy={tiers[0].dy} {xs} seed={tiers[0].seed} />
  <!-- the balcony front -->
  <path d="M0 372 H390 V720 H0Z" style="fill:var(--house-floor)" />
  <rect x="0" y="372" width="390" height="46" style="fill:var(--balcony)" />
  <rect x="0" y="372" width="390" height="46" fill="url(#fc-shade)" opacity=".6" />
  <rect x="0" y="372" width="390" height="3" fill="url(#fc-brass)" />
  <rect x="0" y="415" width="390" height="2" fill="url(#fc-brass)" opacity=".6" />
  {#each front as x (x)}<Bulb {x} y={395} r={3.6} kind="dim" />{/each}
  <House counts={tiers[1].cards} {rows} y0={tiers[1].y0} dy={tiers[1].dy} {xs} seed={tiers[1].seed} floor={false} />
  <!-- on the balcony front between the two houses: the top of the house holds the axis -->
  <Footlights y={410} {results} at="read" />

  {#each tiers as t (t.id)}
    {#if done && t.id !== sel.real}
      <Mark n={1}><rect x="0" y={t.y} width="390" height={t.h} opacity=".72" style="fill:var(--dark)" /></Mark>
    {:else if !done && picked && picked !== t.id}
      <rect x="0" y={t.y} width="390" height={t.h} opacity=".55" style="fill:var(--dark)" />
    {/if}
    {#if picked === t.id}
      <rect x="0" y={t.y} width="390" height={t.h} opacity=".1" class="screen" style="fill:var(--you)" />
      <rect x="9" y={t.y + 7} width="372" height={t.h - 14} rx="12" fill="none" class="pick" data-picked={t.id} />
    {/if}
    {#if done && t.id === sel.real}
      <rect x="4" y={t.y + 2} width="382" height={t.h - 4} rx="15" fill="none" stroke-width="8" opacity=".5" filter="url(#fc-blur6)" style="stroke:var(--truth)" />
      <rect x="4" y={t.y + 2} width="382" height={t.h - 4} rx="15" fill="none" class="ring-truth" data-real={t.id} />
    {/if}
  {/each}

  {#if done}
    <Shade y={590} />
    <Mark n={3}>
      <Score value={points} caption="OF 100 · ALL OR NONE" />
    </Mark>
    <NextButton onclick={onnext} />
  {:else}
    <Shade y={600} />
    {#each tiers as t (t.id)}
      <g class="hit" role="button" tabindex="0" aria-label={`${t.name}: this crowd is real`} aria-pressed={picked === t.id} data-btn={t.id} onclick={() => pick(t.id)} onkeydown={key(t.id)}>
        <rect x="0" y={t.y} width="390" height={t.h} fill="transparent" />
      </g>
    {/each}
    {#if picked}
      <Button y={636} label={`${name(picked)} is real`} onclick={lock} id="done" />
    {:else}
      <Dots x={195} y={668} text="ONE IS MADE UP" size="m" />
    {/if}
  {/if}
</Stage>

<style>
  .hit:focus-visible rect {
    stroke: var(--white);
    stroke-width: var(--line-ring);
  }
  .pick {
    stroke: var(--you);
    stroke-width: var(--line-ring);
  }
</style>
