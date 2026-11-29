<svelte:options namespace="svg" />

<script lang="ts">
  // The rail laid straight along the stage: a number under each bulb. Bulbs up to yours are lit
  // yellow and your lamp sits on yours; the crowd's answer gets a teal ring; the truth a white one.
  // offer: a number Switch offers that is not the crowd's answer (Count, when the crowd says
  // yours: G-19 ruling 170), in teal, no ring.
  import Bulb from './Bulb.svelte';
  import Knob from './Knob.svelte';
  import { CX } from '../../lib/stage';

  let { y, numbers, you = null, crowd = null, truth = null, offer = null, xs = CX }: { y: number; numbers: number[]; you?: number | null; crowd?: number | null; truth?: number | null; offer?: number | null; xs?: number[] } = $props();
  const at = (n: number | null) => (n === null ? -1 : numbers.indexOf(n));
  const yi = $derived(at(you));
  const ci = $derived(at(crowd));
  const ti = $derived(at(truth));
  const oi = $derived(at(offer));
</script>

<rect x={xs[0] - 20} y={y - 14} width={xs[xs.length - 1] - xs[0] + 40} height="28" rx="14" class="channel" />
{#each xs as x, c (c)}
  <Bulb {x} {y} r={5} kind={c <= yi ? 'you' : 'off'} />
  <text {x} y={y + 34} class="t-dots mid {c === yi || c === ci || c === ti || c === oi ? 'dots-m' : 'dots-s'}" style:fill={c === yi ? 'var(--you)' : c === ti ? 'var(--truth)' : c === ci || c === oi ? 'var(--crowd)' : 'var(--num-dim)'}>{numbers[c]}</text>
{/each}
{#if ci >= 0}
  <circle cx={xs[ci]} cy={y} r="13" fill="none" class="ring-crowd" />
  <circle cx={xs[ci]} cy={y} r="13" fill="none" stroke-width="5" opacity=".5" filter="url(#fc-blur3)" style="stroke:var(--crowd)" />
{/if}
{#if yi >= 0}<Knob x={xs[yi]} {y} r={12} />{/if}
{#if ti >= 0}
  <circle cx={xs[ti]} cy={y} r="24" fill="none" class="ring-truth" />
  <circle cx={xs[ti]} cy={y} r="24" fill="none" stroke-width="8" opacity=".6" filter="url(#fc-blur6)" style="stroke:var(--truth)" />
{/if}
