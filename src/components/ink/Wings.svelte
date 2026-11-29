<svelte:options namespace="svg" />

<script lang="ts">
  // INK's curtains at the sides, their inner edges caught by INK's light, and the stage front
  // under them, grained, with its socket band and brass lip (G-22 I1, J2). y2: where the curtains
  // meet the stage front; w: how far in each hangs; top: where they start.
  import Curtains from '../stage/Curtains.svelte';

  let { y2, w = 28, top = 0 }: { y2: number; w?: number; top?: number } = $props();
  const left = $derived(`M${w} ${top} Q${w - 14} ${y2 * 0.5} ${w + 6} ${y2}`);
  const right = $derived(`M${390 - w} ${top} Q${390 - w + 14} ${y2 * 0.5} ${390 - w - 6} ${y2}`);
</script>

<Curtains {w} {y2} {top} />
<path d={left} fill="none" stroke-width="3" opacity=".35" filter="url(#fc-blur3)" style="stroke:var(--ink)" />
<path d={right} fill="none" stroke-width="3" opacity=".35" filter="url(#fc-blur3)" style="stroke:var(--ink)" />
<rect x="0" y={y2} width="390" height={720 - y2} fill="url(#fc-apron)" />
<rect x="0" y={y2} width="390" height={720 - y2} filter="url(#fc-ink-streak)" opacity=".3" style="fill:var(--black)" />
<rect x="0" y={y2} width="390" height="10" style="fill:var(--socket)" />
<rect x="0" y={y2} width="390" height="2.6" fill="url(#fc-brass)" />
