<svelte:options namespace="svg" />

<script lang="ts">
  // INK's four ink lamps, set into the stage front under the thumb (P1; G-22 I1): red, blue, green
  // and orange, each domed glass lit from inside in a screwed brass bezel, a lens's rings and a
  // filament in the glass, and its light falling down the stage front toward the thumb. A lamp
  // takes the finger as it lands; lit: the lamp your finger is on, its glass and light up for a
  // moment. Long jump's, Count's, Repeat's and Pair's colours as paint (DESIGN.md), never your
  // yellow, never a state.
  import { INK_NAMES } from '../../lib/rules/for-ink';

  // flash: changes on every tap, so the same lamp tapped twice in a row lights twice (review 12)
  let { y, lit = -1, flash = 0, ontap = undefined }: { y: number; lit?: number; flash?: number; ontap?: (i: number, stamp: number) => void } = $props();
  const PAINT = ['var(--ink-red)', 'var(--ink-blue)', 'var(--ink-green)', 'var(--ink-orange)'];
  const xs = [60, 150, 240, 330];
  const name = (i: number) => INK_NAMES[i][0] + INK_NAMES[i].slice(1).toLowerCase();
  // the bezel's six screws
  const screws = Array.from({ length: 6 }, (_, k) => (k * Math.PI) / 3 + 0.5);
  const rings = [9, 15, 21, 27];

  // one finger, one answer: a second finger or a held key answers nothing (review 4)
  function down(i: number) {
    return (e: PointerEvent) => {
      if (e.button === 0 && e.isPrimary) ontap?.(i, e.timeStamp);
    };
  }
  function key(i: number) {
    return (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (!e.repeat) ontap?.(i, e.timeStamp);
      }
    };
  }
  // a click with no finger behind it (a screen reader's): a finger's was taken as it landed (review 5)
  function click(i: number) {
    return (e: MouseEvent) => {
      if (e.detail === 0) ontap?.(i, e.timeStamp);
    };
  }
</script>

{#each xs as x, i (i)}
  <g data-lamp={i}>
    <!-- its light down the stage front, toward the thumb, and its glow round it -->
    <path d="M{x - 30} {y} L{x + 30} {y} L{x + 46} {y + 150} L{x - 46} {y + 150}Z" fill="url(#fc-ink-spill-{i})" opacity=".35" filter="url(#fc-blur6)" />
    <circle cx={x} cy={y} r="52" opacity=".32" filter="url(#fc-blur14)" style:fill={PAINT[i]} />
    {#if lit === i}
      {#key flash}
        <g class="lamp-on">
          <path d="M{x - 30} {y} L{x + 30} {y} L{x + 46} {y + 150} L{x - 46} {y + 150}Z" fill="url(#fc-ink-spill-{i})" opacity=".55" filter="url(#fc-blur6)" />
          <circle cx={x} cy={y} r="78" opacity=".6" filter="url(#fc-blur14)" style:fill={PAINT[i]} />
        </g>
      {/key}
    {/if}
    <!-- the hole in the stage front it is set into, and the bezel screwed down -->
    <circle cx={x} cy={y + 3} r="41" style="fill:var(--pit)" />
    <circle cx={x} cy={y} r="38" fill="url(#fc-ink-bezel)" />
    <circle cx={x} cy={y} r="33.5" fill="none" stroke-width="2.2" style="stroke:var(--brass-dark)" />
    <path d="M{x - 30} {y - 22} A38 38 0 0 1 {x + 18} {y - 34}" fill="none" stroke-width="1.4" opacity=".7" style="stroke:var(--brass-light)" />
    {#each screws as a, k (k)}
      <circle cx={x + 35.6 * Math.cos(a)} cy={y + 35.6 * Math.sin(a)} r="2.1" style="fill:var(--brass-deep)" />
      <path d="M{x + 35.6 * Math.cos(a) - 1.4} {y + 35.6 * Math.sin(a)} h2.8" stroke-width=".8" style="stroke:var(--brass-dark)" />
    {/each}
    <!-- the glass, lit from inside -->
    <circle cx={x} cy={y} r="31" fill="url(#fc-ink-glass-{i})" />
    {#if lit === i}
      {#key flash}<circle cx={x} cy={y} r="31" class="lamp-on" fill="url(#fc-ink-glass-hot-{i})" />{/key}
    {/if}
    <!-- a lens's rings in the glass, the filament behind them -->
    {#each rings as rr (rr)}
      <circle cx={x} cy={y} r={rr} fill="none" stroke-width="1" opacity=".18" style="stroke:var(--white)" />
      <circle cx={x} cy={y + 1} r={rr} fill="none" stroke-width=".8" opacity=".14" style="stroke:var(--black)" />
    {/each}
    <path d="M{x - 7} {y + 2} q1.75 -5 3.5 0 t3.5 0 t3.5 0 t3.5 0" fill="none" stroke-width="1.6" opacity=".75" filter="url(#fc-ink-blur1)" style="stroke:var(--bulb-hot)" />
    <!-- the glass's edge in shadow under the bezel, and the shine on its dome -->
    <circle cx={x} cy={y} r="30" fill="none" stroke-width="3" opacity=".45" style="stroke:var(--black)" />
    <ellipse cx={x - 10} cy={y - 13} rx="11" ry="6" opacity=".6" transform="rotate(-28 {x - 10} {y - 13})" style="fill:var(--white)" />
    <ellipse cx={x + 14} cy={y + 16} rx="6" ry="2.4" opacity=".22" transform="rotate(-40 {x + 14} {y + 16})" style="fill:var(--white)" />
  </g>
{/each}
{#if ontap}
  {#each xs as x, i (i)}
    <g class="hit" role="button" tabindex="0" aria-label="{name(i)} ink" data-btn="ink-{i}" onpointerdown={down(i)} onkeydown={key(i)} onclick={click(i)}>
      <circle cx={x} cy={y} r="42" fill="transparent" class="reach" />
    </g>
  {/each}
{/if}

<style>
  .hit:focus-visible .reach {
    stroke: var(--white);
    stroke-width: var(--line-truth);
    stroke-dasharray: var(--space-1) var(--space-1);
  }
</style>
