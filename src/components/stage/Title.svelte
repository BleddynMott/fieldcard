<svelte:options namespace="svg" />

<script lang="ts">
  // The screen's question or fact line, one or two lines, and the line under it.
  let { lines, sub = '', size = 'm' as 's' | 'm' | 'l', y = 88, subTone = 'sub' as 'sub' | 'you' }: { lines: string[]; sub?: string; size?: 's' | 'm' | 'l'; y?: number; subTone?: 'sub' | 'you' } = $props();
  const y0 = $derived(lines.length > 1 ? y - 4 : y);
</script>

{#each lines as line, i (i)}
  <text x="24" y={y0 + i * 30} class="t-title title-{size}">{line}</text>
{/each}
{#if sub}<text x="24" y={y0 + (lines.length - 1) * 30 + (lines.length > 1 ? 24 : 28)} class={subTone === 'you' ? 't-body say you' : 't-body sub'}>{sub}</text>{/if}
