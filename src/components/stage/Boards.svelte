<svelte:options namespace="svg" />

<script lang="ts">
  // A real stage: a back cloth and a boarded floor running back to the horizon, in the game's
  // light. Machines stand on it and throw their light on it (G-04 ruling 26).
  import { VP } from '../../lib/stage';

  let { gel, top = 0, hz, front }: { gel: string; top?: number; hz: number; front: number } = $props();
  const boards = Array.from({ length: 25 }, (_, k) => k - 12);
</script>

<rect x="0" y={top} width="390" height={hz - top} style="fill:var(--backcloth)" />
<rect x="0" y={top} width="390" height={hz - top} opacity=".26" style:fill={gel} />
<ellipse cx="195" cy={hz} rx="215" ry={(hz - top) * 0.8} opacity=".42" filter="url(#fc-blur14)" style:fill={gel} />
<path d="M0 {hz} H390 V{front} H0Z" style="fill:var(--boards)" />
<rect x="0" y={hz} width="390" height={front - hz} opacity=".14" style:fill={gel} />
{#each boards as i (i)}
  <path d="M{VP + i * 38 * 0.55} {hz} L{VP + i * 38} {front}" stroke-width="1.3" opacity=".55" style="stroke:var(--dark)" />
{/each}
<rect x="0" y={hz} width="390" height={front - hz} fill="url(#fc-shade)" opacity=".45" />
<ellipse cx="195" cy={hz + 4} rx="200" ry="14" opacity=".35" filter="url(#fc-blur6)" style:fill={gel} />
<path d="M0 {hz} H390" stroke-width="1.5" opacity=".7" style="stroke:var(--dark)" />
