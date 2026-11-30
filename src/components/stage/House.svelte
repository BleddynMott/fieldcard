<svelte:options namespace="svg" />

<script lang="ts">
  // The house from your seat: rows of red seats seen from behind, far to near. counts[c] people
  // in column c hold a card up, so the house is the graph (G-04 ruling 35). you: the columns
  // where your yellow card stands on top of the pile. Drawn from the picked page's house10.
  import Card from './Card.svelte';
  import { CX, seeded, who, type Who } from '../../lib/stage';

  let {
    counts,
    you = [],
    rows = 9,
    y0 = 300,
    dy = 37,
    xs = CX,
    seed = 141,
    rise = false,
    floor = true,
  }: { counts: number[]; you?: number[]; rows?: number; y0?: number; dy?: number; xs?: number[]; seed?: number; rise?: boolean; floor?: boolean } = $props();

  // the same people sit in the same seats whatever the cards do
  const people = $derived.by(() => {
    const rng = seeded(seed);
    const out: Who[][] = [];
    for (let i = 0; i < rows; i++) out.push(Array.from({ length: xs.length + 2 }, () => who(rng)));
    return out;
  });
  // a seat past each end of the row, at the row's own pitch (G-20 ruling 183): at a fixed 27 the
  // five-column house (the read's, INK's G2) stood its end seats 27 from the first and last
  // columns, which are 64 apart, so they paired up and looked to overlap. The stage cuts what
  // falls past its frame.
  const pitch = $derived(xs.length > 1 ? xs[1] - xs[0] : 27);
  const seatX = (c: number) => (c < 0 ? xs[0] - pitch : c >= xs.length ? xs[xs.length - 1] + pitch : xs[c]);
  // a column you stand on keeps its last row for your card, so yours always shows
  const n = (c: number) => (you.includes(c) ? Math.min(counts[c] ?? 0, rows - 1) : (counts[c] ?? 0));
  const up = (i: number, c: number) => c >= 0 && c < xs.length && (i < n(c) || (you.includes(c) && i === n(c)));
  const mine = (i: number, c: number) => you.includes(c) && i === n(c);
</script>

<!-- the piles as drawn, for the play checks (G-24 review 3: compare what is drawn, not a copy) -->
<g data-counts={xs.map((_, c) => n(c)).join(' ')} display="none"></g>
{#if floor}<path d="M0 {y0 - 50} H390 V720 H0Z" style="fill:var(--house-floor)" />{/if}
{#each people as row, i (i)}
  {@const y = y0 + i * dy}
  <rect x="0" y={y + 5} width="390" height="12" style="fill:var(--row)" />
  {#each row as w, k (k)}
    {@const c = k - 1}
    {@const x = seatX(c) - 8}
    {@const on = up(i, c)}
    <g transform="translate({x} {y}) scale(1.04)">
      {#if on}<path d="M8 -12 V-28" stroke-width="3.2" stroke-linecap="round" style:stroke={w.top} />{/if}
      <path d="M-11 -4 Q-11 -15 -4 -16 L4 -16 Q11 -15 11 -4Z" style:fill={on ? w.top : 'var(--person-dark)'} />
      <circle cx="0" cy="-22" r="6.4" style:fill={on ? w.hair : 'var(--hair-dark)'} />
      {#if w.cut === 1}<path d="M-7 -22 Q-8 -13 -5 -13 H5 Q8 -13 7 -22Z" style:fill={on ? w.hair : 'var(--hair-dark)'} />{/if}
      {#if w.cut === 2}<circle cx="0" cy="-29.5" r="3" style:fill={on ? w.hair : 'var(--hair-dark)'} />{/if}
      <path d="M-5.2 -26 A6.4 6.4 0 0 1 5.2 -26" fill="none" stroke-width="1.1" opacity={on ? 0.85 : 0.45} style="stroke:var(--rim-light)" />
      <path d="M-10.4 -9 Q-10 -14.6 -4 -15.5" fill="none" stroke-width="1" opacity={on ? 0.6 : 0.3} style="stroke:var(--rim-light-2)" />
      <path d="M-12.5 5 V-5 Q-12.5 -13 -5 -13 H5 Q12.5 -13 12.5 -5 V5Z" fill="url(#fc-seat)" />
      <path d="M-9.5 -11.4 Q0 -13.6 9.5 -11.4" fill="none" stroke-width="1" opacity=".55" style="stroke:var(--seat-rim)" />
      <path d="M-12.5 5 V-5 Q-12.5 -13 -5 -13 H5 Q12.5 -13 12.5 -5 V5Z" opacity=".25" style="fill:var(--black)" />
    </g>
  {/each}
  <rect x="0" y={y - 46} width="390" height="54" opacity={Math.min(0.62, i * 0.085)} style="fill:var(--dark)" />
  {#each row as _, k (k)}
    {@const c = k - 1}
    {#if up(i, c)}<Card x={seatX(c) + 0.3} y={y - 29.1} w={11.4} h={13.5} you={mine(i, c)} k={i + c} {rise} />{/if}
  {/each}
{/each}
