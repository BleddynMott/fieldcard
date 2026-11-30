<svelte:options namespace="svg" />

<script lang="ts">
  // The game's mark at the top left: a small lamp in its stage light, and its name.
  let { label, gel }: { label: string; gel: string } = $props();
</script>

<circle cx="32" cy="34" r="10" opacity=".6" filter="url(#fc-blur6)" style:fill={gel} />
<circle cx="32" cy="34" r="5.5" style:fill={gel} />
<circle cx="30.4" cy="32.4" r="1.6" opacity=".7" style="fill:var(--white)" />
<text x="46" y="39" class="t-dots dots-m tag" data-tag={label}>{label}</text>
