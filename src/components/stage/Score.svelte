<svelte:options namespace="svg" />

<script lang="ts">
  // A reveal's score (G-23 D4, ruling 246): one big yellow number that glows, level with Next, and
  // beside it a caption of a word or two that says what it is (IN 100, DOUBLED ...). When the
  // caption would reach Next it goes under the number. Scores are whole numbers (0 to 100, or
  // −100 to 200 after a double), so the dot matrix's full stop, which reads as a plus, is never
  // needed. sim: add SIMULATED CROWD (off on reveals since G-23; Home and the scorecard say it).
  let { value, caption, x = 28, y = 652, size = 'score' as 'score' | '2xl' | 'xl', sim = false, lose = false }: { value: string | number; caption: string; x?: number; y?: number; size?: 'score' | '2xl' | 'xl'; sim?: boolean; lose?: boolean } = $props();
  // a true minus sign; a loss from a wrong double is drawn in the loss paint, never yellow
  const text = $derived(String(value).replace(/^-/, '−'));
  const paint = $derived(lose ? 'var(--lose)' : 'var(--you)');
  const words = $derived(caption + (sim ? ' · SIMULATED CROWD' : ''));
  // the dot-matrix face's advance, as a share of its size, and the caption's (11px with tracking)
  const ADVANCE = { score: 33, '2xl': 26, xl: 17 } as const;
  const CAP = 8.4; // measured: IN 100 is 50 wide
  const NEXT_LEFT = 198; // Next's left edge, less a gap
  const beside = $derived(x + text.length * ADVANCE[size] + 12);
  const fits = $derived(beside + words.length * CAP <= NEXT_LEFT);
</script>

<text {x} {y} class="t-dots dots-{size}" filter="url(#fc-blur6)" opacity=".8" data-score={text} style:fill={paint}>{text}</text>
<text {x} {y} class="t-dots dots-{size}" style:fill={paint}>{text}</text>
<text x={fits ? beside : x + 2} y={fits ? y - 4 : y + 30} class="t-dots dots-xs cap" style="fill:var(--amber)" data-caption>{words}</text>
