<svelte:options namespace="svg" />

<script lang="ts">
  // The closed grey curtain Sort plays on, shaded, with the game's light over it (picked screen 12).
  let { gel, hem }: { gel: string; hem: number } = $props();
</script>

<rect x="0" y="0" width="390" height={hem} fill="url(#fc-drape)" />
<rect x="0" y="0" width="390" height={hem} fill="url(#fc-shade)" opacity=".85" />
<rect width="390" height={hem} opacity=".1" style:fill={gel} />
