<svelte:options namespace="svg" />

<script lang="ts">
  // A line in the dot matrix: captions, tags, numbers. size: xs, s, m, l, xl.
  let {
    x,
    y,
    text,
    size = 'xs' as 'xs' | 's' | 'm' | 'l' | 'xl',
    paint = 'var(--amber)',
    anchor = 'middle' as 'start' | 'middle' | 'end',
    wide = false,
    glow = false,
  }: { x: number; y: number; text: string | number; size?: 'xs' | 's' | 'm' | 'l' | 'xl'; paint?: string; anchor?: 'start' | 'middle' | 'end'; wide?: boolean; glow?: boolean } = $props();
</script>

{#if glow}<text {x} {y} class="t-dots dots-{size} cap" class:wide text-anchor={anchor} filter="url(#fc-blur6)" opacity=".8" style:fill={paint}>{text}</text>{/if}
<text {x} {y} class="t-dots dots-{size} cap" class:wide text-anchor={anchor} style:fill={paint}>{text}</text>
