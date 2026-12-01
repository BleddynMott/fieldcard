<svelte:options namespace="svg" />

<script lang="ts">
  // G-18 S1: the game's own sign, hung on two chains over its machine: its name, lit, and which
  // game of the day it is. Every game opens on it before it asks anything. Drawn from
  // understood-g18.html sign18. It drops in on its chains when it first shows.
  import { onMount } from 'svelte';
  import Bulb from '../stage/Bulb.svelte';
  import { clicks } from '../../lib/click';

  let { y, h, name, sub }: { y: number; h: number; name: string; sub: string } = $props();
  const bulbs = Array.from({ length: 14 }, (_, k) => 78 + k * 18);
  const size = $derived(name.length > 10 ? 'dots-l' : name.length > 6 ? 'dots-xl' : 'dots-2xl');
  // the sign drops in to a snare roll (G-21 C9); it shows on the touch
  // that brought the game on (Play, Next or Go on)
  onMount(() => void clicks.afterTouch('sign'));
</script>

<g data-sign={name} data-sign-sub={sub} class="drop">
  {#each [104, 286] as cx (cx)}
    <path d="M{cx} -6 V{y + 4}" stroke-width="3.2" style="stroke:var(--brass-dark)" />
    <path d="M{cx} -6 V{y + 4}" stroke-width="2" stroke-dasharray="3 2.2" style="stroke:var(--brass-light)" />
  {/each}
  <rect x="71" y={y + 11} width="266" height={h} rx="14" opacity=".6" filter="url(#fc-blur6)" style="fill:var(--black)" />
  <rect x="62" {y} width="266" height={h} rx="14" stroke="url(#fc-brass)" stroke-width="2.4" style="fill:var(--socket)" />
  <rect x="74" y={y + 12} width="242" height={h - 24} opacity=".16" filter="url(#fc-blur14)" style="fill:var(--amber)" />
  {#each bulbs as bx (bx)}
    <Bulb x={bx} y={y + 9} r={2.6} kind="on" />
    <Bulb x={bx} y={y + h - 9} r={2.6} kind="on" />
  {/each}
  <!-- a name longer than the board holds at its own size is set a size down (LONG JUMP), and the
       longest a size further (G-24 A1: HIDE AND SEEK on one sign) -->
  <text x="195" y={y + h * 0.6} class="t-dots {size} mid name" filter="url(#fc-blur6)" opacity=".8" aria-hidden="true">{name}</text>
  <text x="195" y={y + h * 0.6} class="t-dots {size} mid name">{name}</text>
  <text x="195" y={y + h - 19} class="t-dots dots-xs cap mid sub">{sub}</text>
</g>

<style>
  /* it comes down on its chains as the game opens (G-18 FL1: the hand-off) */
  .drop {
    transform-box: fill-box;
    animation: drop var(--dur-reveal) var(--ease-drop) both;
  }
  @keyframes drop {
    from {
      transform: translateY(-100%);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .drop {
      animation: none;
    }
  }
  .name {
    fill: var(--cream);
    letter-spacing: var(--track-wide);
  }
  .sub {
    fill: var(--amber);
    letter-spacing: var(--track-tag);
  }
</style>
