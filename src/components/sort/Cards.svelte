<svelte:options namespace="svg" />

<script lang="ts">
  // Cards held up in the front row of the pit: the share of the crowd the fact line is about.
  // The row is seated exactly as Heads seats its first row (same seed, same draws), so each card
  // is over a head. up: how many of the row hold one. Drawn as Home draws a card in a hand.
  import { seeded } from '../../lib/stage';

  let { row, up, seed = 1 }: { row: [number, number, number]; up: number; seed?: number } = $props();

  const held = $derived.by(() => {
    const [y, s, n] = row;
    const rng = seeded(seed);
    const seats = Array.from({ length: n }, (_, i) => ({ x: (i + 0.5 - 0.1) * (390 / n) + (rng() - 0.5) * 6, y: y + rng() * 5, s }));
    // who holds one: spread along the row by a seeded shuffle, not bunched at one end
    const pick = seeded(seed + 7);
    const ids = seats.map((_, i) => i);
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(pick() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    return ids.slice(0, Math.max(0, Math.min(n, up))).map((i, q) => ({ ...seats[i], tilt: (pick() - 0.5) * 14, q }));
  });
</script>

{#each held as h (h.q)}
  <g transform="translate({h.x.toFixed(1)} {h.y.toFixed(1)}) scale({h.s})" data-card-up>
    <g class="rise" style="--k:{h.q}">
      <g transform="rotate({h.tilt.toFixed(1)} 6 -8)">
        <path d="M6 2 V-9" stroke-width="2.2" style="stroke:var(--head)" />
        <rect x="1" y="-19" width="10" height="11" rx="1.5" opacity=".8" filter="url(#fc-blur3)" style="fill:var(--crowd)" />
        <rect x="1.5" y="-18.5" width="9" height="10" rx="1.5" style="fill:var(--crowd-pale)" />
        <rect x="1.5" y="-18.5" width="9" height="10" rx="1.5" opacity=".55" style="fill:var(--crowd)" />
      </g>
    </g>
  </g>
{/each}
