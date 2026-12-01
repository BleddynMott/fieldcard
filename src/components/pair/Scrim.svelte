<svelte:options namespace="svg" />

<script lang="ts">
  // Pair's machine: a shadow screen lit from behind, with twenty cut-outs on rods (the picked
  // page's pair10). lit: the shape the game lights, a warm lamp and a cream ring (litRing: how bright). mine:
  // your pick, lit yellow from behind. four and crowd: what the four tapped, as teal rings with
  // one small card a person; the crowd's answer is the bright ring. truth: the twin's white ring.
  // said: your first tap, a dashed ghost, when you switched away from it.
  import Card from '../stage/Card.svelte';
  import Cutout from './Cutout.svelte';
  import { lookKey, lookName, type PairLook } from '../../lib/rules/for-pair';
  import { seeded } from '../../lib/stage';

  let {
    looks,
    lit,
    gel,
    seed = 191,
    up = true,
    litRing = 1,
    mine = -1,
    four = [],
    crowd = -1,
    truth = -1,
    said = -1,
    ontap = undefined,
  }: {
    looks: PairLook[];
    lit: number;
    gel: string;
    seed?: number;
    up?: boolean;
    litRing?: number;
    mine?: number;
    four?: number[];
    crowd?: number;
    truth?: number;
    said?: number;
    ontap?: (i: number) => void;
  } = $props();

  const x1 = 38;
  const x2 = 352;
  const y1 = 128;
  const y2 = 478;
  // four rows of five (G-23 ruling 238: twenty; G-20 hung four rows of four, sixteen). Rows 0
  // and 1 hang from the top, 2 and 3 stand on the bottom; rows 1 and 3 sit half a place over, so
  // every rod runs between the shapes of the row it passes, and a rod's three beads end inside
  // the screen. Five across is a closer pitch, so the cut-outs and every ring round them are k of
  // their sixteen-board size.
  const across = 5;
  const pitch = 56;
  const k = 21 / 23;
  const sz = 23 * k;
  const R = (r: number) => r * k;
  const row = (i: number) => Math.floor(i / across);
  const pos = (i: number): [number, number] => [69 + (i % across) * pitch + (row(i) % 2 === 1 ? pitch / 2 : 0), 190 + row(i) * 74];

  // the cloth's folds are the same every day; how each cut-out hangs is the day's own
  const folds = (() => {
    const rng = seeded(191);
    const out: { x: number; w: number }[] = [];
    for (let x = x1 + 18; x < x2; x += 20 + rng() * 16) out.push({ x, w: 1 + rng() * 2 });
    return out;
  })();
  // each cut-out hangs a little askew; two that are the same hang the same, so the twin differs
  // from the lit shape in nothing but where it is
  const tilts = $derived.by(() => {
    const rng = seeded(seed);
    const by = new Map<string, number>();
    return looks.map((l) => {
      const k = lookKey(l);
      if (!by.has(k)) by.set(k, (rng() - 0.5) * 10);
      return by.get(k)!;
    });
  });
  // the four's picks, each shape once, with how many of them tapped it
  const rings = $derived([...new Set(four)].map((i) => ({ i, k: four.filter((p) => p === i).length })));

  // a tap is taken as the finger lands (the clock is running), with the main button only
  function down(i: number) {
    return (e: PointerEvent) => {
      if (e.button === 0) ontap?.(i);
    };
  }
  function key(i: number) {
    return (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        ontap?.(i);
      }
    };
  }
</script>

<rect width="390" height="720" style="fill:var(--stage-dark)" />
<rect x={x1} y={y1} width={x2 - x1} height={y2 - y1} fill="url(#fc-scrim)" />
<rect x={x1} y={y1} width={x2 - x1} height={y2 - y1} opacity=".18" style:fill={gel} />
{#each folds as f (f.x)}
  <path d="M{f.x} {y1} Q{f.x + 3} {(y1 + y2) / 2} {f.x - 2} {y2}" fill="none" stroke-width={f.w} opacity=".1" style="stroke:var(--scrim-fold)" />
{/each}

{#if up}
  <!-- the lamps behind the cloth: the game's on the lit shape, yours on your pick -->
  <g class="lamp-on">
    <circle cx={pos(lit)[0]} cy={pos(lit)[1]} r={R(42)} opacity=".9" filter="url(#fc-blur14)" style="fill:var(--bulb)" />
    <circle cx={pos(lit)[0]} cy={pos(lit)[1]} r={R(26)} opacity=".7" filter="url(#fc-blur6)" style="fill:var(--cream)" />
  </g>
  {#if mine >= 0}
    {#key mine}
      <g class="lamp-on" data-mine={mine}>
        <circle cx={pos(mine)[0]} cy={pos(mine)[1]} r={R(42)} opacity=".95" filter="url(#fc-blur14)" style="fill:var(--you)" />
        <circle cx={pos(mine)[0]} cy={pos(mine)[1]} r={R(26)} opacity=".7" filter="url(#fc-blur6)" style="fill:var(--you-beam)" />
      </g>
    {/key}
  {/if}

  <!-- every mark is light behind the cloth, so it is drawn under the cut-outs: a ring or a card
       never hides a bead, and what a shape is stays readable whatever is marked on it -->
  <circle cx={pos(lit)[0]} cy={pos(lit)[1]} r={R(33)} fill="none" opacity={litRing} class="ring-cream" />
  {#each rings as ring (ring.i)}
    {@const [x, y] = pos(ring.i)}
    <g opacity={ring.i === crowd ? 1 : 0.6} data-ring={ring.i} data-cards={ring.k}>
      {#each Array.from({ length: ring.k }, (_, j) => j) as j (j)}
        <Card x={x + R(26) - j * R(13)} y={y - R(32.5)} w={R(12)} h={R(14.5)} />
      {/each}
      <circle cx={x} cy={y} r={R(36)} fill="none" class="ring-crowd" />
      {#if ring.i === crowd}<circle cx={x} cy={y} r={R(36)} fill="none" stroke-width="6" opacity=".45" filter="url(#fc-blur3)" style="stroke:var(--crowd)" />{/if}
    </g>
  {/each}
  {#if said >= 0}
    <circle cx={pos(said)[0]} cy={pos(said)[1]} r={R(30)} fill="none" stroke-width="2.5" stroke-dasharray="5 5" style="stroke:var(--you-dim)" />
    <text x={pos(said)[0]} y={pos(said)[1] + (row(said) < 2 ? R(44) : -R(36))} class="t-dots dots-xs cap mid" style="fill:var(--you-dim)">SAID</text>
  {/if}
  {#if truth >= 0}
    <circle cx={pos(truth)[0]} cy={pos(truth)[1]} r={R(38)} fill="none" stroke-width="8" opacity=".6" filter="url(#fc-blur6)" style="stroke:var(--truth)" />
    <circle cx={pos(truth)[0]} cy={pos(truth)[1]} r={R(38)} fill="none" class="ring-truth" data-truth={truth} />
  {/if}

  {#each looks as look, i (i)}
    <Cutout {look} x={pos(i)[0]} y={pos(i)[1]} to={row(i) < 2 ? y1 : y2} rot={tilts[i]} {sz} />
  {/each}
{/if}

<rect x={x1} y={y1} width={x2 - x1} height="70" fill="url(#fc-top)" opacity=".5" />
<rect x={x1} y={y2 - 8} width={x2 - x1} height="8" style="fill:var(--shadow-ink)" />
<rect x={x1} y={y1} width={x2 - x1} height={y2 - y1} fill="none" stroke-width="5" style="stroke:var(--hard)" />

{#if up}
  <!-- a finger's reach round each cut-out; the lit one is the question, not an answer -->
  {#each looks as look, i (i)}
    {#if ontap && i !== lit}
      <g class="hit" role="button" tabindex="0" aria-label={lookName(look)} aria-pressed={mine === i} data-btn="shape-{i}" onpointerdown={down(i)} onkeydown={key(i)}>
        <circle cx={pos(i)[0]} cy={pos(i)[1]} r={R(33)} fill="transparent" class="reach" />
      </g>
    {:else}
      <g role="img" aria-label={(i === lit ? 'Lit: ' : '') + lookName(look)} data-btn="shape-{i}" data-lit={i === lit ? '' : undefined}>
        <circle cx={pos(i)[0]} cy={pos(i)[1]} r={R(33)} fill="transparent" />
      </g>
    {/if}
  {/each}
{/if}

<style>
  .hit:focus-visible .reach {
    stroke: var(--white);
    stroke-width: var(--line-truth);
    stroke-dasharray: var(--space-1) var(--space-1);
  }
</style>
