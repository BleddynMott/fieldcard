<svelte:options namespace="svg" />

<script lang="ts">
  // The call to act that glows at the foot of a play screen ("Tap to stop"), and the line under it.
  let { text, note = '', y = 640 }: { text: string; note?: string; y?: number } = $props();
</script>

<text x="195" {y} class="t-title call mid" filter="url(#fc-blur6)" opacity=".8">{text}</text>
<text x="195" {y} class="t-title call mid">{text}</text>
{#if note}<text x="195" y={y + 44} class="t-dots dots-m cap mid" style="fill:var(--amber)">{note}</text>{/if}
