<svelte:options namespace="svg" />

<script lang="ts">
  // The game's light on the top of the house.
  let { gel, h = 252 }: { gel: string; h?: number } = $props();
</script>

<rect width="390" height={h} opacity=".8" style="fill:var(--stage-dark)" />
<ellipse cx="195" cy="30" rx="320" ry={h * 0.8} opacity=".34" filter="url(#fc-blur14)" style:fill={gel} />
