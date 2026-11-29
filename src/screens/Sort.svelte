<script lang="ts">
  // Sort (picked screen 12): five pools of light on a closed grey curtain. Ready brings the pools
  // up and starts the clock (G-17 ruling 122). Drag them into order,
  // smallest to largest, and press Done; then, on a day Sort offers it (the one lever since G-18
  // ruling 163), double or bank on the shared lever (picked screen 6); then the reveal on the
  // same curtain. Every number comes from src/lib/rules/ (G-13).
  import { click } from '../lib/click';
  import { tick } from 'svelte';
  import Ask from '../components/lever/Ask.svelte';
  import Paid from '../components/lever/Paid.svelte';
  import Cards from '../components/sort/Cards.svelte';
  import Footlights from '../components/understood/Footlights.svelte';
  import Opening from '../components/understood/Opening.svelte';
  import Drape from '../components/sort/Drape.svelte';
  import Front from '../components/sort/Front.svelte';
  import Pool from '../components/sort/Pool.svelte';
  import Button from '../components/stage/Button.svelte';
  import Dots from '../components/stage/Dots.svelte';
  import Heads from '../components/stage/Heads.svelte';
  import NextButton from '../components/stage/NextButton.svelte';
  import Shade from '../components/stage/Shade.svelte';
  import Stage from '../components/stage/Stage.svelte';
  import Tag from '../components/stage/Tag.svelte';
  import Title from '../components/stage/Title.svelte';
  import { blobPath, blobRadius, generateSort, sortResult, type SortResult } from '../lib/events/sort';
  import type { DareChoice } from '../lib/rules/dare';
  import { doubles, type StepId, type StepResult } from '../lib/rules/for-day';
  import { cardsUp, outOfPlace, perfectShare, sortField, sortOutcome, truePlaces } from '../lib/rules/for-sort';
  import { tokenMs } from '../lib/tokens';

  let { card, results, onstart, onresult, onnext }: { card: number; results: Partial<Record<StepId, StepResult>>; onstart: () => void; onresult: (r: StepResult) => void; onnext: () => void } = $props();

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

  type Phase = 'ready' | 'play' | 'dare' | 'reveal';
  let phase = $state('ready' as Phase);
  let order: number[] = $state([]); // your order, smallest first, as indexes into the blobs
  let drag = $state(null as { id: number; pointer: number; off: number; x: number } | null);
  let focused = $state(null as number | null);
  let root: SVGGElement | undefined = $state();
  let started = 0;
  let mine = $state(null as SortResult | null);
  let base = $state(0);
  let stake = $state(0); // what the lever stakes: what all in order pays at your time (G-19 ruling 171)
  let stored = $state(null as StepResult | null);
  let choice = $state(null as DareChoice | null);
  let right = $state(false); // what the rules said: were all five in order? (ruling 164)
  let timer: ReturnType<typeof setTimeout> | undefined;

  function ready() {
    if (phase !== 'ready') return;
    onstart(); // the step counts as started before a pool is shown, so a reload buys no second look
    order = c.start.slice();
    started = performance.now();
    phase = 'play';
    // Ready is gone once pressed: hand the keyboard to the first pool, as Stop hands it to its tap
    void tick().then(() => root?.querySelector<SVGGElement>('[data-pool]')?.focus({ preventScroll: true }));
  }
  $effect(() => () => clearTimeout(timer));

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
    click('tick'); // a pool picked up (G-19 part D)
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
    if (drag && e.pointerId === drag.pointer) {
      if (e.type === 'pointerup') click('lamp'); // put down as the finger lifts; a drag the system took back is silent
      drag = null;
    }
  }
  /** Keyboard: the arrow keys move the focused pool one place. */
  function key(id: number, e: KeyboardEvent) {
    if (phase !== 'play') return;
    const at = order.indexOf(id);
    const to = e.key === 'ArrowLeft' ? at - 1 : e.key === 'ArrowRight' ? at + 1 : at;
    if (to === at || to < 0 || to >= order.length) return;
    e.preventDefault();
    click('tick');
    place(id, to);
  }

  function done() {
    if (phase !== 'play') return;
    drag = null;
    focused = null;
    mine = sortResult(order.slice(), performance.now() - started);
    ({ base, stake } = sortOutcome(card, mine, null));
    // one lever a day (G-18): where Sort does not offer it, Done goes straight to the reveal
    if (doubles('sort')) phase = 'dare';
    else choose(null);
  }

  /** ch null: no lever was offered, and Sort pays its score as it is. */
  function choose(ch: DareChoice | null) {
    if (!mine || stored) return;
    const o = sortOutcome(card, mine, ch);
    right = o.right;
    choice = ch;
    stored = o.result;
    onresult(stored);
    if (!ch) return void (phase = 'reveal');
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
  const said = $derived(mine ? `${mine.pairsOut === 0 ? 'All in order.' : `${mine.pairsOut} ${mine.pairsOut === 1 ? 'pair' : 'pairs'} out.`} You beat ${base} in 100.` : '');
</script>

{#if phase === 'dare'}
  <Stage label="Sort: double or bank">
    <g data-sort="dare" data-stake={stake}>
      <Ask step="sort" tag="SORT" gel={GEL} onchoose={choose} {stake} />
      <Footlights y={414} {results} at="sort" />
    </g>
  </Stage>
{:else if phase === 'reveal' && mine && stored}
  <Stage label="Sort: how it came out">
    <g data-sort="reveal" data-result={JSON.stringify(stored)} data-perfect={perfect} data-base={base} data-right={right} data-stake={stake}>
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
      <Footlights y={HEM} {results} at="sort" />
      <Tag label="SORT" gel={GEL} />
      <Title lines={perfect === 0 ? ['Nobody got', 'it perfect.'] : [`${perfect} in 100`, 'got it perfect.']} sub={said} subTone="you" />
      <Heads rows={ROWS} rim="var(--pool-label)" seed={SEED} />
      <Cards row={ROWS[0]} up={cardsUp(perfect, ROWS[0][2])} seed={SEED} />
      <Shade y={590} />
      <Paid step="sort" paid={stored.hands} {base} {right} {choice} />
      <NextButton onclick={onnext} />
    </g>
  </Stage>
{:else}
  <Stage label="Sort: drag the pools into order, smallest to largest">
    <g bind:this={root} data-sort={phase}>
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
      <!-- the one you hold has a yellow edge; a keyboard's place is a white one (ruling 127) -->
      {#if held !== null && order.includes(held)}
        <g style:transform="translate({xOf(held)}px, {yOf(held)}px)" class:slide={drag?.id !== held} class:focus={drag?.id !== held} pointer-events="none" data-held={drag?.id === held ? 'hand' : 'focus'}>
          <path d={shapes[held].d} transform="scale({K * 1.1}) translate(-50 -50)" fill="none" opacity=".5" filter="url(#fc-blur6)" class="edge glow" />
          <path d={shapes[held].d} transform="scale({K * 1.1}) translate(-50 -50)" fill="none" class="edge" data-edge />
        </g>
      {/if}
      <Dots x={XS[0]} y={Y0 + 86} text="SMALL" size="s" paint="var(--pool-label)" />
      <Dots x={XS[4]} y={Y0 + 86} text="LARGE" size="s" paint="var(--pool-label)" />
      <Front hem={HEM} />
      <Footlights y={HEM} {results} at="sort" />
      <Heads rows={ROWS} rim="var(--pool-label)" seed={SEED} />
      <Shade y={590} />
      <!-- G-18 FL1: it opens on its sign with its rule by the thumb; after that, the tag -->
      {#if phase === 'ready'}
        <Opening step="sort" line="Drag the pools into order, smallest to largest." y={614} />
      {:else}
        <Tag label="SORT" gel={GEL} />
        <text x="195" y="614" class="t-body line cream mid" data-line>Smallest to largest.</text>
      {/if}
      {#if phase === 'ready'}
        <Button y={630} label="Ready" onclick={ready} id="ready" />
      {:else}
        <Button y={630} label="Done" onclick={done} id="done" />
      {/if}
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
  .focus .edge {
    stroke: var(--white);
  }
</style>
