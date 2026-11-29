<svelte:options namespace="svg" />

<script lang="ts">
  // INK's machine (G-22 I1, design/directions/ink-g22.html): a pale board hung on chains, framed
  // in dark wood with brass corners, lit from the hood above, its shadow falling down and back on
  // the back cloth. One colour word painted on it. word: the colour it names; ink: the paint. dim:
  // the opening's word, faint, before Ready. at, of: the day's twelve as a row of small bulbs set
  // into the frame's foot, yours lit as you answer.
  import Bulb from '../stage/Bulb.svelte';
  import { INK_NAMES } from '../../lib/rules/for-ink';

  let { word, ink, dim = false, at = null, of = 12 }: { word: number; ink: number; dim?: boolean; at?: number | null; of?: number } = $props();
  const PAINT = ['var(--ink-red)', 'var(--ink-blue)', 'var(--ink-green)', 'var(--ink-orange)'];
  const x1 = 30; // wide enough for ORANGE, the longest word, on the paper
  const x2 = 360;
  const y1 = 150;
  const y2 = 372;
  const fw = 13; // the frame's sides and top
  const foot = 26; // the frame's foot, where the twelve sit
  const px1 = x1 + fw;
  const px2 = x2 - fw;
  const py1 = y1 + fw;
  const py2 = y2 - foot;
  const wordY = (py1 + py2) / 2 + 20;
  const pip = (i: number) => 195 + (i - (of - 1) / 2) * 21;
  // each corner: where it is, and which way its plate runs
  const corners: [number, number, number, number][] = [
    [x1, y1, 1, 1],
    [x2, y1, -1, 1],
    [x1, y2, 1, -1],
    [x2, y2, -1, -1],
  ];
</script>

<!-- its shadow on the back cloth: the lamp is above and in front, so it falls down and back -->
<rect x={x1 + 10} y={y1 + 22} width={x2 - x1} height={y2 - y1} rx="6" opacity=".6" filter="url(#fc-ink-blur10)" style="fill:var(--black)" />
<!-- the frame -->
<rect x={x1} y={y1} width={x2 - x1} height={y2 - y1} rx="5" fill="url(#fc-ink-wood)" />
<rect x={x1} y={y1} width={x2 - x1} height={y2 - y1} rx="5" filter="url(#fc-ink-streak)" opacity=".55" style="fill:var(--black)" />
<rect x={x1 + 1} y={y1 + 1} width={x2 - x1 - 2} height="2" opacity=".55" style="fill:var(--ink)" />
<!-- the paper, lit from the hood above -->
<rect x={px1 - 2} y={py1 - 2} width={px2 - px1 + 4} height={py2 - py1 + 4} style="fill:var(--pit)" />
<rect x={px1} y={py1} width={px2 - px1} height={py2 - py1} fill="url(#fc-ink-paper)" />
<rect x={px1} y={py1} width={px2 - px1} height={py2 - py1} filter="url(#fc-ink-grain)" opacity=".16" style="fill:var(--ink-grain)" />
<rect x={px1} y={py1} width={px2 - px1} height="8" opacity=".35" filter="url(#fc-blur3)" style="fill:var(--black)" />
{#key at}
  <g opacity={dim ? 0.3 : 1} class={dim ? '' : 'lamp-on'} data-word={INK_NAMES[word]} data-paint={ink}>
    <text x="195" y={wordY} class="ink-word mid" style:fill={PAINT[ink]}>{INK_NAMES[word]}</text>
  </g>
{/key}
<!-- the twelve, set into the frame's foot -->
<rect x={px1} y={py2 + 5} width={px2 - px1} height="16" rx="8" style="fill:var(--socket)" />
{#if at !== null}
  {#each Array.from({ length: of }, (_, i) => i) as i (i)}
    <Bulb x={pip(i)} y={py2 + 13} r={4.3} kind={i < at ? 'you' : 'off'} />
  {/each}
{/if}
<!-- brass corners, a screw in each -->
{#each corners as [cx, cy, sx, sy], k (k)}
  <path d="M{cx} {cy} h{sx * 24} l{-sx * 4} {sy * 6} h{-sx * 14} v{sy * 14} l{-sx * 6} {sy * 4}Z" fill="url(#fc-brass)" />
  <circle cx={cx + sx * 7} cy={cy + sy * 7} r="2" style="fill:var(--brass-dark)" />
{/each}
<!-- the hooks the chains take -->
<circle cx={x1 + 30} cy={y1 - 3} r="4" fill="none" stroke-width="2" style="stroke:var(--brass-light)" />
<circle cx={x2 - 30} cy={y1 - 3} r="4" fill="none" stroke-width="2" style="stroke:var(--brass-light)" />

<style>
  .ink-word {
    font-family: var(--font-display);
    font-weight: var(--w-regular);
    font-size: var(--size-ink-word);
    letter-spacing: var(--track-tight);
  }
</style>
