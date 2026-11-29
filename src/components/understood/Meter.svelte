<svelte:options namespace="svg" />

<script lang="ts">
  // G-18 H2: Find yourself's dial, small, on a reveal: your place in the crowd is the needle,
  // LAST to BEST, and the bulbs up to it are yours. at is 0 to 100, from the rules. Drawn from
  // understood-g18.html dial18.
  import Bulb from '../stage/Bulb.svelte';

  let { cx, cy, r, at }: { cx: number; cy: number; r: number; at: number } = $props();
  const pt = (v: number, rad = r): [number, number] => {
    const a = Math.PI * (1 - v / 100);
    return [cx + rad * Math.cos(a), cy - rad * Math.sin(a)];
  };
  const arc = $derived(`M${cx - r} ${cy} A${r} ${r} 0 0 1 ${cx + r} ${cy}`);
  const tip = $derived(pt(Math.min(100, Math.max(0, at)), r - 6));
  const marks = Array.from({ length: 11 }, (_, k) => k * 10);
</script>

<g data-meter={at}>
  <path d={arc} fill="none" stroke-width="15" stroke-linecap="round" style="stroke:var(--rail-edge)" />
  <path d={arc} fill="none" stroke-width="12.5" stroke-linecap="round" style="stroke:var(--rail)" />
  {#each marks as v (v)}
    {@const [x, y] = pt(v)}
    <Bulb {x} {y} r={2.6} kind={v <= at ? 'you' : 'off'} />
  {/each}
  <path d="M{cx} {cy} L{tip[0].toFixed(1)} {tip[1].toFixed(1)}" stroke-width="7" opacity=".5" filter="url(#fc-blur3)" style="stroke:var(--you)" />
  <path d="M{cx} {cy} L{tip[0].toFixed(1)} {tip[1].toFixed(1)}" stroke-width="3.4" stroke-linecap="round" style="stroke:var(--you)" data-needle />
  <circle {cx} {cy} r="8" fill="url(#fc-brass)" />
  <circle {cx} {cy} r="3" style="fill:var(--brass-dark)" />
  <text x={cx - r} y={cy + 17} class="t-dots dots-xs cap mid" style="fill:var(--mute)">LAST</text>
  <text x={cx + r} y={cy + 17} class="t-dots dots-xs cap mid" style="fill:var(--cream)">BEST</text>
</g>
