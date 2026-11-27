<svelte:options namespace="svg" />

<script lang="ts">
  // One card: one person of the crowd (teal), or you (yellow). x is its middle, y its foot.
  let { x, y, w = 11, h = 13, you = false, k = 0, rise = false }: { x: number; y: number; w?: number; h?: number; you?: boolean; k?: number; rise?: boolean } = $props();
</script>

<g class:rise style="--k:{k}">
  <rect x={x - w / 2} y={y - h} width={w} height={h} rx="1.6" opacity=".8" filter="url(#fc-blur3)" style:fill={you ? 'var(--you)' : 'var(--crowd)'} />
  <rect x={x - w / 2 + 0.5} y={y - h + 0.5} width={w - 1} height={h - 1} rx="1.6" opacity=".95" style:fill={you ? 'var(--you-pale)' : 'var(--crowd-pale)'} />
</g>
