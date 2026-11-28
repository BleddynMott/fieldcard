<script lang="ts">
  // The graph read, Draw (picked screens 16a and 16b, the page's draw10). The seats are dark and
  // you draw where the cards will be: the further down the house your line runs, the more people
  // there. On the reveal the cards go up (the truth), everyone's average drawing is the faint
  // teal line, and yours is dashed. The score is the signed drawResult (lib/rules/for-read.ts).
  // While you draw, faint cards rise in the seats your line covers (G-18 D2): deeper, more people.
  // G-20 F: INK's G2 draws on this too. Its words, axis, light, scorer and the reveal's result are
  // props; left out, they are the graph read's own (so the read is unchanged). you: the column of
  // your own number, marked YOU under the axis on the reveal. result: what stands in the reveal's
  // place for the score and Next.
  import { click } from '../../lib/click';
  import BulbBar from '../stage/BulbBar.svelte';
  import Button from '../stage/Button.svelte';
  import Card from '../stage/Card.svelte';
  import House from '../stage/House.svelte';
  import NextButton from '../stage/NextButton.svelte';
  import Score from '../stage/Score.svelte';
  import Shade from '../stage/Shade.svelte';
  import Stage from '../stage/Stage.svelte';
  import Tag from '../stage/Tag.svelte';
  import Title from '../stage/Title.svelte';
  import TopStage from '../stage/TopStage.svelte';
  import Mark from './Mark.svelte';
  import { areaPath, binXs, frameOf, heightY, linePath, toRule } from './geometry';
  import { factLines } from './words';
  import { drawnCards, drawnHeights, emptyLine, binOf, paintLine, pileCards, pileHeights, scoreDraw, strokeOf, type DrawScore, type Line, type ReadSetup } from '../../lib/rules/for-read';
  import { readAxis } from '../../lib/rules/for-day';
  import type { StrokePoint } from '../../lib/rules/read';
  import type { Snippet } from 'svelte';

  let {
    card,
    setup,
    onstart,
    onfinish,
    onnext,
    tag = 'GRAPH',
    gel = 'var(--repeat)',
    axis = readAxis(),
    axisLabel = 'LONGEST ROUND CLEARED IN REPEAT',
    ask = ['Draw the crowd.'],
    askSub = 'A deeper line means more people.',
    fact = null,
    factSub = null,
    aria = 'The seats: drag across them to draw the longest round everyone cleared in Repeat',
    name = 'The graph read',
    sim = false,
    you = null,
    scorer = null,
    result = undefined,
  }: {
    card: number;
    setup: ReadSetup;
    onstart: () => void;
    onfinish: (points: number, play: { form: 'draw'; stroke: StrokePoint[] }) => number | null;
    onnext: () => void;
    tag?: string;
    gel?: string;
    axis?: string[];
    axisLabel?: string;
    ask?: string[];
    askSub?: string;
    fact?: string[] | null;
    factSub?: string | null;
    aria?: string;
    name?: string;
    sim?: boolean;
    you?: number | null;
    scorer?: ((stroke: StrokePoint[]) => DrawScore | null) | null;
    result?: Snippet;
  } = $props();

  const rows = 9;
  const y0 = 300;
  const dy = 37;
  const bins = $derived(setup.pile.length);
  const xs = $derived(binXs(bins));
  const frame = $derived(frameOf(xs, y0, dy, rows));
  const top = $derived(Math.max(...setup.pile));

  let line: Line = $state([]);
  let tip = $state<number | null>(null);
  let dragging = $state(false);
  let res = $state<DrawScore | null>(null);
  let points = $state(0);
  let prev: StrokePoint | null = null;
  let finger: number | null = null; // the one pointer that is drawing

  const stroke = $derived(strokeOf(line));
  const drawn = $derived(drawnHeights(stroke, bins));
  const faint = $derived(drawnCards(drawn, rows));
  const cards = $derived(res ? pileCards(setup.pile, rows) : setup.pile.map(() => 0));
  // on the reveal every line is on the cards' own scale: a share as rows (ruling 95)
  const scaled = (shares: number[]) => pileHeights(shares, rows, top).map((h) => heightY(frame, h / rows));
  const mineYs = $derived(res ? scaled(res.mine) : drawn ? drawn.map((h) => heightY(frame, h)) : null);
  const allYs = $derived(res?.average ? scaled(res.average) : null);
  const tipY = $derived(tip === null ? 0 : mineYs ? mineYs[tip] : heightY(frame, line[tip] ?? 0));

  function at(e: PointerEvent): StrokePoint {
    const svg = (e.currentTarget as SVGGraphicsElement).ownerSVGElement!;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM()!.inverse());
    return toRule(frame, p.x, p.y);
  }
  function paint(e: PointerEvent) {
    const to = at(e);
    line = paintLine(line, prev, to);
    prev = to;
    const col = binOf(to.x, bins);
    if (col !== tip) click('tick'); // a tick for each column the line reaches (G-19 part D)
    tip = col;
  }
  function down(e: PointerEvent) {
    if (res || finger !== null) return;
    onstart();
    finger = e.pointerId;
    dragging = true;
    prev = null;
    // a new stroke is a new line, so a stray touch is never scored with the last one (ruling 93)
    line = emptyLine(bins);
    tip = null; // so the first column ticks
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    paint(e);
  }
  function move(e: PointerEvent) {
    if (dragging && !res && e.pointerId === finger) paint(e);
  }
  function up(e: PointerEvent) {
    if (e.pointerId !== finger) return;
    finger = null;
    dragging = false;
    prev = null;
  }
  function done() {
    if (res) return;
    const r = scorer ? scorer(stroke) : scoreDraw(card, stroke, setup.pile);
    if (!r) return;
    onstart();
    const p = onfinish(r.score, { form: 'draw', stroke });
    if (p === null) return;
    points = p;
    res = r;
  }
</script>

<Stage label={res ? `${name}: how your drawing matched` : `${name}: draw the crowd`}>
  <Tag label={tag} {gel} />
  {#if res}
    {#if factSub}
      <Title lines={fact ?? factLines(setup.pile)} sub={factSub} subTone="you" />
      {#if sim}<text x="24" y="162" class="t-dots dots-xs cap" style="fill:var(--crowd)" data-sim>SIMULATED CROWD</text>{/if}
    {:else}
      <Title lines={fact ?? factLines(setup.pile)} />
      {#if res.crowdPoints !== null}<text x="24" y="138" class="t-body sub crowd">Everyone’s guess matched {res.crowdPoints}.</text>{/if}
    {/if}
  {:else}
    <Title lines={ask} sub={askSub} />
  {/if}
  <TopStage />
  <BulbBar y={204} states={xs.map(() => 'off')} {xs} />
  <!-- the axis: the read's, the longest round everyone cleared in Repeat, NONE to 10 (G-19
       ruling 173); INK's, a clashing word's time, quick to slow -->
  {#each xs as x, k (k)}<text {x} y={234} class="t-dots dots-s mid" style:fill={res && you === k ? 'var(--you)' : 'var(--num-dim)'} data-axis={axis[k]}>{axis[k]}</text>{/each}
  <text x="195" y="176" class="t-dots dots-xs cap mid" style="fill:var(--mute)">{axisLabel}</text>
  {#if res && you !== null}
    <g class="lamp-on" data-you-column={you}><text x={xs[you]} y={250} class="t-dots dots-xs mid" style="fill:var(--you)">YOU</text></g>
  {/if}
  <House counts={cards} {rows} {y0} {dy} {xs} seed={211} rise={!!res} />

  {#if res}
    {#if allYs}
      <Mark n={1}><path d={linePath(xs, allYs)} fill="none" opacity=".55" class="all" data-line="everyone" /></Mark>
    {/if}
    {#if mineYs}
      <Mark n={2}>
        <path d={linePath(xs, mineYs)} fill="none" stroke-width="10" opacity=".5" filter="url(#fc-blur6)" style="stroke:var(--you)" />
        <path d={linePath(xs, mineYs)} fill="none" stroke-linecap="round" stroke-dasharray="9 7" class="mine said" data-line="you" />
      </Mark>
    {/if}
    <Shade y={560} />
    {#if result}
      <Mark n={3}>{@render result()}</Mark>
    {:else}
      <Mark n={3}>
        <Score value={points} caption="IN 100 MATCHED" />
      </Mark>
      <NextButton onclick={onnext} />
    {/if}
  {:else}
    {#if faint}
      <!-- D2: a faint card in each seat the line covers, as House stands its cards -->
      <g opacity=".5" data-faint={faint.join(' ')}>
        {#each faint as n, c (c)}
          {#each Array.from({ length: n }, (_, i) => i) as i (i)}
            <Card x={xs[c] + 0.3} y={y0 + i * dy - 29.1} w={11.4} h={13.5} />
          {/each}
        {/each}
      </g>
    {/if}
    {#if mineYs}
      <path d={areaPath(xs, mineYs, frame.top)} opacity=".13" filter="url(#fc-blur3)" style="fill:var(--you)" />
      <path d={linePath(xs, mineYs)} fill="none" stroke-width="10" opacity=".5" filter="url(#fc-blur6)" style="stroke:var(--you)" />
      <path d={linePath(xs, mineYs)} fill="none" stroke-linecap="round" class="mine" data-line="you" />
    {/if}
    {#if tip !== null}
      <circle cx={xs[tip]} cy={tipY} r="16" opacity=".6" filter="url(#fc-blur6)" style="fill:var(--you)" />
      <circle cx={xs[tip]} cy={tipY} r="7" style="fill:var(--you-beam)" />
    {/if}
    <Shade y={560} />
    <rect
      x="0"
      y="236"
      width="390"
      height="372"
      fill="transparent"
      class="hit pad"
      role="application"
      aria-label={aria}
      data-pad="draw"
      onpointerdown={down}
      onpointermove={move}
      onpointerup={up}
      onpointercancel={up}
    />
    <Button y={620} label="Done" onclick={done} disabled={!drawn} id="done" />
  {/if}
</Stage>

<style>
  .mine {
    stroke: var(--you);
    stroke-width: var(--line-draw);
  }
  .mine.said {
    stroke-width: var(--line-mark);
  }
  .all {
    stroke: var(--crowd);
    stroke-width: var(--line-ring);
  }
  .pad {
    cursor: crosshair;
  }
</style>
