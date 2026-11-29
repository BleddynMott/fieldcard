<svelte:options namespace="svg" />

<script lang="ts">
  // A number on split flaps, centred on cx, with your light behind it. digits pads with spaces.
  // run: the number is set by the game, not by a finger, so it turns over as a whole run of flaps
  // and lands on a small bell as it comes up on a touch, and again if it changes (G-21 F11; a
  // screen passes run={false} where a bell would mislead, as Repeat's end after a miss). A
  // number under a finger ticks a step at a time: one flap (F10), or step="clock", the needle's
  // clockwork tick (N6).
  import Flap from './Flap.svelte';
  import { click, clicks } from '../../lib/click';

  let { cx, y, value, w = 80, h = 80, gap = 6, digits = 2, window = false, run = false, step = 'tick' }: { cx: number; y: number; value: number | string; w?: number; h?: number; gap?: number; digits?: number; window?: boolean; run?: boolean; step?: 'tick' | 'clock' } = $props();
  const chars = $derived(String(value).padStart(digits, ' ').split(''));
  const total = $derived(chars.length * w + (chars.length - 1) * gap);
  const x0 = $derived(cx - total / 2);
  // a flap that turns ticks (G-19 part D): on each change of the number, not when it first shows
  let shown: string | null = null;
  $effect(() => {
    const now = String(value);
    if (shown === null && run) clicks.afterTouch('flaps');
    else if (shown !== null && now !== shown) click(run ? 'flaps' : step);
    shown = now;
  });
</script>

{#if window}<rect x={x0 - 14} y={y - 14} width={total + 28} height={h + 28} rx="18" class="window" />{/if}
<rect x={x0 - 6} y={y - 2} width={total + 12} height={h + 4} opacity=".22" filter="url(#fc-blur14)" style="fill:var(--you)" />
{#each chars as ch, i (i)}
  <Flap x={x0 + i * (w + gap)} {y} {w} {h} char={ch} />
{/each}
