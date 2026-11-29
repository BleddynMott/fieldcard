<svelte:options namespace="svg" />

<script lang="ts">
  // The stage front: a dark wall the machine is set into, with a brass lip.
  let { y, lip = true, sill = false }: { y: number; lip?: boolean; sill?: boolean } = $props();
</script>

<rect x="0" {y} width="390" height={720 - y} fill="url(#fc-apron)" />
{#if sill}<rect x="0" {y} width="390" height="9" style="fill:var(--socket)" />{/if}
{#if lip}<rect x="0" {y} width="390" height="2.4" fill="url(#fc-brass)" />{/if}
