<svelte:options namespace="svg" />

<script lang="ts">
  // INK's hooded lamp, hanging from the batten and pointing down: an iron hood on a brass collar,
  // INK's light in its mouth and spilling under it (G-22 I1, J2). x, y: the hood's mouth; s: scale.
  let { x, y, s = 1 }: { x: number; y: number; s?: number } = $props();
</script>

<g transform="translate({x} {y}) scale({s})">
  <path d="M0 -26 V-12" stroke-width="3" style="stroke:var(--brass-deep)" />
  <rect x="-5" y="-15" width="10" height="7" rx="2" fill="url(#fc-brass)" />
  <path d="M-18 -8 H18 L26 16 H-26Z" fill="url(#fc-ink-iron)" />
  <path d="M-18 -8 H18 L19 -4 H-19Z" opacity=".5" style="fill:var(--brass-light)" />
  <path d="M-26 16 H26" stroke-width="2.4" stroke="url(#fc-brass)" />
  <ellipse cx="0" cy="17" rx="24" ry="4" style="fill:var(--ink)" />
  <ellipse cx="0" cy="17" rx="14" ry="2.2" opacity=".85" style="fill:var(--white)" />
  <ellipse cx="0" cy="20" rx="34" ry="12" opacity=".7" filter="url(#fc-blur6)" style="fill:var(--ink)" />
</g>
