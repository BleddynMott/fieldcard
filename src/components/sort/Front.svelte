<svelte:options namespace="svg" />

<script lang="ts">
  // What lies over the pools: the dark at the top of the curtain, its scalloped hem, and the
  // stage front under it with its brass line (picked screen 12).
  import Apron from '../stage/Apron.svelte';
  import Shade from '../stage/Shade.svelte';

  let { hem }: { hem: number } = $props();
  const scallops = Array.from({ length: 9 }, (_, i) => i * 46);
</script>

<g pointer-events="none">
  <Shade top={150} />
  {#each scallops as x (x)}
    <path d="M{x} {hem - 3} q23 9 46 0 v6 h-46Z" opacity=".8" style="fill:var(--dark)" />
  {/each}
  <Apron y={hem} lip={false} />
  <rect x="0" y={hem} width="390" height="10" opacity=".5" filter="url(#fc-blur3)" style="fill:var(--black)" />
  <rect x="0" y={hem + 22} width="390" height="2.4" fill="url(#fc-brass)" />
</g>
