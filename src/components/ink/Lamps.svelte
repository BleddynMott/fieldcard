<svelte:options namespace="svg" />

<script lang="ts">
  // INK's four ink lamps, set into the stage front under the thumb (P1): red, blue, green and
  // orange, each a glass lamp in a brass ring. A lamp takes the finger as it lands; lit: the lamp
  // your finger is on, its glass lit for a moment. Long jump's, Count's, Repeat's and Pair's
  // colours as paint (DESIGN.md), never your yellow.
  import { INK_NAMES } from '../../lib/rules/for-ink';

  // flash: changes on every tap, so the same lamp tapped twice in a row lights twice (review 12)
  let { y, lit = -1, flash = 0, ontap = undefined }: { y: number; lit?: number; flash?: number; ontap?: (i: number, stamp: number) => void } = $props();
  const PAINT = ['var(--ink-red)', 'var(--ink-blue)', 'var(--ink-green)', 'var(--ink-orange)'];
  const xs = [60, 150, 240, 330];
  const name = (i: number) => INK_NAMES[i][0] + INK_NAMES[i].slice(1).toLowerCase();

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
    <ellipse cx={x} cy={y + 34} rx="34" ry="7" opacity=".5" style="fill:var(--pit)" />
    {#if lit === i}
      {#key flash}<circle cx={x} cy={y} r="52" opacity=".55" filter="url(#fc-blur14)" class="lamp-on" style:fill={PAINT[i]} />{/key}
    {/if}
    <circle cx={x} cy={y} r="33" fill="url(#fc-brass)" />
    <circle cx={x} cy={y} r="26" style:fill={PAINT[i]} />
    <circle cx={x} cy={y} r="26" fill="url(#fc-cool)" opacity=".15" />
    <ellipse cx={x - 8} cy={y - 10} rx="9" ry="5" opacity=".45" style="fill:var(--white)" />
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
