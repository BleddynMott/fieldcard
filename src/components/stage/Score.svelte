<svelte:options namespace="svg" />

<script lang="ts">
  // A reveal's score: one big yellow number that glows, and under it a caption that says what
  // it is. Every score has its sentence (DESIGN.md Don't 1). Scores are whole numbers (0 to 100, or −100 to 200 after a double),
  // so the dot matrix's full stop, which reads as a plus, is never needed.
  let { value, caption, x = 28, y = 652, size = 'score' as 'score' | '2xl' | 'xl', sim = true, lose = false }: { value: string | number; caption: string; x?: number; y?: number; size?: 'score' | '2xl' | 'xl'; sim?: boolean; lose?: boolean } = $props();
  // a true minus sign; a loss from a wrong double is drawn in the loss paint, never yellow
  const text = $derived(String(value).replace(/^-/, '−'));
  const paint = $derived(lose ? 'var(--lose)' : 'var(--you)');
</script>

<text {x} {y} class="t-dots dots-{size}" filter="url(#fc-blur6)" opacity=".8" data-score={text} style:fill={paint}>{text}</text>
<text {x} {y} class="t-dots dots-{size}" style:fill={paint}>{text}</text>
<text x={x + 2} y={y + 30} class="t-dots dots-xs cap" style="fill:var(--amber)">{caption}{sim ? ' · SIMULATED CROWD' : ''}</text>
