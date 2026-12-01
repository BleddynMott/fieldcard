<svelte:options namespace="svg" />

<script lang="ts">
  // INK's stage behind the board (G-22 I1, J2): the back cloth with its folds and grain, washed in
  // INK's light, and the boards running back to the horizon, grained. top: where the stage
  // opening starts; hz: the horizon; front: the stage's edge.
  import { VP } from '../../lib/stage';

  let { top = 0, hz, front, wash = 0.22 }: { top?: number; hz: number; front: number; wash?: number } = $props();
  const folds = Array.from({ length: 9 }, (_, k) => k);
  const boards = Array.from({ length: 25 }, (_, k) => k - 12);
</script>

<rect x="0" y={top} width="390" height={hz - top} style="fill:var(--backcloth)" />
{#each folds as k (k)}
  <rect x={k * 46 - 6} y={top} width="22" height={hz - top} opacity=".07" style="fill:var(--black)" />
{/each}
<rect x="0" y={top} width="390" height={hz - top} filter="url(#fc-ink-grain)" opacity=".5" style="fill:var(--black)" />
<rect x="0" y={top} width="390" height={hz - top} opacity={wash} style="fill:var(--ink)" />
<path d="M0 {hz} H390 V{front} H0Z" style="fill:var(--boards)" />
<rect x="0" y={hz} width="390" height={front - hz} opacity=".16" style="fill:var(--ink)" />
{#each boards as i (i)}
  <path d="M{VP + i * 38 * 0.55} {hz} L{VP + i * 38} {front}" stroke-width="1.3" opacity=".55" style="stroke:var(--dark)" />
{/each}
<rect x="0" y={hz} width="390" height={front - hz} filter="url(#fc-ink-streak)" opacity=".35" style="fill:var(--black)" />
<rect x="0" y={hz} width="390" height={front - hz} fill="url(#fc-shade)" opacity=".35" />
<path d="M0 {hz} H390" stroke-width="1.5" opacity=".7" style="stroke:var(--dark)" />
