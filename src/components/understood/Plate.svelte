<svelte:options namespace="svg" />

<script lang="ts">
  // G-18 H2 and J2: a small plate fixed to the picture, so a number sits on the thing it is about.
  // lead: a line from the plate to the point it names. paint: whose it is (you yellow, the crowd
  // teal, the edge its own). Drawn from understood-g18.html tab18 and lead18.
  let { x, y, text, paint = 'var(--you)', lead = null }: { x: number; y: number; text: string; paint?: string; lead?: [number, number, number, number] | null } = $props();
  const w = $derived(text.length * 7.3 + 18);
  const x0 = $derived(Math.max(6, Math.min(384 - w, x - w / 2)));
</script>

<g data-plate={text}>
  {#if lead}
    <path d="M{lead[0]} {lead[1]} L{lead[2]} {lead[3]}" stroke-width="1.4" opacity=".8" style:stroke={paint} />
    <circle cx={lead[2]} cy={lead[3]} r="2.6" style:fill={paint} />
  {/if}
  <rect x={x0} y={y - 14} width={w} height="21" rx="5" opacity=".9" style="fill:var(--dark)" />
  <rect x={x0} y={y - 14} width={w} height="21" rx="5" fill="none" stroke-width="1.3" style:stroke={paint} />
  <text x={x0 + w / 2} y={y + 1} class="t-dots dots-xs mid plate" style:fill={paint}>{text}</text>
</g>

<style>
  .plate {
    letter-spacing: var(--track-tight);
  }
</style>
