<script lang="ts">
  // The graph read, Adjust (picked screen 18): the crowd is shown in the wrong place. Slide the
  // lamp on its rail and the crowd moves with it, a seat a step. The reveal is on the same
  // picture: the cards settle where they truly were, and where you left them is your dashed
  // line, marked SAID. The score is the signed adjustScore. The shifted crowd is the day's puzzle,
  // so the step counts as started when it is shown.
  import { click } from '../../lib/click';
  import { onMount } from 'svelte';
  import Bulb from '../stage/Bulb.svelte';
  import BulbBar from '../stage/BulbBar.svelte';
  import Button from '../stage/Button.svelte';
  import Dots from '../stage/Dots.svelte';
  import House from '../stage/House.svelte';
  import Knob from '../stage/Knob.svelte';
  import NextButton from '../stage/NextButton.svelte';
  import Score from '../stage/Score.svelte';
  import Shade from '../stage/Shade.svelte';
  import Stage from '../stage/Stage.svelte';
  import Tag from '../stage/Tag.svelte';
  import Title from '../stage/Title.svelte';
  import TopStage from '../stage/TopStage.svelte';
  import Mark from './Mark.svelte';
  import { binXs, frameOf, heightY, linePath } from './geometry';
  import { factLines } from './words';
  import { clampSlide, pileCards, pileHeights, scoreAdjust, shiftCols, slideLimit, type ReadSetup } from '../../lib/rules/for-read';
  import { readAxis } from '../../lib/rules/for-day';

  let { setup, onstart, onfinish, onnext }: { card: number; setup: ReadSetup; onstart: () => void; onfinish: (points: number, play: unknown) => number; onnext: () => void } = $props();

  onMount(() => onstart());

  const rows = 7;
  const y0 = 300;
  const dy = 37;
  const ry = 582; // the rail
  const gear = 45; // how far the lamp moves for one seat
  const limit = slideLimit();
  const stops = Array.from({ length: 2 * limit + 1 }, (_, k) => 195 + (k - limit) * gear);

  const shift = $derived(setup.shift!);
  const bins = $derived(setup.pile.length);
  const axis = readAxis();
  const xs = $derived(binXs(bins));
  const frame = $derived(frameOf(xs, y0, dy, rows));
  const cards = $derived(pileCards(setup.pile, rows));

  let slide = $state(0);
  let dragging = $state(false);
  let out = $state<number | null>(null);
  let seats = $state(0);
  let finger: number | null = null; // the one pointer that holds the lamp
  let grab = 0; // where on the lamp it was taken hold of
  let points = $state(0);
  const done = $derived(out !== null);
  const kx = $derived(195 + slide * gear);
  const shown = $derived(done ? cards : shiftCols(cards, shift + slide));
  // where you left the crowd, as a line over the true one
  const saidYs = $derived(out === null ? null : shiftCols(pileHeights(setup.pile, rows), out).map((h) => heightY(frame, h / rows)));
  const saidAt = $derived(saidYs ? saidYs.indexOf(Math.max(...saidYs)) : 0);

  function set(n: number) {
    if (done) return;
    const to = clampSlide(n);
    if (to !== slide) click('tick'); // a tick for each column the crowd slides (G-19 part D)
    slide = to;
  }
  function stageX(e: PointerEvent): number {
    const svg = (e.currentTarget as SVGGraphicsElement).ownerSVGElement!;
    return new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM()!.inverse()).x;
  }
  function down(e: PointerEvent) {
    if (done || finger !== null) return;
    finger = e.pointerId;
    grab = stageX(e) - kx;
    dragging = true;
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
  }
  function move(e: PointerEvent) {
    if (dragging && e.pointerId === finger) set((stageX(e) - grab - 195) / gear);
  }
  function up(e: PointerEvent) {
    if (e.pointerId !== finger) return;
    finger = null;
    dragging = false;
  }
  function keys(e: KeyboardEvent) {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      set(slide + (e.key === 'ArrowLeft' ? -1 : 1));
    }
  }
  function tap(by: number) {
    return (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        set(slide + by);
      }
    };
  }
  function finish() {
    if (done) return;
    const r = scoreAdjust(shift, slide);
    points = onfinish(r.score, { form: 'adjust', shift, slide });
    seats = r.seats;
    out = r.out;
  }
</script>

<Stage label={done ? 'The graph read: where the crowd really was' : 'The graph read: slide the crowd into place'}>
  <Tag label="GRAPH" gel="var(--repeat)" />
  {#if done}
    <Title lines={factLines(setup.pile)} sub={seats === 0 ? 'You put them spot on.' : `You were ${seats} ${seats === 1 ? 'round' : 'rounds'} out.`} subTone="you" />
  {:else}
    <Title lines={['Slide the crowd', 'into place.']} y={92} />
  {/if}
  <TopStage />
  <BulbBar y={204} states={xs.map(() => 'off')} {xs} />
  <!-- the axis: the longest round everyone cleared in Repeat, NONE to 10 (G-19 ruling 173) -->
  {#each xs as x, k (k)}<text {x} y={234} class="t-dots dots-s mid" style="fill:var(--num-dim)">{axis[k]}</text>{/each}
  <text x="195" y="176" class="t-dots dots-xs cap mid" style="fill:var(--mute)">LONGEST ROUND CLEARED IN REPEAT</text>
  <House counts={shown} {rows} {y0} {dy} {xs} seed={231} rise={done} />

  {#if done && saidYs}
    <Mark n={1}>
      <path d={linePath(xs, saidYs)} fill="none" stroke-width="10" opacity=".5" filter="url(#fc-blur6)" style="stroke:var(--you)" />
      <path d={linePath(xs, saidYs)} fill="none" stroke-linecap="round" stroke-dasharray="9 7" class="said" data-line="you" />
      <Dots x={xs[saidAt]} y={saidYs[saidAt] + 20} text="SAID" size="s" paint="var(--you)" />
    </Mark>
    <Shade y={560} />
    <Mark n={2}>
      <Score value={points} caption="OF 100 · BY ROUNDS OUT" />
    </Mark>
    <NextButton onclick={onnext} />
  {:else}
    <Shade y={520} />
    <!-- the channel runs from the first stop to the last, with room for the knob at each end -->
    <rect x={stops[0] - 30} y={ry - 13} width={stops[stops.length - 1] - stops[0] + 60} height="26" rx="13" class="channel" />
    {#each stops as x (x)}<Bulb {x} y={ry} r={3} kind="off" />{/each}
    <g transform="translate({kx - 195} 0)" class:slide={!dragging}>
      <Knob x={195} y={ry} r={17} />
      {#if slide < limit}<path d="M236 {ry - 9} l10 9 l-10 9" fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity=".7" style="stroke:var(--cream)" />{/if}
      {#if slide > -limit}<path d="M154 {ry - 9} l-10 9 l10 9" fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity=".7" style="stroke:var(--cream)" />{/if}
    </g>
    {#if slide > -limit}
      <g class="hit" role="button" tabindex="-1" aria-label="One round left" data-btn="left" onclick={() => set(slide - 1)} onkeydown={tap(-1)}>
        <rect x={kx - 72} y={ry - 26} width="44" height="52" fill="transparent" />
      </g>
    {/if}
    {#if slide < limit}
      <g class="hit" role="button" tabindex="-1" aria-label="One round right" data-btn="right" onclick={() => set(slide + 1)} onkeydown={tap(1)}>
        <rect x={kx + 28} y={ry - 26} width="44" height="52" fill="transparent" />
      </g>
    {/if}
    <circle
      cx={kx}
      cy={ry}
      r="28"
      fill="transparent"
      class="hit grab"
      role="slider"
      tabindex="0"
      aria-label="The lamp: slide it to move the crowd"
      aria-valuemin={-limit}
      aria-valuemax={limit}
      aria-valuenow={slide}
      data-knob="slide"
      onpointerdown={down}
      onpointermove={move}
      onpointerup={up}
      onpointercancel={up}
      onkeydown={keys}
    />
    <Button y={628} label="Done" onclick={finish} id="done" />
  {/if}
</Stage>

<style>
  .grab:focus-visible {
    stroke: var(--white);
    stroke-width: var(--line-ring);
  }
  .said {
    stroke: var(--you);
    stroke-width: var(--line-mark);
  }
</style>
