<svelte:options namespace="svg" />

<script lang="ts">
  // The curtains at the sides of the stage, drawn over whatever stands on it. w: how far in
  // each hangs at the top. y2: where it meets the stage front.
  let { w = 34, y2, top = 0 }: { w?: number; y2: number; top?: number } = $props();
  const left = $derived(`M0 ${top} H${w} Q${w - 14} ${y2 * 0.5} ${w + 6} ${y2} H0Z`);
  const right = $derived(`M390 ${top} H${390 - w} Q${390 - w + 14} ${y2 * 0.5} ${390 - w - 6} ${y2} H390Z`);
</script>

<path d={left} fill="url(#fc-curt)" />
<path d={right} fill="url(#fc-curt)" />
<path d={left} fill="url(#fc-shade)" />
<path d={right} fill="url(#fc-shade)" />
