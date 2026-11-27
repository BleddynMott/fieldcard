<svelte:options namespace="svg" />

<script lang="ts">
  // A beam falling from a lit bulb down the seats under it. Yours is yellow; the truth's is white.
  let { x, y1 = 214, y2 = 600, truth = false }: { x: number; y1?: number; y2?: number; truth?: boolean } = $props();
</script>

{#if truth}
  <path d="M{x - 8} {y1} L{x - 26} {y2} H{x + 26} L{x + 8} {y1}Z" opacity=".2" filter="url(#fc-blur6)" style="fill:var(--truth)" />
{:else}
  <path d="M{x - 9} {y1} L{x - 30} {y2} H{x + 30} L{x + 9} {y1}Z" opacity=".3" filter="url(#fc-blur6)" style="fill:var(--you)" />
  <path d="M{x - 5} {y1} L{x - 15} {y2} H{x + 15} L{x + 5} {y1}Z" opacity=".16" filter="url(#fc-blur3)" style="fill:var(--you-beam)" />
{/if}
