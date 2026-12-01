<svelte:options namespace="svg" />

<script lang="ts">
  // One shadow cut-out on its rod (the picked page's shape10). Its form and style are the shape;
  // its kit is the beads threaded on the rod next to it, none to three (G-12 ruling 72), because
  // a shadow has no colour. The rod runs to the edge of the screen it hangs from or stands on.
  import { lookKey, type PairLook } from '../../lib/rules/for-pair';

  let { look, x, y, to, sz = 23, rot = 0 }: { look: PairLook; x: number; y: number; to: number; sz?: number; rot?: number } = $props();

  const dir = $derived(to < y ? -1 : 1);
  // five points, one straight up (G-23 ruling 238); the hole fits inside its middle
  const star = (o: number, i: number) =>
    Array.from({ length: 10 }, (_, k) => {
      const a = -Math.PI / 2 + (k * Math.PI) / 5;
      const r = k % 2 === 0 ? o : i;
      return `${k === 0 ? 'M' : 'L'}${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a) + o * 0.1).toFixed(2)}`;
    }).join(' ') + 'Z';
  const outline = $derived(
    {
      circle: `M${-sz} 0 A${sz} ${sz} 0 1 0 ${sz} 0 A${sz} ${sz} 0 1 0 ${-sz} 0Z`,
      square: `M${-sz * 0.86} ${-sz * 0.86} H${sz * 0.86} V${sz * 0.86} H${-sz * 0.86}Z`,
      triangle: `M0 ${-sz} L${sz * 0.98} ${sz * 0.78} H${-sz * 0.98}Z`,
      diamond: `M0 ${-sz * 1.08} L${sz * 0.82} 0 L0 ${sz * 1.08} L${-sz * 0.82} 0Z`,
      star: star(sz * 1.12, sz * 0.52),
      cross: `M${-sz * 0.36} ${-sz} H${sz * 0.36} V${-sz * 0.36} H${sz} V${sz * 0.36} H${sz * 0.36} V${sz} H${-sz * 0.36} V${sz * 0.36} H${-sz} V${-sz * 0.36} H${-sz * 0.36}Z`,
    }[look.form],
  );
  const hole = $derived(`M${-sz * 0.3} ${sz * 0.08} a${sz * 0.3} ${sz * 0.3} 0 1 0 ${sz * 0.6} 0 a${sz * 0.3} ${sz * 0.3} 0 1 0 ${-sz * 0.6} 0Z`);
  const beads = $derived(Array.from({ length: look.beads }, (_, j) => y + dir * (sz * 1.5 + j * sz * 0.5)));
</script>

<g filter="url(#fc-soft)" opacity=".93" data-look={lookKey(look)}>
  <path d="M{x} {y + dir * 20} V{to}" stroke-width="2.4" style="stroke:var(--shadow-ink)" />
  {#each beads as by, j (j)}
    <circle cx={x} cy={by} r={sz * 0.19} data-bead style="fill:var(--shadow-ink)" />
  {/each}
  <g transform="translate({x} {y}) rotate({rot})">
    {#if look.style === 'outline'}
      <path d={outline} fill="none" stroke-width={sz * 0.26} stroke-linejoin="round" style="stroke:var(--shadow-ink)" />
    {:else}
      <path d={look.style === 'hole' ? outline + hole : outline} fill-rule="evenodd" style="fill:var(--shadow-ink)" />
    {/if}
  </g>
</g>
