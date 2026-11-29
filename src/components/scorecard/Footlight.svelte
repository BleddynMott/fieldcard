<svelte:options namespace="svg" />

<script lang="ts">
  // One footlight on the stage's edge (picked screen 21): a domed lamp in its game's stage light,
  // its beam up the curtain, and set into the stage front under it a small dark window with what
  // the game paid, and the game's name. Eight stand in one row (nine before G-20); their windows sit on two levels so
  // each number has room (level 1 hangs lower, on a conduit). A lamp that paid nothing stays dark.
  import Dots from '../stage/Dots.svelte';
  import type { Footlight } from '../../lib/rules/for-scorecard';

  let { x, by, gel, lamp, level = 0, k = 0 }: { x: number; by: number; gel: string; lamp: Footlight; level?: 0 | 1; k?: number } = $props();
  const top = 330; // how far up the curtain its beam reaches
  const lit = $derived(lamp.state === 'lit');
  const wy = $derived(by + 12 + level * 46);
  const paint = $derived(lamp.state === 'lost' ? 'var(--lose)' : 'var(--you)');
</script>

<g data-foot={lamp.step} data-state={lamp.state} data-paid={lamp.paid} style="--k:{k}">
  {#if lit}
    <g class="screen on">
      <path d="M{x - 12} {by} L{x - 36} {top} H{x + 36} L{x + 12} {by}Z" opacity=".36" filter="url(#fc-blur14)" style:fill={gel} />
    </g>
  {/if}
  {#if level === 1}<path d="M{x} {by + 5} V{wy}" stroke-width="2" style="stroke:var(--rail-edge)" />{/if}
  <ellipse cx={x} cy={by + 1} rx="20" ry="4.6" style="fill:var(--pit)" />
  <ellipse cx={x} cy={by} rx="18.5" ry="3.8" fill="none" stroke="url(#fc-brass)" stroke-width="1.8" />
  <path d="M{x - 16} {by} A16 19 0 0 1 {x + 16} {by}Z" fill="url(#fc-off)" />
  <path d="M{x - 16} {by} A16 19 0 0 1 {x + 16} {by}Z" opacity=".2" style:fill={gel} />
  <circle cx={x - 5} cy={by - 11} r="2" opacity=".25" style="fill:var(--white)" />
  {#if lit}
    <g class="on">
      <circle cx={x} cy={by - 12} r="30" opacity=".6" filter="url(#fc-blur14)" style:fill={gel} />
      <path d="M{x - 16} {by} A16 19 0 0 1 {x + 16} {by}Z" style:fill={gel} />
      <path d="M{x - 9} {by - 1} A9 11 0 0 1 {x + 9} {by - 1}Z" opacity=".7" filter="url(#fc-blur3)" style="fill:var(--white)" />
    </g>
  {/if}
  <rect x={x - 28} y={wy} width="56" height="26" rx="5" class="window" />
  <g class="on">
    {#if lit}<text {x} y={wy + 21} class="t-dots dots-l mid" filter="url(#fc-blur6)" opacity=".8" aria-hidden="true" style:fill={paint}>{lamp.text}</text>{/if}
    <text {x} y={wy + 21} class="t-dots dots-l mid" data-foot-number style:fill={paint}>{lamp.text}</text>
  </g>
  <Dots {x} y={wy + 39} text={lamp.name} paint={lit || lamp.state === 'lost' ? 'var(--cream)' : 'var(--mute)'} />
</g>

<style>
  /* the lamps click on one after another, once the curtain is down */
  .on {
    animation: foot-on var(--dur-click) both;
    animation-delay: calc(var(--curtain-fall) + var(--k) * var(--foot-gap));
  }
  @keyframes foot-on {
    from {
      opacity: 0;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .on {
      animation: none;
    }
  }
</style>
