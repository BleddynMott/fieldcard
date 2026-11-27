<svelte:options namespace="svg" />

<script lang="ts">
  // One pool of light on the curtain, drawn round its own middle: its beam from above, its glow
  // and the pool itself (picked screen 12). d is the blob's outline in its 100-unit square
  // (blobPath); k is the one scale every pool shares, so the areas on screen keep the blobs'
  // ratios. r: its radius on screen, for the beam's width. y: how far down the curtain it is.
  let { d, k, r, y, gel }: { d: string; k: number; r: number; y: number; gel: string } = $props();
</script>

<!-- the one who draws it sets the blend (screen) on the group it moves, so the light adds to the curtain -->
<!-- light takes no finger: the one who draws it gives the pool its own round place to press -->
<g pointer-events="none">
  <path d="M-8 {-(y + 10)} L{(-r * 0.9).toFixed(1)} 0 H{(r * 0.9).toFixed(1)} L8 {-(y + 10)}Z" opacity=".34" filter="url(#fc-blur6)" style:fill={gel} />
  <path {d} transform="scale({k * 1.25}) translate(-50 -50)" opacity=".55" filter="url(#fc-blur6)" style:fill={gel} />
  <path {d} transform="scale({k}) translate(-50 -50)" opacity=".86" data-shape={k} style="fill:var(--pool)" />
</g>
