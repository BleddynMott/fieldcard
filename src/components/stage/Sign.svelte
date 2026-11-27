<svelte:options namespace="svg" />

<script lang="ts">
  // The lit sign: a dark board ringed with bulbs. Home's name and the scorecard's number hang on it.
  import type { Snippet } from 'svelte';
  import Bulb from './Bulb.svelte';

  let { y = 124, h = 100, every = 1, children }: { y?: number; h?: number; every?: number; children?: Snippet } = $props();
  const bulbs = $derived.by(() => {
    const out: [number, number][] = [];
    for (let x = 62; x <= 328; x += 19) out.push([x, y], [x, y + h]);
    const n = Math.max(1, Math.round((h - 38) / 20.6));
    for (let k = 0; k <= n; k++) {
      const yy = y + 19 + (k * (h - 38)) / n;
      out.push([50, yy], [340, yy]);
    }
    return out;
  });
</script>

<rect x="44" y={y - 6} width="302" height={h + 12} rx="20" style="fill:var(--socket)" />
<rect x="50" {y} width="290" height={h} rx="16" stroke-width="2" style="fill:var(--sign);stroke:var(--floor-line)" />
{#each bulbs as [bx, by], i (i)}
  <Bulb x={bx} y={by} r={4.6} kind={every > 1 && i % every === 0 ? 'off' : 'on'} />
{/each}
{@render children?.()}
