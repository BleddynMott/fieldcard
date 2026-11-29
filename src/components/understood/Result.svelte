<svelte:options namespace="svg" />

<script lang="ts">
  // G-18 H2: one form for a reveal's result: the points, big, and beside them the word POINTS;
  // under them the small dial with your place in the crowd at this game; and one line that says
  // it in words, with SIMULATED CROWD. better comes from the rules (stepBetter).
  import Meter from './Meter.svelte';

  let { points, better }: { points: number; better: number } = $props();
  const text = $derived(String(points).replace(/^-/, '−'));
  const wordX = $derived(28 + text.length * 30 + 8);
</script>

<g data-result-points={points} data-result-better={better}>
  <text x="28" y="612" class="t-dots dots-2xl" filter="url(#fc-blur6)" opacity=".8" aria-hidden="true" style="fill:var(--you)">{text}</text>
  <text x="28" y="612" class="t-dots dots-2xl" style="fill:var(--you)" data-score={text}>{text}</text>
  <text x={wordX} y="610" class="t-dots dots-xs cap" style="fill:var(--you)">POINTS</text>
  <Meter cx={104} cy={686} r={64} at={better} />
  <text x="30" y="714" class="t-dots dots-xs" style="fill:var(--amber)" data-result-line>BETTER THAN {better} IN 100 · SIMULATED CROWD</text>
</g>
