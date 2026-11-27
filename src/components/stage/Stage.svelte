<script lang="ts">
  // The frame of every screen: the dark house, the shared gradients, then scan lines and a
  // vignette over whatever the screen draws. One drawing, 390 by 720 (G-05 ruling 3).
  import type { Snippet } from 'svelte';
  import Defs from './Defs.svelte';
  import { H, W } from '../../lib/stage';

  let { label, children, bare = false }: { label: string; children?: Snippet; bare?: boolean } = $props();
</script>

<div class="stage-wrap" class:bare>
  <svg class="stage" viewBox="0 0 {W} {H}" role="group" aria-label={label}>
    <Defs />
    <rect width={W} height={H} fill="url(#fc-glow)" />
    {@render children?.()}
    <g pointer-events="none">
      <rect width={W} height={H} fill="url(#fc-scan)" />
      <rect width={W} height={H} fill="url(#fc-vig)" />
    </g>
  </svg>
</div>
