<svelte:options namespace="svg" />

<script lang="ts">
  // A reveal's score: one big yellow number that glows, level with Next. G-24 N1 (his pick, ruling
  // 253): on a game, "BETTER THAN" over it and "IN 100" beside it, so it reads as one phrase, his
  // "better than x in 100"; under it, after the lever, what the lever did (sub: BANKED, DOUBLED: 200
  // POINTS ...). Without better (the reads off the card) the caption sits beside the number as
  // G-23 D4 drew it, and goes under the number when it would reach Next. Scores are whole numbers.
  let { value, caption, x = 28, y = 652, size = 'score' as 'score' | '2xl' | 'xl', better = false, sub = '', lose = false }: { value: string | number; caption: string; x?: number; y?: number; size?: 'score' | '2xl' | 'xl'; better?: boolean; sub?: string; lose?: boolean } = $props();
  // a true minus sign; a loss from a wrong double is drawn in the loss paint, never yellow
  const text = $derived(String(value).replace(/^-/, '−'));
  // with better, the number is your place and stays yellow; a lost double's loss is the line under it
  const paint = $derived(lose && !better ? 'var(--lose)' : 'var(--you)');
  // the dot-matrix face's advance, as a share of its size, and the caption's (11px with tracking)
  const ADVANCE = { score: 33, '2xl': 26, xl: 17 } as const;
  const CAP = 8.4; // measured: IN 100 is 50 wide
  const NEXT_LEFT = 198; // Next's left edge, less a gap
  const beside = $derived(x + text.length * ADVANCE[size] + 12);
  const fits = $derived(better || beside + caption.length * CAP <= NEXT_LEFT);
  // with a line under the number, the number rises so both sit above the screen's foot
  const lift = $derived(better && sub ? 10 : 0);
</script>

{#if better}<text x={x + 2} y={y - lift - 46} class="t-dots dots-xs cap" style="fill:var(--amber)" data-lead>BETTER THAN</text>{/if}
<text {x} y={y - lift} class="t-dots dots-{size}" filter="url(#fc-blur6)" opacity=".8" data-score={text} style:fill={paint}>{text}</text>
<text {x} y={y - lift} class="t-dots dots-{size}" style:fill={paint}>{text}</text>
<text x={fits ? beside : x + 2} y={fits ? y - lift - 4 : y + 30} class="t-dots dots-xs cap" style="fill:var(--amber)" data-caption>{caption}</text>
{#if sub}<text x={x + 2} y={y - lift + 24} class="t-dots dots-xs cap" style:fill={lose ? 'var(--lose)' : 'var(--cream)'} data-sub>{sub}</text>{/if}
