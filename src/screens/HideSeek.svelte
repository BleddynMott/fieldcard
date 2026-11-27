<script lang="ts">
  // Hide and Seek (G-11; picked screens 14, 15a, 15b): today's playground as painted scenery on
  // a dark stage. Hide: tap a piece, and your light leaks out from behind it. Seek: drag the
  // follow spot to where you think most people hid. Then double or bank, then the sealed reveal
  // of both: nothing of the crowd is read or drawn before the lever is thrown.
  // Every score comes from src/lib/rules/ (for-hideseek.ts hideSeekOutcome); the screen only
  // says which piece and where the spot was put.
  import Apron from '../components/stage/Apron.svelte';
  import Boards from '../components/stage/Boards.svelte';
  import Bulb from '../components/stage/Bulb.svelte';
  import Button from '../components/stage/Button.svelte';
  import Curtains from '../components/stage/Curtains.svelte';
  import Dots from '../components/stage/Dots.svelte';
  import Heads from '../components/stage/Heads.svelte';
  import Lever from '../components/stage/Lever.svelte';
  import Shade from '../components/stage/Shade.svelte';
  import Stage from '../components/stage/Stage.svelte';
  import Tag from '../components/stage/Tag.svelte';
  import Title from '../components/stage/Title.svelte';
  import Flat from '../components/hideseek/Flat.svelte';
  import FollowSpot from '../components/hideseek/FollowSpot.svelte';
  import { FLATS } from '../components/hideseek/flats';
  import { FRONT, HZ, onPlayground, standing, toFloor } from '../components/hideseek/floor';
  import type { DareChoice } from '../lib/rules/dare';
  import type { StepId, StepResult } from '../lib/rules/for-day';
  import { hideSeekOutcome, hideSeekReveal, type HideSeekOutcome, type HideSeekReveal } from '../lib/rules/for-hideseek';
  import { generatePlayground, spotsFound, type Point } from '../lib/rules/hideseek';
  import { rules } from '../lib/rules/params';
  import { tokenMs } from '../lib/tokens';

  import { onMount } from 'svelte';

  let { card, onstart, onresult, onnext }: { card: number; results: Partial<Record<StepId, StepResult>>; onstart: () => void; onresult: (r: StepResult) => void; onnext: () => void } = $props();

  const gel = 'var(--hide)';
  // the step counts as started the moment the playground can be seen, so a reload cannot buy a
  // second look at it (G-06 review; ruling 64)
  onMount(() => onstart());
  const P = rules().hideSeek;

  type Phase = 'hide' | 'seek' | 'dare' | 'reveal';
  let phase = $state<Phase>('hide');
  let picked = $state<number | null>(null); // the piece your light is behind, until you lock it
  let hidden = $state<number | null>(null); // locked
  let seek = $state<Point>({ x: 0.5, y: 0.5 });
  let moved = $state(false);
  let dragging = $state(false);
  let outcome = $state<HideSeekOutcome | null>(null);
  let reveal = $state<HideSeekReveal | null>(null);
  let scene: SVGGElement | undefined = $state();

  // today's pieces where they stand on the stage, back to front
  const playground = $derived(generatePlayground(card));
  const pieces = $derived(
    playground
      .map((sp) => {
        const kind = P.kinds[sp.kind];
        const at = standing(sp, FLATS[kind].h);
        return { id: sp.id, kind, x: at.x, y: at.foot, s: at.s, far: 1 - sp.y, midY: at.y };
      })
      .sort((a, b) => a.y - b.y),
  );
  const spotOn = $derived(phase === 'seek' || phase === 'reveal');
  // the rule's own answer to "what does the spot find": those pieces show their paint
  const found = $derived(spotOn ? spotsFound(seek, playground) : []);
  const mineId = $derived(phase === 'hide' ? picked : hidden);
  const source = $derived(phase === 'hide' && picked !== null ? pieces.find((p) => p.id === picked) : undefined);

  /** Your light, on the edge of a neighbour that faces it. */
  function spill(p: { id: number; x: number; midY: number }) {
    if (!source || p.id === source.id) return null;
    const dx = source.x - p.x;
    const dy = source.midY - p.midY;
    const d = Math.hypot(dx, dy);
    if (d > 120 || d === 0) return null;
    return { dx: (dx / d) * 1.8, dy: (dy / d) * 1.8, a: 0.75 * (1 - d / 120) };
  }

  function toDrawing(e: { clientX: number; clientY: number }): [number, number] {
    const root = scene!.ownerSVGElement!;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(root.getScreenCTM()!.inverse());
    return [p.x, p.y];
  }

  // Hide: a tap anywhere on the stage picks the piece nearest the finger
  function tapHide(e: MouseEvent) {
    if (phase !== 'hide') return;
    const [x, y] = toDrawing(e);
    let best: number | null = null;
    let bestD = 80;
    for (const p of pieces) {
      const d = Math.hypot(p.x - x, p.midY - y);
      if (d < bestD) {
        bestD = d;
        best = p.id;
      }
    }
    if (best !== null) picked = best;
  }
  function pickKey(id: number) {
    return (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        picked = id;
      }
    };
  }
  function lockHide() {
    if (picked === null || phase !== 'hide') return;
    hidden = picked;
    phase = 'seek';
  }

  // Seek: the spot goes where the finger is, and follows it
  function put(e: PointerEvent) {
    const [x, y] = toDrawing(e);
    seek = onPlayground(toFloor(x, y));
    moved = true;
  }
  function down(e: PointerEvent) {
    if (phase !== 'seek') return;
    dragging = true;
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    put(e);
  }
  function move(e: PointerEvent) {
    if (dragging && phase === 'seek') put(e);
  }
  function up() {
    dragging = false;
  }
  function seekKey(e: KeyboardEvent) {
    const step = e.shiftKey ? 0.1 : 0.02;
    const by: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    const d = by[e.key];
    if (!d || phase !== 'seek') return;
    e.preventDefault();
    seek = onPlayground({ x: seek.x + d[0], y: seek.y + d[1] });
    moved = true;
  }
  function lockSeek() {
    if (!moved || phase !== 'seek') return;
    phase = 'dare';
  }

  function choose(choice: DareChoice) {
    if (outcome || hidden === null) return;
    outcome = hideSeekOutcome(card, hidden, seek, choice);
    reveal = hideSeekReveal(card);
    onresult(outcome.result);
    // let the lever land before the curtain of the reveal
    setTimeout(() => (phase = 'reveal'), tokenMs('--dur-step'));
  }

  const fact = $derived(reveal?.biggest ? [`The ${reveal.biggest.kind} ${reveal.biggest.tied ? 'tied for' : 'drew'}`, 'the biggest crowd.'] : ['Nobody hid today.']);
  const doubled = $derived(outcome?.result.dares?.taken === 1);
  const paid = $derived(outcome ? (outcome.points < 0 ? `−${-outcome.points}` : String(outcome.points)) : '');
  // right: the lamps you played for are lit. Wrong: they stay dark, and the caption says why.
  // The caption or the number always shows the base, so the two halves beside it add up
  const paidCaption = $derived(!outcome ? '' : !outcome.right ? `POINTS · ${outcome.base} IS UNDER 50` : doubled ? `POINTS · ${outcome.base} DOUBLED` : 'POINTS · BANKED');
  const wrong = $derived(!!outcome && !outcome.right);
  const lost = $derived(wrong && doubled);
  const labels: Record<Phase, string> = { hide: 'Hide: tap a piece of scenery to hide behind', seek: 'Seek: drag the follow spot to where most people hid', dare: 'Hide and Seek: double or bank', reveal: 'Hide and Seek: where everyone hid' };
</script>

{#if phase === 'dare'}
  <Stage label={labels.dare}>
    <g data-state="dare" data-hidden={hidden} data-seek-x={seek.x} data-seek-y={seek.y}>
      <Lever {gel} onchoose={choose} />
      <Tag label="HIDE AND SEEK" {gel} />
      <Title lines={['Sure of 50?']} sub="Right: hiding and seeking average 50 or more." />
    </g>
  </Stage>
{:else}
  <Stage label={labels[phase]}>
    <g
      bind:this={scene}
      data-state={phase}
      data-picked={picked}
      data-hidden={hidden}
      data-seek-x={seek.x}
      data-seek-y={seek.y}
      data-found={found.join(' ')}
      data-points={phase === 'reveal' ? outcome?.points : undefined}
      data-result={phase === 'reveal' && outcome ? JSON.stringify(outcome.result) : undefined}
    >
      <Boards {gel} hz={HZ} front={FRONT} />
      <rect width="390" height={FRONT} opacity={phase === 'hide' ? 0.5 : 0.58} style="fill:var(--hide-dark)" />
      <Shade top={150} />

      {#if spotOn}<FollowSpot at={seek} radius={P.seekRadius} part="floor" />{/if}
      {#each pieces as p (p.id)}
        <Flat
          kind={p.kind}
          uid={p.id}
          x={p.x}
          y={p.y}
          s={p.s}
          far={p.far}
          lit={found.includes(p.id)}
          you={phase === 'hide' && picked === p.id}
          mine={phase === 'reveal' && mineId === p.id}
          cards={phase === 'reveal' && reveal ? reveal.cards[p.id] : 0}
          youCard={phase === 'reveal' && mineId === p.id}
          spill={spill(p)}
          rise
        />
      {/each}
      {#if spotOn}<FollowSpot at={seek} radius={P.seekRadius} part="ring" />{/if}

      <!-- the finger: a tap picks the nearest piece; a drag carries the spot -->
      {#if phase === 'hide'}
        <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
        <rect x="0" y="150" width="390" height={FRONT - 150} fill="transparent" class="hit" data-floor onclick={tapHide} />
        {#each pieces as p (p.id)}
          <g class="spot" role="button" tabindex="0" aria-label="Hide behind the {p.kind}" aria-pressed={picked === p.id} data-btn="spot-{p.id}" data-kind={p.kind} pointer-events="none" onclick={() => (picked = p.id)} onkeydown={pickKey(p.id)}>
            <circle cx={p.x} cy={p.midY} r="14" fill="transparent" />
          </g>
        {/each}
      {:else if phase === 'seek'}
        <rect
          x="0"
          y="150"
          width="390"
          height={FRONT - 150}
          fill="transparent"
          class="hit grab spot"
          role="slider"
          tabindex="0"
          aria-label="The follow spot. Drag it, or use the arrow keys."
          aria-valuenow={Math.round(seek.x * 100)}
          aria-valuetext="{Math.round(seek.x * 100)} across, {Math.round(seek.y * 100)} down"
          data-floor
          onpointerdown={down}
          onpointermove={move}
          onpointerup={up}
          onpointercancel={up}
          onlostpointercapture={up}
          onkeydown={seekKey}
        />
      {/if}

      <Curtains w={30} y2={FRONT} />
      <Apron y={FRONT} sill />
      <Heads rows={[[606, 1.7, 13], [650, 2.2, 10], [704, 2.8, 8]]} rim="var(--flat-line)" seed={161} />

      {#if phase === 'hide'}
        <Tag label="HIDE" {gel} />
        <Title lines={['Hide.']} sub="Where will nobody look?" size="l" />
        <Shade y={590} />
        <Button y={632} label="Hide here" onclick={lockHide} disabled={picked === null} id="hide-here" />
      {:else if phase === 'seek'}
        <Tag label="SEEK" {gel} />
        <Title lines={['Seek.']} sub="Where did most people hide?" size="l" />
        <Shade y={590} />
        <Button y={632} label="Look here" onclick={lockSeek} disabled={!moved} id="look-here" />
      {:else if outcome}
        <Tag label="HIDE AND SEEK" {gel} />
        <Title lines={fact} y={92} />
        <Shade y={560} />
        <!-- the two halves, as the picked page has them -->
        <text x="28" y="628" class="t-dots dots-2xl num" filter="url(#fc-blur6)" opacity=".8">{outcome.hide}</text>
        <text x="28" y="628" class="t-dots dots-2xl num" data-hide={outcome.hide}>{outcome.hide}</text>
        <Dots x={30} y={648} text="IN 100 MISSED YOU" anchor="start" />
        <text x="28" y="686" class="t-dots dots-xl num" filter="url(#fc-blur6)" opacity=".8">{outcome.seek}</text>
        <text x="28" y="686" class="t-dots dots-xl num" data-seek={outcome.seek}>{outcome.seek}</text>
        <Dots x={30 + String(outcome.seek).length * 19} y={684} text="IN 100 YOU FOUND" anchor="start" />
        <Dots x={30} y={706} text="SIMULATED CROWD" anchor="start" paint="var(--mute)" />
        <!-- what the step paid: the lever's lamps, one banked or two played for, lit if they came off -->
        <Bulb x={232} y={590} r={7} kind={wrong ? 'off' : 'you'} />
        {#if doubled}<Bulb x={254} y={590} r={7} kind={wrong ? 'off' : 'you'} />{/if}
        {#if !wrong || lost}<text x="366" y="600" class="t-dots dots-xl end paid" class:lost filter="url(#fc-blur6)" opacity=".8">{paid}</text>{/if}
        <text x="366" y="600" class="t-dots dots-xl end paid" class:lost class:none={wrong && !lost} data-paid={outcome.points}>{paid}</text>
        <Dots x={366} y={618} text={paidCaption} anchor="end" paint={lost ? 'var(--lose)' : 'var(--amber)'} />
        <Button x={222} w={144} y={634} label="Next" onclick={onnext} id="next" />
      {/if}
    </g>
  </Stage>
{/if}

<style>
  .paid {
    fill: var(--you);
  }
  .paid.lost {
    fill: var(--lose);
  }
  .paid.none {
    fill: var(--mute);
  }
  .spot:focus-visible circle,
  rect.spot:focus-visible {
    stroke: var(--cream);
    stroke-width: var(--line-ring);
  }
</style>
