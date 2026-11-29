<svelte:options namespace="svg" />

<script lang="ts">
  // A big lamp in a brass ring: what you have won clicks on as one of these.
  // on: lit. cur: the one that has just clicked on, with rays. off: dark glass.
  let { x, y, r = 36, state = 'off' as 'on' | 'cur' | 'off', kind = 'you' as 'you' | 'crowd' }: { x: number; y: number; r?: number; state?: 'on' | 'cur' | 'off'; kind?: 'you' | 'crowd' } = $props();
  const rays = Array.from({ length: 10 }, (_, q) => (q * Math.PI) / 5 + 0.3);
  const paint = $derived(kind === 'you' ? 'var(--you)' : 'var(--crowd)');
</script>

<circle cx={x} cy={y} r={r + 3.5} stroke="url(#fc-brass)" stroke-width="1.6" style="fill:var(--socket)" />
{#if state === 'off'}
  <circle cx={x} cy={y} {r} fill="url(#fc-off)" />
  <ellipse cx={x - r * 0.34} cy={y - r * 0.4} rx={r * 0.26} ry={r * 0.15} opacity=".16" transform="rotate(-30 {x - r * 0.34} {y - r * 0.4})" style="fill:var(--white)" />
{:else}
  <g class="lamp-on">
    <circle cx={x} cy={y} r={state === 'cur' ? r * 2.6 : r * 1.8} opacity={state === 'cur' ? 0.6 : 0.35} filter="url(#fc-blur14)" style:fill={paint} />
    <circle cx={x} cy={y} {r} fill={kind === 'you' ? 'url(#fc-you)' : 'url(#fc-cool)'} />
    <ellipse cx={x - r * 0.34} cy={y - r * 0.4} rx={r * 0.3} ry={r * 0.18} opacity=".7" transform="rotate(-30 {x - r * 0.34} {y - r * 0.4})" style="fill:var(--white)" />
    {#if state === 'cur'}
      {#each rays as a (a)}
        <path d="M{x + (r + 8) * Math.cos(a)} {y + (r + 8) * Math.sin(a)} L{x + (r + 15) * Math.cos(a)} {y + (r + 15) * Math.sin(a)}" stroke-width="2.2" stroke-linecap="round" style="stroke:var(--you-pale)" />
      {/each}
    {/if}
  </g>
{/if}
