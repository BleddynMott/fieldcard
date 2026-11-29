<svelte:options namespace="svg" />

<script lang="ts">
  // Your lamp: the yellow lamp in a brass ring that you slide, push or throw. It is the one
  // big thing you touch on a rail, a dial or a lever.
  let { x, y, r = 19 }: { x: number; y: number; r?: number } = $props();
</script>

<g class="knob">
  <ellipse cx={x + 4} cy={y + 8} rx={r + 7} ry={r + 5} opacity=".6" filter="url(#fc-blur3)" style="fill:var(--black)" />
  <circle cx={x} cy={y} r={r * 2.8} opacity=".55" filter="url(#fc-blur14)" style="fill:var(--you)" />
  <circle cx={x} cy={y} r={r + 7} fill="url(#fc-brass)" />
  <circle cx={x} cy={y} r={r + 2} style="fill:var(--socket)" />
  <circle cx={x} cy={y} {r} fill="url(#fc-you)" />
  <ellipse cx={x - r * 0.37} cy={y - r * 0.42} rx={r * 0.34} ry={r * 0.2} opacity=".75" transform="rotate(-30 {x - r * 0.37} {y - r * 0.42})" style="fill:var(--white)" />
</g>
