<svelte:options namespace="svg" />

<script lang="ts">
  // INK's board turned over for the guess and the reveal (G-22 J2): its plank back in the same
  // dark frame and brass corners, hung by the same chains, the pivots it turned on at its sides,
  // INK's light from the hood on its top. The guess's dial is set into it (drawn by the screen).
  let { x1, y1, x2, y2 }: { x1: number; y1: number; x2: number; y2: number } = $props();
  const planks = $derived(Array.from({ length: 5 }, (_, k) => y1 + 12 + ((k + 1) * (y2 - y1 - 24)) / 6));
  const corners = $derived<[number, number, number, number][]>([
    [x1, y1, 1, 1],
    [x2, y1, -1, 1],
    [x1, y2, 1, -1],
    [x2, y2, -1, -1],
  ]);
  const mid = $derived((y1 + y2) / 2);
</script>

<g data-ink-back>
  <rect x={x1 + 10} y={y1 + 18} width={x2 - x1} height={y2 - y1 - 10} rx="6" opacity=".6" filter="url(#fc-ink-blur10)" style="fill:var(--black)" />
  <rect x={x1} y={y1} width={x2 - x1} height={y2 - y1} rx="5" fill="url(#fc-ink-wood)" />
  <rect x={x1 + 12} y={y1 + 12} width={x2 - x1 - 24} height={y2 - y1 - 24} fill="url(#fc-ink-back)" />
  {#each planks as py, k (k)}
    <path d="M{x1 + 12} {py} H{x2 - 12}" stroke-width="1.4" opacity=".6" style="stroke:var(--black)" />
    <path d="M{x1 + 12} {py + 1.4} H{x2 - 12}" stroke-width=".8" opacity=".12" style="stroke:var(--brass-light)" />
  {/each}
  <rect x={x1 + 12} y={y1 + 12} width={x2 - x1 - 24} height={y2 - y1 - 24} filter="url(#fc-ink-streak)" opacity=".5" style="fill:var(--black)" />
  <rect x={x1} y={y1} width={x2 - x1} height={y2 - y1} rx="5" filter="url(#fc-ink-streak)" opacity=".4" style="fill:var(--black)" />
  <rect x={x1 + 1} y={y1 + 1} width={x2 - x1 - 2} height="2" opacity=".55" style="fill:var(--ink)" />
  <!-- INK's light on the back, from the hood above -->
  <ellipse cx="195" cy={y1 + 20} rx="150" ry="70" opacity=".22" filter="url(#fc-blur14)" style="fill:var(--ink)" />
  {#each corners as [cx, cy, sx, sy], k (k)}
    <path d="M{cx} {cy} h{sx * 24} l{-sx * 4} {sy * 6} h{-sx * 14} v{sy * 14} l{-sx * 6} {sy * 4}Z" fill="url(#fc-brass)" />
    <circle cx={cx + sx * 7} cy={cy + sy * 7} r="2" style="fill:var(--brass-dark)" />
  {/each}
  <!-- the pivots it turned on -->
  <circle cx={x1} cy={mid} r="7" fill="url(#fc-ink-bezel)" />
  <circle cx={x1} cy={mid} r="2.4" style="fill:var(--brass-dark)" />
  <circle cx={x2} cy={mid} r="7" fill="url(#fc-ink-bezel)" />
  <circle cx={x2} cy={mid} r="2.4" style="fill:var(--brass-dark)" />
</g>
