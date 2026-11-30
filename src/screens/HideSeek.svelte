<script lang="ts">
  // Hide and Seek (G-11; picked screens 14, 15a, 15b): today's playground as painted scenery on
  // a dark stage. Hide: tap a piece, and your light leaks out from behind it. Seek: drag the
  // follow spot to where you think most people hid. Then, on a day it is offered, double or bank;
  // then the sealed reveal of both: nothing of the crowd is read or drawn before both are locked.
  // G-18 H2: on the reveal each half sits on the picture as a plate (on your piece, on your spot);
  // the title says both halves (G-24 5c); a small footlight a game stands on the stage's edge.
  // Every score comes from src/lib/rules/ (for-hideseek.ts hideSeekOutcome); the screen only
  // says which piece and where the spot was put.
  // G-24 B2 (5b, 5b′, ruling 272): each half opens on its card over the closed curtains, Hide's at
  // the start and Seek's when you have hidden; once open, nothing to read, only Hide here and Look here.
  // 5c (ruling 289): the reveal says both halves in two lines, each number once.
  import { click } from '../lib/click';
  import Apron from '../components/stage/Apron.svelte';
  import Boards from '../components/stage/Boards.svelte';
  import Button from '../components/stage/Button.svelte';
  import Curtains from '../components/stage/Curtains.svelte';
  import { NAME } from '../lib/rules/for-scorecard';
  import Heads from '../components/stage/Heads.svelte';
  import NextButton from '../components/stage/NextButton.svelte';
  import Shade from '../components/stage/Shade.svelte';
  import Stage from '../components/stage/Stage.svelte';
  import Tag from '../components/stage/Tag.svelte';
  import Title from '../components/stage/Title.svelte';
  import Ask from '../components/lever/Ask.svelte';
  import Paid from '../components/lever/Paid.svelte';
  import Flat from '../components/hideseek/Flat.svelte';
  import FollowSpot from '../components/hideseek/FollowSpot.svelte';
  import Footlights from '../components/understood/Footlights.svelte';
  import CurtainCard from '../components/understood/CurtainCard.svelte';
  import Plate from '../components/understood/Plate.svelte';
  import { FLATS } from '../components/hideseek/flats';
  import { FRONT, HZ, onPlayground, ringPoints, standing, toFloor, toStage } from '../components/hideseek/floor';
  import type { DareChoice } from '../lib/rules/dare';
  import { doubles, type StepId, type StepResult } from '../lib/rules/for-day';
  import { hideSeekLines, hideSeekOutcome, hideSeekReveal, type HideSeekOutcome, type HideSeekReveal } from '../lib/rules/for-hideseek';
  import { generatePlayground, spotsFound, type Point } from '../lib/rules/hideseek';
  import { rules } from '../lib/rules/params';
  import { heldNext } from '../lib/press';
  import { tokenMs } from '../lib/tokens';

  import { onMount, tick } from 'svelte';

  let { card, results, onstart, onresult, onnext }: { card: number; results: Partial<Record<StepId, StepResult>>; onstart: () => void; onresult: (r: StepResult) => void; onnext: () => void } = $props();

  const gel = 'var(--hide)';
  // the step counts as started the moment the playground can be seen, so a reload cannot buy a
  // second look at it (G-06 review; ruling 64)
  onMount(() => onstart());
  const P = rules().hideSeek;

  type Phase = 'hide' | 'seek' | 'dare' | 'reveal';
  let phase = $state<Phase>('hide');
  // which half's card is over the stage: Hide's from the start, Seek's once you have hidden
  let cardUp = $state<'hide' | 'seek' | null>('hide');
  // Hide here was pressed by a key (Enter or Space) or by a press with no finger behind it (a screen
  // reader's or a switch's), read before the button acts, as CurtainCard reads Ready (review 3 of B2)
  let hideKeyed = false;
  let picked = $state<number | null>(null); // the piece your light is behind, until you lock it
  let hidden = $state<number | null>(null); // locked
  let seek = $state<Point>({ x: 0.5, y: 0.5 });
  let moved = $state(false);
  let dragging = $state(false);
  let outcome = $state<HideSeekOutcome | null>(null);
  let reveal = $state<HideSeekReveal | null>(null);
  let thrown = $state<DareChoice | null>(null);
  let timer: ReturnType<typeof setTimeout> | undefined;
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
    if (phase !== 'hide' || cardUp) return;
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
    if (best !== null) pickPiece(best);
  }
  /** A hiding place picked: it clicks on the tap itself (G-19 part D). */
  function pickPiece(id: number) {
    if (cardUp) return; // nothing behind the curtains can be picked, by finger or key
    click('lamp');
    picked = id;
  }
  function pickKey(id: number) {
    return (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        pickPiece(id);
      }
    };
  }
  function lockHide() {
    if (picked === null || phase !== 'hide' || cardUp) return;
    // pressed from a keyboard, a screen reader or a switch: Seek's Ready takes the focus when its card
    // comes up, as the focus follows the play elsewhere (reviews 2 and 3 of B2)
    const keyed = hideKeyed;
    hideKeyed = false;
    hidden = picked;
    phase = 'seek';
    cardUp = 'seek';
    if (keyed) tick().then(() => scene?.querySelector<SVGElement>('[data-btn=ready]')?.focus({ preventScroll: true }));
  }
  /** A card's curtains are open: that half is played. From a keyboard, its first control takes the focus. */
  function opened(byKey: boolean) {
    cardUp = null;
    if (byKey) tick().then(() => scene?.querySelector<SVGElement>(phase === 'hide' ? '[data-btn^=spot-]' : 'rect.spot')?.focus({ preventScroll: true }));
  }

  // Seek: the spot goes where the finger is, and follows it
  function put(e: PointerEvent) {
    const [x, y] = toDrawing(e);
    seek = onPlayground(toFloor(x, y));
    moved = true;
  }
  function down(e: PointerEvent) {
    if (phase !== 'seek' || cardUp) return;
    click('lamp'); // the spot lands where the finger does (G-19 part D)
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
    if (!d || phase !== 'seek' || cardUp) return; // nothing under the closed curtains moves (review 1 of B2)
    e.preventDefault();
    seek = onPlayground({ x: seek.x + d[0], y: seek.y + d[1] });
    moved = true;
  }
  function lockSeek() {
    if (!moved || phase !== 'seek' || cardUp) return;
    // one lever a day (G-18): where Hide and Seek does not offer it, the reveal follows at once
    if (doubles('hideseek')) phase = 'dare';
    else choose(null);
  }

  /** choice null: no lever was offered, and the step pays its score as it is. */
  function choose(choice: DareChoice | null) {
    if (outcome || hidden === null) return;
    outcome = hideSeekOutcome(card, hidden, seek, choice);
    reveal = hideSeekReveal(card);
    thrown = choice;
    onresult(outcome.result);
    if (!choice) return void showReveal();
    // let the lever land before the curtain of the reveal
    timer = setTimeout(showReveal, tokenMs('--dur-step'));
  }

  // Next is deaf for a moment after the reveal: a double tap on Look here lands on it
  const held = heldNext(() => onnext(), () => tokenMs('--dur-step'));
  function showReveal() {
    held.open();
    phase = 'reveal';
  }
  $effect(() => () => clearTimeout(timer));

  // H2: where the two plates go. The hide plate hangs over your piece with a line down to it; the
  // seek plate sits under your spot's ring. If they would meet, the seek plate drops below.
  const plates = $derived.by(() => {
    if (phase !== 'reveal' || !outcome || mineId === null) return null;
    const p = pieces.find((q) => q.id === mineId)!;
    const top = p.y - FLATS[p.kind].h * p.s;
    const hy = Math.max(166, top - 16);
    const spot = toStage(seek);
    const ringBottom = Math.max(...ringPoints(seek, P.seekRadius, 32).map((q) => q[1]));
    let sy = Math.min(FRONT - 16, ringBottom + 20);
    if (Math.abs(sy - hy) < 26) sy = Math.min(FRONT - 16, hy + 28);
    return { hide: { x: p.x, y: hy, lead: [p.x, hy + 7, p.x, top + 4] as [number, number, number, number] }, seek: { x: spot.x, y: sy } };
  });
  const labels: Record<Phase, string> = { hide: 'Hide: tap a piece of scenery to hide behind', seek: 'Seek: drag the follow spot to where most people hid', dare: 'Hide and Seek: double or bank', reveal: 'Hide and Seek: where everyone hid' };
</script>

{#if phase === 'dare'}
  <Stage label={labels.dare}>
    <g data-state="dare" data-hidden={hidden} data-seek-x={seek.x} data-seek-y={seek.y}>
      <Ask step="hideseek" tag="HIDE AND SEEK" {gel} onchoose={choose} />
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
      data-base={phase === 'reveal' ? outcome?.base : undefined}
      data-right={phase === 'reveal' ? outcome?.right : undefined}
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
          <g class="spot" role="button" tabindex={cardUp ? -1 : 0} aria-label="Hide behind the {p.kind}" aria-pressed={picked === p.id} data-btn="spot-{p.id}" data-kind={p.kind} pointer-events="none" onclick={() => pickPiece(p.id)} onkeydown={pickKey(p.id)}>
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
          tabindex={cardUp ? -1 : 0}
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
        <!-- ruling 273: the tag from the first frame; ruling 272: nothing to read once open -->
        <Tag label={NAME.hideseek} {gel} />
        <Footlights y={FRONT} {results} at="hideseek" />
        <Shade y={590} />
        <g
          role="presentation"
          onkeydowncapture={(e) => (hideKeyed = !e.repeat && (e.key === 'Enter' || e.key === ' '))}
          onclickcapture={(e) => (hideKeyed = e.detail === 0)}
        >
          <Button y={632} label="Hide here" onclick={lockHide} disabled={picked === null} id="hide-here" />
        </g>
      {:else if phase === 'seek'}
        <Tag label={NAME.hideseek} {gel} />
        <Footlights y={FRONT} {results} at="hideseek" />
        <Shade y={590} />
        <Button y={632} label="Look here" onclick={lockSeek} disabled={!moved} id="look-here" />
      {:else if outcome}
        <Tag label={NAME.hideseek} {gel} />
        <!-- G-24 5c (ruling 289): both halves, each with its one number: how many of the test 100
             looked where you hid, and how many hid where you looked -->
        <Title lines={hideSeekLines(reveal?.people ?? 0, outcome.hide, outcome.seek)} size="s" />
        <!-- each half marked on the thing it is about (H2), its number said once, in the title -->
        {#if plates}
          <g data-hide={outcome.hide}><Plate x={plates.hide.x} y={plates.hide.y} text="YOUR HIDE" lead={plates.hide.lead} /></g>
          <g data-seek={outcome.seek}><Plate x={plates.seek.x} y={plates.seek.y} text="YOUR LOOK" /></g>
        {/if}
        <Footlights y={FRONT} {results} at="hideseek" />
        <Shade y={560} />
        <Paid step="hideseek" paid={outcome.result.hunch} base={outcome.base} right={outcome.right} choice={thrown} />
        <NextButton onclick={held.next} />
      {/if}
      {#if cardUp === 'hide'}
        <CurtainCard step="hideseek" lines={['Hide where the test 100', "won't look."]} onready={opened}>
          {#snippet picture()}
            <!-- G-24 5b: two pieces of scenery, your light leaking from behind one -->
            <g data-example>
              <Flat kind="tree" uid={901} x={135} y={380} s={1.7} />
              <Flat kind="shed" uid={902} x={255} y={380} s={1.7} you />
            </g>
          {/snippet}
        </CurtainCard>
      {:else if cardUp === 'seek'}
        <CurtainCard step="hideseek" lines={['Now look where you think', 'most of them hid.']} onready={opened} arrive>
          {#snippet picture()}
            <!-- G-24 5b′ (ruling 261): the follow spot on a piece of scenery -->
            <g data-example>
              <ellipse cx={195} cy={386} rx={78} ry={20} opacity=".3" style="fill:var(--you)" />
              <Flat kind="hedge" uid={903} x={195} y={380} s={1.7} lit />
              <ellipse cx={195} cy={386} rx={78} ry={20} fill="none" stroke-width="3" style="stroke:var(--you)" />
            </g>
          {/snippet}
        </CurtainCard>
      {/if}
    </g>
  </Stage>
{/if}

<style>
  .spot:focus-visible circle,
  rect.spot:focus-visible {
    stroke: var(--white);
    stroke-width: var(--line-ring);
  }
</style>
