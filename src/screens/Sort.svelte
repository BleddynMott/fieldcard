<script lang="ts">
  // Sort (picked screen 12): five pools of light on a closed grey curtain. Drag them into order,
  // smallest to largest, and press Done; then double or bank on the shared lever (picked screen
  // 6); then the reveal on the same curtain. Every number comes from src/lib/rules/ (G-13).
  import { onMount } from 'svelte';
  import Cards from '../components/sort/Cards.svelte';
  import Drape from '../components/sort/Drape.svelte';
  import Front from '../components/sort/Front.svelte';
  import Pool from '../components/sort/Pool.svelte';
  import Button from '../components/stage/Button.svelte';
  import Dots from '../components/stage/Dots.svelte';
  import Heads from '../components/stage/Heads.svelte';
  import Lever from '../components/stage/Lever.svelte';
  import NextButton from '../components/stage/NextButton.svelte';
  import Score from '../components/stage/Score.svelte';
  import Shade from '../components/stage/Shade.svelte';
  import Stage from '../components/stage/Stage.svelte';
  import Tag from '../components/stage/Tag.svelte';
  import Title from '../components/stage/Title.svelte';
  import { blobPath, blobRadius, generateSort, sortResult, type SortResult } from '../lib/events/sort';
  import type { DareChoice } from '../lib/rules/dare';
  import { dared, rightFor, stepResult, type StepId, type StepResult } from '../lib/rules/for-day';
  import { sortScore } from '../lib/rules/for-events';
  import { cardsUp, outOfPlace, perfectShare, sortDares, sortField, truePlaces } from '../lib/rules/for-sort';
  import { tokenMs } from '../lib/tokens';

  let { card, onstart, onresult, onnext }: { card: number; results: Partial<Record<StepId, StepResult>>; onstart: () => void; onresult: (r: StepResult) => void; onnext: () => void } = $props();

  // the drawing's geometry, from the picked screen
  const GEL = 'var(--sort)';
  const HEM = 470; // where the curtain meets the stage front
  const Y0 = 318; // the line the pools stand on
  const LIFT = 78; // how far the one you hold rises
  const XS = [52, 123, 195, 267, 338]; // the five places, small to large
  const ROWS: [number, number, number][] = [[560, 1.7, 13], [610, 2.2, 10], [676, 2.8, 8]];
  const SEED = 201;
  // one scale for every pool: a blob's 100-unit square is drawn 74 wide, so areas on screen keep
  // the blobs' ratios and the largest, wobbliest pool still fits its place (ruling 82)
  const K = 0.74;

  const c = $derived(generateSort(card));
  const shapes = $derived(c.blobs.map((b) => ({ d: blobPath(b), r: blobRadius(b) * 50 * K })));

  type Phase = 'play' | 'dare' | 'reveal';
  let phase = $state('play' as Phase);
  let order: number[] = $state([]); // your order, smallest first, as indexes into the blobs
  let drag = $state(null as { id: number; pointer: number; off: number; x: number } | null);
  let focused = $state(null as number | null);
  let root: SVGGElement | undefined = $state();
  let started = 0;
  let mine = $state(null as SortResult | null);
  let base = $state(0);
  let stored = $state(null as StepResult | null);
  let choice = $state(null as DareChoice | null);
  let right = $state(false); // what the rules said: did you beat half the crowd?
  let timer: ReturnType<typeof setTimeout> | undefined;

  onMount(() => {
    onstart(); // the step counts as started before a pool is shown, so a reload buys no second look
    order = c.start.slice();
    started = performance.now();
    return () => clearTimeout(timer);
  });

  const stageX = (e: PointerEvent) => new DOMPoint(e.clientX, e.clientY).matrixTransform(root!.ownerSVGElement!.getScreenCTM()!.inverse()).x;

  function place(id: number, to: number) {
    if (order.indexOf(id) === to) return;
    const next = order.filter((x) => x !== id);
    next.splice(to, 0, id);
    order = next;
  }

  function down(id: number, e: PointerEvent) {
    if (phase !== 'play' || drag || !e.isPrimary || e.button > 0) return; // one finger at a time, and not a right click
    e.preventDefault();
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    const x = XS[order.indexOf(id)];
    focused = null;
    drag = { id, pointer: e.pointerId, off: stageX(e) - x, x };
  }
  function move(e: PointerEvent) {
    if (!drag || e.pointerId !== drag.pointer) return;
    const x = Math.max(XS[0] - 12, Math.min(XS[XS.length - 1] + 12, stageX(e) - drag.off));
    drag.x = x;
    let to = 0;
    XS.forEach((sx, i) => {
      if (Math.abs(sx - x) < Math.abs(XS[to] - x)) to = i;
    });
    place(drag.id, to);
  }
  function up(e: PointerEvent) {
    if (drag && e.pointerId === drag.pointer) drag = null;
  }
  /** Keyboard: the arrow keys move the focused pool one place. */
  function key(id: number, e: KeyboardEvent) {
    if (phase !== 'play') return;
    const at = order.indexOf(id);
    const to = e.key === 'ArrowLeft' ? at - 1 : e.key === 'ArrowRight' ? at + 1 : at;
    if (to === at || to < 0 || to >= order.length) return;
    e.preventDefault();
    place(id, to);
  }

  function done() {
    if (phase !== 'play') return;
    drag = null;
    focused = null;
    mine = sortResult(order.slice(), performance.now() - started);
    base = sortScore(mine, sortField(card));
    phase = 'dare';
  }

  function choose(ch: DareChoice) {
    if (!mine || stored) return;
    right = rightFor('sort', { perfect: mine.pairsOut === 0, base });
    const paid = dared(base, right, ch);
    choice = ch;
    stored = stepResult('sort', paid, {
      dares: sortDares(ch, right),
      play: { order: mine.order, timeMs: mine.timeMs, pairsOut: mine.pairsOut, choice: ch },
    });
    onresult(stored);
    // the lever is seen to land before the curtain comes back
    timer = setTimeout(() => (phase = 'reveal'), tokenMs('--dur-step'));
  }

  const held = $derived(drag?.id ?? focused);
  const xOf = (id: number) => (drag?.id === id ? drag.x : XS[order.indexOf(id)]);
  const yOf = (id: number) => (drag?.id === id ? Y0 - LIFT : Y0);

  // the reveal's numbers, all from the rules
  const field = $derived(phase === 'reveal' ? sortField(card) : []);
  const perfect = $derived(perfectShare(field));
  const wrong = $derived(mine ? outOfPlace(mine.order) : []);
  const places = $derived(mine ? truePlaces(mine.order) : []);
  const points = $derived(stored ? stored.hands : 0);
  // a double that was wrong is a loss, drawn with its number; a bank that was wrong pays nothing
  const lost = $derived(choice === 'double' && !right);
  const caption = $derived(lost ? 'POINTS · DOUBLE LOST' : !right ? 'POINTS · UNDER HALF' : choice === 'bank' ? 'POINTS · BANKED' : 'POINTS · DOUBLED');
  const said = $derived(mine ? `${mine.pairsOut === 0 ? 'All in order.' : `${mine.pairsOut} ${mine.pairsOut === 1 ? 'pair' : 'pairs'} out.`} You beat ${base} in 100.` : '');
</script>

{#if phase === 'dare'}
  <Stage label="Sort: double or bank">
    <g data-sort="dare">
      <Lever gel={GEL} onchoose={choose} seed={SEED} />
      <Tag label="SORT" gel={GEL} />
      <Title lines={['Beat half the crowd?']} size="s" />
    </g>
  </Stage>
{:else if phase === 'reveal' && mine && stored}
  <Stage label="Sort: how it came out">
    <g data-sort="reveal" data-result={JSON.stringify(stored)} data-perfect={perfect}>
      <Drape gel={GEL} hem={HEM} />
      {#each mine.order as id, at (id)}
        <g transform="translate({XS[at]} {Y0})" class="screen lamp-on">
          <Pool d={shapes[id].d} k={K} r={shapes[id].r} y={Y0} gel={GEL} />
        </g>
        <ellipse cx={XS[at]} cy={HEM + 12} rx={shapes[id].r * 1.1} ry="6" opacity=".5" filter="url(#fc-blur6)" class="screen" style:fill={GEL} />
      {/each}
      <!-- the truth is white: each pool's true place, and a ring on each that is out of it -->
      {#each mine.order as id, at (id)}
        {#if wrong[at]}
          <circle cx={XS[at]} cy={Y0} r="34" fill="none" stroke-width="8" opacity=".6" filter="url(#fc-blur6)" style="stroke:var(--truth)" />
          <circle cx={XS[at]} cy={Y0} r="34" fill="none" class="ring-truth" data-out={at} />
        {/if}
        <text x={XS[at]} y={Y0 + 62} class="t-dots dots-l mid" style="fill:var(--truth)" data-true={places[at]}>{places[at]}</text>
      {/each}
      <Dots x={XS[0]} y={Y0 + 86} text="SMALL" size="s" paint="var(--pool-label)" />
      <Dots x={XS[4]} y={Y0 + 86} text="LARGE" size="s" paint="var(--pool-label)" />
      <Front hem={HEM} />
      <Tag label="SORT" gel={GEL} />
      <Title lines={perfect === 0 ? ['Nobody got', 'it perfect.'] : [`${perfect} in 100`, 'got it perfect.']} sub={said} subTone="you" size="s" />
      <Heads rows={ROWS} rim="var(--pool-label)" seed={SEED} />
      <Cards row={ROWS[0]} up={cardsUp(perfect, ROWS[0][2])} seed={SEED} />
      <Shade y={590} />
      {#if lost}
        <!-- a loss is never yellow: the shared Score piece is, so this one is drawn here -->
        <text x="28" y="652" class="t-dots dots-score" filter="url(#fc-blur6)" opacity=".8" style="fill:var(--lose)" data-score={points}>{points < 0 ? `−${-points}` : points}</text>
        <text x="28" y="652" class="t-dots dots-score" style="fill:var(--lose)">{points < 0 ? `−${-points}` : points}</text>
        <text x="30" y="682" class="t-dots dots-xs cap" style="fill:var(--amber)">{caption} · SIMULATED CROWD</text>
      {:else}
        <Score value={points} {caption} />
      {/if}
      <NextButton onclick={onnext} />
    </g>
  </Stage>
{:else}
  <Stage label="Sort: drag the pools into order, smallest to largest">
    <g bind:this={root} data-sort="play">
      <Drape gel={GEL} hem={HEM} />
      {#each c.start as id, k (id)}
        {@const at = order.indexOf(id)}
        {#if at >= 0}
          {#if drag?.id !== id}<ellipse cx={XS[at]} cy={HEM + 12} rx={shapes[id].r * 1.1} ry="6" opacity=".5" filter="url(#fc-blur6)" class="screen" style:fill={GEL} />{/if}
          <g
            class="hit grab screen"
            class:slide={drag?.id !== id}
            style:transform="translate({xOf(id)}px, {yOf(id)}px)"
            role="button"
            tabindex="0"
            aria-label="Pool {k + 1}, in place {at + 1} of {order.length}. Arrow keys move it."
            data-pool={k}
            data-at={at}
            onpointerdown={(e) => down(id, e)}
            onpointermove={move}
            onpointerup={up}
            onpointercancel={up}
            onlostpointercapture={up}
            onkeydown={(e) => key(id, e)}
            onfocus={(e) => (focused = !drag && e.currentTarget.matches(':focus-visible') ? id : null)}
            onblur={() => focused === id && (focused = null)}
          >
            <Pool d={shapes[id].d} k={K} r={shapes[id].r} y={yOf(id)} gel={GEL} />
            <circle r="35" fill="transparent" />
          </g>
        {/if}
      {/each}
      <!-- the one you hold has a yellow edge -->
      {#if held !== null && order.includes(held)}
        <g style:transform="translate({xOf(held)}px, {yOf(held)}px)" class:slide={drag?.id !== held} pointer-events="none" data-held>
          <path d={shapes[held].d} transform="scale({K * 1.1}) translate(-50 -50)" fill="none" opacity=".5" filter="url(#fc-blur6)" class="edge glow" />
          <path d={shapes[held].d} transform="scale({K * 1.1}) translate(-50 -50)" fill="none" class="edge" />
        </g>
      {/if}
      <Dots x={XS[0]} y={Y0 + 86} text="SMALL" size="s" paint="var(--pool-label)" />
      <Dots x={XS[4]} y={Y0 + 86} text="LARGE" size="s" paint="var(--pool-label)" />
      <Front hem={HEM} />
      <Tag label="SORT" gel={GEL} />
      <Title lines={['Smallest to largest.']} size="s" />
      <Heads rows={ROWS} rim="var(--pool-label)" seed={SEED} />
      <Shade y={590} />
      <Button y={630} label="Done" onclick={done} id="done" />
    </g>
  </Stage>
{/if}

<style>
  /* your edge on the pool you hold; the outline is drawn at the pool's scale, so its width is
     divided back by that scale (0.74 times 1.1) to come out as the token */
  .edge {
    stroke: var(--you);
    stroke-width: calc(var(--line-mark) / 0.814);
  }
  .edge.glow {
    stroke-width: calc(var(--line-mark) * 3.2);
  }
</style>
