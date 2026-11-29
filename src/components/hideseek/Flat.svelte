<svelte:options namespace="svg" />

<script lang="ts">
  // One piece of painted scenery standing on the boards (the picked page's flat10, redrawn for
  // G-11: its review called the mock-up's pieces cut-outs, flat when lit). It stands on the
  // floor: it throws its own outline as a shadow, away from whatever lights it; the stage light
  // catches its upper edge and falls across its face; and when the follow spot is on it, it
  // shows its paint, its paint's light lies on the floor in front of it, and its shadow swings
  // away from the beam. x, y: its foot. s: its size there. uid: for its own clip.
  import Card from '../stage/Card.svelte';
  import { FLATS, paintOf } from './flats';

  let {
    kind,
    uid,
    x,
    y,
    s,
    lit = false,
    you = false,
    mine = false,
    cards = 0,
    youCard = false,
    far = 0,
    spill = null,
    rise = false,
  }: {
    kind: string;
    uid: number;
    x: number;
    y: number;
    s: number;
    lit?: boolean; // the follow spot is on it
    you?: boolean; // your light leaks out from behind it
    mine?: boolean; // the reveal: this is the one you hid behind
    cards?: number; // the crowd's cards up from behind it
    youCard?: boolean;
    far?: number; // 0 at the stage front to 1 at the back: further pieces sit deeper in the dark
    spill?: { dx: number; dy: number; a: number } | null; // your light from a neighbour, on the edge that faces it
    rise?: boolean;
  } = $props();

  const f = $derived(FLATS[kind]);
  const paint = $derived(paintOf(kind));
  // the shadow is the piece's own outline laid on the floor: to the right and forward from the
  // stage light, to the left and forward from the follow spot (its beam comes from the top
  // right), straight forward from your light behind it
  const shadow = $derived(you ? 'matrix(1 0 0 -0.5 0 0)' : lit ? 'matrix(1 0 0.75 -0.34 0 0)' : 'matrix(1 0 -0.6 -0.22 0 0)');
  const crowd = $derived.by(() => {
    const out: { x: number; y: number; w: number; h: number }[] = [];
    const w = 8.5 * s + 2;
    const h = 10 * s + 3;
    for (let j = 0; j < cards; j++) {
      const cx = x + (j - (cards - 1) / 2) * (w + 1.5) * (cards > 6 ? 0.62 : 1);
      const top = y - f.h * s - h * 0.55 - (j % 2) * 4 * s - (cards > 6 && j % 3 === 0 ? h * 0.8 : 0);
      out.push({ x: cx, y: top + h, w, h });
    }
    return out;
  });
  const yw = $derived(11 * s + 3);
  const yh = $derived(13 * s + 4);
  // your card stands clear of the crowd's, above them
  const youFoot = $derived(y - f.h * s + yh * 0.4 - (cards > 0 ? (10 * s + 3) * 0.95 : 0));
</script>

<!-- light on the floor, then the shadow across it -->
<g transform="translate({x.toFixed(1)} {y.toFixed(1)}) scale({s.toFixed(3)})">
  {#if you}
    <ellipse cx="0" cy="4" rx={f.w * 0.95} ry="15" opacity=".5" filter="url(#fc-blur6)" style="fill:var(--you)" />
  {:else if lit}
    <ellipse cx={-f.w * 0.1} cy="7" rx={f.w * 0.7} ry="9" opacity=".42" filter="url(#fc-blur6)" style:fill={paint} />
  {/if}
  <path d={f.d} transform={shadow} opacity={lit ? 0.62 : you ? 0.6 : 0.5} filter="url(#fc-soft)" style="fill:var(--black)" />
  <ellipse cx="0" cy="1" rx={f.w * 0.5} ry="2.6" opacity=".55" style="fill:var(--black)" />
</g>

{#if you}
  <circle cx={x} cy={y - f.h * s * 0.6} r={46 * s} opacity=".75" filter="url(#fc-blur14)" style="fill:var(--you)" />
  <circle cx={x} cy={y - f.h * s * 0.7} r={22 * s} opacity=".5" filter="url(#fc-blur6)" style="fill:var(--you-beam)" />
{/if}

<!-- cards come up from behind -->
{#each crowd as c, j (j)}
  <g data-crowd-card><Card x={c.x} y={c.y} w={c.w} h={c.h} k={j + uid} {rise} /></g>
{/each}
{#if youCard}
  <circle cx={x + f.h * s * 0.1} cy={youFoot - yh * 0.5} r={yw * 1.5} opacity=".45" filter="url(#fc-blur6)" style="fill:var(--you)" />
  <g data-you-card><Card x={x + f.h * s * 0.1} y={youFoot} w={yw} h={yh} you k={uid + 9} {rise} /></g>
{/if}

<g transform="translate({x.toFixed(1)} {y.toFixed(1)}) scale({s.toFixed(3)})">
  <clipPath id="fc-flat-{uid}"><path d={f.d} /></clipPath>
  {#if spill}<path d={f.d} transform="translate({spill.dx.toFixed(2)} {spill.dy.toFixed(2)})" opacity={spill.a} style="fill:var(--you)" />{/if}
  {#if lit}
    <!-- the beam catches the edge that faces it -->
    <path d={f.d} transform="translate(1.5 -1.6)" opacity=".95" style="fill:var(--beam)" />
    {#if mine}<path d={f.d} transform="translate(-1.8 -1.8)" opacity=".95" style="fill:var(--you)" />{/if}
  {:else}
    <path d={f.d} transform="translate(-1.6 -1.8)" opacity={you || mine ? 0.95 : 0.7 - far * 0.25} style:fill={you || mine ? 'var(--you)' : 'var(--flat-edge)'} />
  {/if}
  <path d={f.d} style:fill={lit ? paint : 'var(--flat-dark)'} />
  <g clip-path="url(#fc-flat-{uid})">
    {#if lit}
      <ellipse cx={f.w * 0.32} cy={-f.h * 0.82} rx={f.w * 0.5} ry={f.h * 0.5} opacity=".42" filter="url(#fc-blur6)" style="fill:var(--beam)" />
      <ellipse cx={-f.w * 0.5} cy={-f.h * 0.2} rx={f.w * 0.42} ry={f.h * 0.7} opacity=".4" filter="url(#fc-blur6)" style="fill:var(--black)" />
      <rect x={-f.w / 2 - 4} y={-f.h - 2} width={f.w + 8} height={f.h + 4} fill="url(#fc-shade)" opacity=".3" />
    {:else}
      <ellipse cx={-f.w * 0.3} cy={-f.h * 0.9} rx={f.w * 0.55} ry={f.h * 0.5} opacity={0.4 - far * 0.15} filter="url(#fc-blur6)" style="fill:var(--hide)" />
      <rect x={-f.w / 2 - 4} y={-f.h - 2} width={f.w + 8} height={f.h + 4} fill="url(#fc-shade)" opacity=".55" />
      {#if you}<rect x={-f.w / 2 - 4} y={-f.h - 2} width={f.w + 8} height={f.h + 4} opacity=".35" style="fill:var(--hide-dark)" />{/if}
    {/if}
  </g>
  {#if f.lines}
    <path d={f.lines} fill="none" stroke-width={lit ? 1.6 : 1} opacity={lit ? 0.55 : 0.22} style:stroke={lit ? 'var(--sign)' : 'var(--flat-line)'} />
  {/if}
  {#if !lit && far > 0}<path d={f.d} opacity={far * 0.3} style="fill:var(--hide-dark)" />{/if}
</g>
