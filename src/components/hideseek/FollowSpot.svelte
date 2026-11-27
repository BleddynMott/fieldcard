<svelte:options namespace="svg" />

<script lang="ts">
  // The follow spot (the picked page's hide10): a beam from the top right, its pool on the
  // floor, and your ring round the pool. The pool is the rule's own circle laid on the floor
  // (floor.ts ringPath), so what stands inside it is what the rule finds (G-11 ruling 60).
  // part floor: drawn under the scenery. part ring: drawn over it.
  import { FRONT, HZ, ringPath, ringPoints, toStage } from './floor';
  import type { Point } from '../../lib/rules/hideseek';

  let { at, radius, part }: { at: Point; radius: number; part: 'floor' | 'ring' } = $props();

  const d = $derived(ringPath(at, radius));
  const ext = $derived.by(() => {
    const xs = ringPoints(at, radius, 32).map((p) => p[0]);
    return { left: Math.min(...xs), right: Math.max(...xs), y: toStage(at).y };
  });
</script>

<!-- the pool never lights the back cloth or the stage front: it lies on the boards -->
<clipPath id="fc-floor-{part}"><rect x="0" y={HZ} width="390" height={FRONT - HZ} /></clipPath>
{#if part === 'floor'}
  <path d="M300 -20 L360 -20 L{ext.right.toFixed(1)} {ext.y.toFixed(1)} L{ext.left.toFixed(1)} {ext.y.toFixed(1)}Z" fill="url(#fc-beam)" filter="url(#fc-blur14)" opacity=".9" />
  <g clip-path="url(#fc-floor-floor)">
    <path {d} opacity=".3" style="fill:var(--beam)" />
    <path {d} opacity=".25" filter="url(#fc-blur6)" style="fill:var(--beam)" />
  </g>
{:else}
  <g clip-path="url(#fc-floor-ring)" data-pool>
    <path {d} fill="none" stroke-width="8" opacity=".5" filter="url(#fc-blur6)" style="stroke:var(--you)" />
    <path {d} fill="none" class="pool-ring" opacity=".9" />
  </g>
{/if}

<style>
  .pool-ring {
    stroke: var(--you);
    stroke-width: var(--line-truth);
  }
</style>
