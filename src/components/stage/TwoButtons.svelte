<svelte:options namespace="svg" />

<script lang="ts">
  // Two choices side by side. The left one is yellow: it keeps what is yours.
  import Button from './Button.svelte';

  let { y, a, b, ona, onb, small = false }: { y: number; a: string; b: string; ona?: () => void; onb?: () => void; small?: boolean } = $props();
</script>

<Button x={24} w={164} {y} label={a} kind="you" onclick={ona} small={small || a.length > 9} id="a" />
<Button x={202} w={164} {y} label={b} onclick={onb} small={small || b.length > 9} id="b" />
