<svelte:options namespace="svg" />

<script lang="ts">
  // What INK's board hangs from (G-22 I1, J2): a batten across the stage and two chains down to the
  // board's hooks. batten: the batten's y; chains: each chain's two ends. The hooded lamp that
  // lights the board is Hood, drawn over the board.
  let { batten, chains }: { batten: number; chains: [number, number, number, number][] } = $props();
  function links([x1, y1, x2, y2]: [number, number, number, number]) {
    const n = Math.round(Math.hypot(x2 - x1, y2 - y1) / 7);
    return Array.from({ length: n }, (_, k) => {
      const t = (k + 0.5) / n;
      return { x: x1 + (x2 - x1) * t, y: y1 + (y2 - y1) * t, open: k % 2 === 0 };
    });
  }
</script>

<rect x="0" y={batten - 3} width="390" height="6" style="fill:var(--socket)" />
<rect x="0" y={batten - 3} width="390" height="1.6" opacity=".5" style="fill:var(--brass-deep)" />
{#each chains as c, ci (ci)}
  {#each links(c) as l, k (k)}
    {#if l.open}
      <ellipse cx={l.x} cy={l.y} rx="2.8" ry="3.8" fill="none" stroke-width="1.4" style="stroke:var(--brass-light)" />
    {:else}
      <ellipse cx={l.x} cy={l.y} rx="1.3" ry="3.8" style="fill:var(--brass)" />
    {/if}
  {/each}
{/each}
