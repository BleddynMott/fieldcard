<svelte:options namespace="svg" />

<script lang="ts">
  // One bulb. on: lit, warm. you: lit, yours. off: dark glass. dim: lit, far away.
  // trail: dark, with the last of your light on it.
  import type { BulbKind } from '../../lib/stage';

  let { x, y, r = 8, kind = 'off' as BulbKind, halo = false }: { x: number; y: number; r?: number; kind?: BulbKind; halo?: boolean } = $props();
  const lit = $derived(kind === 'on' || kind === 'you' || kind === 'dim');
</script>

{#if lit}
  <g opacity={kind === 'dim' ? 0.35 : 1} class="bulb lit">
    <circle cx={x} cy={y} r={r * 2.6} opacity=".5" filter="url(#fc-blur6)" style:fill={kind === 'you' ? 'var(--you)' : 'var(--amber)'} />
    <circle cx={x} cy={y} {r} fill={kind === 'you' ? 'url(#fc-you)' : 'url(#fc-bulb)'} />
  </g>
  {#if halo}<circle cx={x} cy={y} r={r * 3.2} opacity=".45" filter="url(#fc-blur6)" style="fill:var(--you)" />{/if}
{:else}
  <circle cx={x} cy={y} {r} fill="url(#fc-off)" />
  <circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.22} opacity=".25" style="fill:var(--white)" />
  {#if kind === 'trail'}<circle cx={x} cy={y} {r} opacity=".4" style="fill:var(--you)" />{/if}
{/if}
