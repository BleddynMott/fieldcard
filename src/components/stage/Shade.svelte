<svelte:options namespace="svg" />

<script lang="ts">
  // Dark laid over the foot of the screen (so the buttons read), or over the top (under a title).
  let { y = 560, top = 0 }: { y?: number; top?: number } = $props();
</script>

{#if top > 0}<rect width="390" height={top} fill="url(#fc-top)" />{:else}<rect {y} width="390" height={720 - y} fill="url(#fc-shade)" />{/if}
