<svelte:options namespace="svg" />

<script lang="ts">
  // The strip of lit stage across the top of the house, where the bulb bar or the rail sits.
  let { y1 = 150, y2 = 250, line = true }: { y1?: number; y2?: number; line?: boolean } = $props();
</script>

<path d="M0 {y1} H390 V{y2} H0Z" fill="url(#fc-floor)" />
{#if line}<path d="M0 {y2} H390" stroke-width="2" style="stroke:var(--floor-line)" />{/if}
