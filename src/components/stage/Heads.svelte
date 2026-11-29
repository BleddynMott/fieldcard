<svelte:options namespace="svg" />

<script lang="ts">
  // The audience in the pit, seen from behind in the dark: heads with the stage's light on
  // their rims. rows: [y, scale, how many]. rim: a paint, or a paint for each x.
  import { seeded } from '../../lib/stage';

  let { rows, rim, seed = 1, opacity = 0.6 }: { rows: [number, number, number][]; rim: string | ((x: number) => string); seed?: number; opacity?: number } = $props();

  const heads = $derived.by(() => {
    const rng = seeded(seed);
    const out: { x: number; y: number; s: number; rim: string }[] = [];
    rows.forEach(([y, s, n], k) => {
      for (let i = 0; i < n; i++) {
        const x = (i + 0.5 + (k & 1 ? 0.25 : -0.1)) * (390 / n) + (rng() - 0.5) * 6;
        out.push({ x, y: y + rng() * 5, s, rim: typeof rim === 'function' ? rim(x) : rim });
      }
    });
    return out;
  });
</script>

{#each heads as h, i (i)}
  <g transform="translate({h.x.toFixed(1)} {h.y.toFixed(1)}) scale({h.s})">
    <path d="M-9 12 Q-9 1 0 0 Q9 1 9 12Z" style="fill:var(--head)" />
    <circle cx="0" cy="-5" r="5.4" style="fill:var(--head-2)" />
    <path d="M-4.6 -8 A5.4 5.4 0 0 1 4.6 -8" fill="none" stroke-width="1.2" {opacity} style:stroke={h.rim} />
    <path d="M-8 4 Q-6 1.2 -1 .6" fill="none" stroke-width=".9" opacity={opacity * 0.6} style:stroke={h.rim} />
  </g>
{/each}
