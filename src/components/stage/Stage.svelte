<script lang="ts">
  // The frame of every screen: the dark house, the shared gradients, then scan lines and a
  // vignette over whatever the screen draws. One drawing, 390 by 720 (G-05 ruling 3), cut at its
  // frame: nothing it draws shows beside it (G-20 ruling 183).
  import type { Snippet } from 'svelte';
  import Defs from './Defs.svelte';
  import { H, W } from '../../lib/stage';

  let { label, children }: { label: string; children?: Snippet } = $props();
</script>

<div class="stage-wrap">
  <svg class="stage" viewBox="0 0 {W} {H}" role="group" aria-label={label}>
    <Defs />
    <!-- the drawing ends at its frame (G-20 ruling 183): on a phone whose screen is wider for its
         height than 390 by 720 the page shows a strip beside the drawing, and anything drawn past
         its edge (the house's outer seats) showed there without the scan lines and the shade over
         it, brighter than the rest -->
    <clipPath id="fc-frame"><rect width={W} height={H} /></clipPath>
    <rect width={W} height={H} fill="url(#fc-glow)" />
    <g clip-path="url(#fc-frame)">{@render children?.()}</g>
    <g pointer-events="none">
      <rect width={W} height={H} fill="url(#fc-scan)" />
      <rect width={W} height={H} fill="url(#fc-vig)" />
    </g>
  </svg>
</div>
