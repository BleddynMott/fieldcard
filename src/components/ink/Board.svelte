<svelte:options namespace="svg" />

<script lang="ts">
  // INK's machine: a pale board standing on the stage in its own light, with one colour word
  // painted on it (G-20 part F, the Stroop page's board). word: the colour it names; ink: the
  // paint. dim: the opening's word, faint, before Ready. at, of: the day's twelve as a row of
  // small bulbs along the board's foot, yours lit as you answer.
  import Bulb from '../stage/Bulb.svelte';
  import { INK_NAMES } from '../../lib/rules/for-ink';

  let { word, ink, dim = false, at = null, of = 12 }: { word: number; ink: number; dim?: boolean; at?: number | null; of?: number } = $props();
  const PAINT = ['var(--ink-red)', 'var(--ink-blue)', 'var(--ink-green)', 'var(--ink-orange)'];
  const x1 = 40;
  const x2 = 350;
  const y1 = 156;
  const y2 = 404;
  const pip = (i: number) => 195 + (i - (of - 1) / 2) * 22;
</script>

<ellipse cx="195" cy={y2 + 6} rx="170" ry="16" opacity=".45" filter="url(#fc-blur6)" style="fill:var(--black)" />
<rect x={x1 - 8} y={y1 - 8} width={x2 - x1 + 16} height={y2 - y1 + 16} rx="14" fill="url(#fc-brass)" />
<rect x={x1} y={y1} width={x2 - x1} height={y2 - y1} rx="8" style="fill:var(--ink-board)" />
<rect x={x1} y={y1} width={x2 - x1} height="60" rx="8" opacity=".35" fill="url(#fc-top)" />
{#key at}
  <g opacity={dim ? 0.3 : 1} class={dim ? '' : 'lamp-on'} data-word={INK_NAMES[word]} data-paint={ink}>
    <text x="195" y="300" class="ink-word mid" style:fill={PAINT[ink]}>{INK_NAMES[word]}</text>
  </g>
{/key}
{#if at !== null}
  {#each Array.from({ length: of }, (_, i) => i) as i (i)}
    <Bulb x={pip(i)} y={y2 - 22} r={4.5} kind={i < at ? 'you' : 'off'} />
  {/each}
{/if}

<style>
  .ink-word {
    font-family: var(--font-display);
    font-weight: var(--w-regular);
    font-size: var(--size-ink-word);
    letter-spacing: var(--track-tight);
  }
</style>
