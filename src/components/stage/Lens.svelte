<svelte:options namespace="svg" />

<script lang="ts">
  // A stage lamp pointing at you (Repeat's wall). off: dark glass in the game's light.
  // on: the pattern, in the game's light. you: your press, yellow.
  let { x, y, r = 48, state = 'off' as 'off' | 'on' | 'you', gel }: { x: number; y: number; r?: number; state?: 'off' | 'on' | 'you'; gel: string } = $props();
  const paint = $derived(state === 'you' ? 'var(--you)' : gel);
  const rays = Array.from({ length: 12 }, (_, q) => ({ a: (q * Math.PI) / 6 + 0.26, long: q % 2 === 0 }));
</script>

<circle cx={x + 4} cy={y + 6} r={r + 6} opacity=".6" filter="url(#fc-blur6)" style="fill:var(--black)" />
<circle cx={x} cy={y} r={r + 6} style="fill:var(--hard)" />
<circle cx={x} cy={y} r={r + 6} fill="none" stroke="url(#fc-brass)" stroke-width="2" />
<circle cx={x} cy={y} {r} style="fill:var(--lens-glass)" />
{#if state === 'off'}
  <circle cx={x} cy={y} {r} opacity=".13" style:fill={gel} />
  {#each [0.78, 0.56, 0.34] as k (k)}<circle cx={x} cy={y} r={r * k} fill="none" stroke-width="1" opacity=".07" style="stroke:var(--white)" />{/each}
  <path d="M{x - r * 0.62} {y - r * 0.42} A{r * 0.75} {r * 0.75} 0 0 1 {x - r * 0.1} {y - r * 0.74}" fill="none" stroke-width={r * 0.07} stroke-linecap="round" opacity=".22" style="stroke:var(--white)" />
  <circle cx={x} cy={y} r={r * 0.12} opacity=".35" style:fill={gel} />
{:else}
  <g class="lamp-on">
    <circle cx={x} cy={y} r={r * 2.5} opacity=".55" filter="url(#fc-blur14)" class="screen" style:fill={paint} />
    <circle cx={x} cy={y} {r} style:fill={paint} />
    <circle cx={x} cy={y} r={r * 0.72} opacity=".85" filter="url(#fc-blur6)" style="fill:var(--white)" />
    {#each [0.78, 0.56] as k (k)}<circle cx={x} cy={y} r={r * k} fill="none" stroke-width="1.2" opacity=".35" style="stroke:var(--white)" />{/each}
    {#each rays as q (q.a)}
      {@const l = q.long ? r * 1.9 : r * 1.5}
      <path d="M{(x + (r + 10) * Math.cos(q.a)).toFixed(1)} {(y + (r + 10) * Math.sin(q.a)).toFixed(1)} L{(x + l * Math.cos(q.a)).toFixed(1)} {(y + l * Math.sin(q.a)).toFixed(1)}" stroke-width="2.2" stroke-linecap="round" opacity=".8" style:stroke={state === 'you' ? 'var(--you-pale)' : 'var(--ray)'} />
    {/each}
  </g>
{/if}
