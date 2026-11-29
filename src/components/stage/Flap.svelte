<svelte:options namespace="svg" />

<script lang="ts">
  // One split-flap card showing one character. The number is yours (yellow) unless told otherwise.
  let { x, y, w, h, char, paint = 'var(--you)' }: { x: number; y: number; w: number; h: number; char: string; paint?: string } = $props();
  const fs = $derived(h * 0.86);
</script>

<rect {x} {y} width={w} height={h} rx={w * 0.07} style="fill:var(--flap)" />
<rect {x} {y} width={w} height={h / 2} rx={w * 0.07} opacity=".06" style="fill:var(--white)" />
{#key char}
  <g class="flap-turn" style="transform-origin:{x + w / 2}px {y + h / 2}px">
    <text x={x + w / 2} y={y + h / 2 + fs * 0.36} class="t-dots mid" filter="url(#fc-blur6)" opacity=".8" style:font-size="{fs}px" style:fill={paint}>{char}</text>
    <text x={x + w / 2} y={y + h / 2 + fs * 0.36} class="t-dots mid" style:font-size="{fs}px" style:fill={paint}>{char}</text>
  </g>
{/key}
<path d="M{x} {y + h / 2} H{x + w}" stroke-width={Math.max(2, h * 0.028)} opacity=".85" style="stroke:var(--black)" />
<circle cx={x + 3} cy={y + h / 2} r={h * 0.035} fill="url(#fc-brass)" />
<circle cx={x + w - 3} cy={y + h / 2} r={h * 0.035} fill="url(#fc-brass)" />
