<svelte:options namespace="svg" />

<script lang="ts">
  // The bar of bulbs across the stage front: the track on Stop, the axis of every graph.
  // notch: [first, last] column of the notch's ring (plain Stop and the graph read keep it).
  import Bulb from './Bulb.svelte';
  import { CX, type BulbKind } from '../../lib/stage';

  let { y, states, r = 8, xs = CX, notch = null }: { y: number; states: BulbKind[]; r?: number; xs?: number[]; notch?: [number, number] | null } = $props();
</script>

<rect x={xs[0] - 20} y={y - r - 8} width={xs[xs.length - 1] - xs[0] + 40} height={2 * r + 16} rx={r + 8} class="socket" />
{#each xs as x, c (c)}
  <Bulb {x} {y} {r} kind={states[c] ?? 'off'} halo={states[c] === 'you'} />
{/each}
{#if notch}
  <rect x={xs[notch[0]] - r - 8} y={y - r - 12} width={xs[notch[1]] - xs[notch[0]] + 2 * r + 16} height={2 * r + 24} rx={r + 12} fill="none" class="ring-cream" />
{/if}
