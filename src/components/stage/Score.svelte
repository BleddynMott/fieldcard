<svelte:options namespace="svg" />

<script lang="ts">
  // A reveal's score: one big yellow number that glows, and under it a caption that says what
  // it is. Every score has its sentence (DESIGN.md Don't 1). Scores are whole numbers (0 to 100),
  // so the dot matrix's full stop, which reads as a plus, is never needed.
  let { value, caption, x = 28, y = 652, size = 'score' as 'score' | '2xl' | 'xl', sim = true }: { value: string | number; caption: string; x?: number; y?: number; size?: 'score' | '2xl' | 'xl'; sim?: boolean } = $props();
  const text = $derived(String(value));
</script>

<text {x} {y} class="t-dots dots-{size} num" filter="url(#fc-blur6)" opacity=".8" data-score={text}>{text}</text>
<text {x} {y} class="t-dots dots-{size} num">{text}</text>
<text x={x + 2} y={y + 30} class="t-dots dots-xs cap" style="fill:var(--amber)">{caption}{sim ? ' · SIMULATED CROWD' : ''}</text>
