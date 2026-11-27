<svelte:options namespace="svg" />

<script lang="ts">
  // Next, at the right of a reveal, beside its score.
  import Button from './Button.svelte';

  let { y = 604, label = 'Next', onclick }: { y?: number; label?: string; onclick?: () => void } = $props();
</script>

<Button x={206} w={160} {y} {label} {onclick} id="next" />
