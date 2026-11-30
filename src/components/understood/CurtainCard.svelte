<svelte:options namespace="svg" />

<script lang="ts">
  // G-24 X1 (his pick; rulings 258, 262): a game opens behind closed curtains. Its sign hangs over
  // them, and under it a card shows the move as a picture and says it in one line. Nothing behind
  // the curtains can be touched. Ready fades the card and draws the curtains back to the wings to
  // the curtain's sound; when they are open the game starts (onready). The game is drawn behind
  // the curtains from the first frame, so it is already there as they open. onready is told whether
  // Ready came from a keyboard, so the game can put the focus on its own control (review 1).
  // Ruling 278 (his "M1 but improved"): the curtains are heavy cloth (src/lib/cloth.ts), six wide
  // folds a side whose edges bend and swing as they gather to the wings; the game starts once the
  // cloth has left the stage.
  import type { Snippet } from 'svelte';
  import { onDestroy } from 'svelte';
  import Button from '../stage/Button.svelte';
  import StepSign from './StepSign.svelte';
  import { click } from '../../lib/click';
  import { NAME, signSub } from '../../lib/rules/for-scorecard';
  import type { StepId } from '../../lib/rules/for-day';
  import { tokenMs, tokenRaw } from '../../lib/tokens';
  import { easeFrom, halfPaths, makeCloth, packFrom, type ClothFrame } from '../../lib/cloth';

  // arrive: the card comes on over a game already playing (Hide and Seek's Seek card, G-24 5b′):
  // the closed curtains and the card fade in rather than appear at once
  let { step, lines, onready, picture, y = 168, h = 380, arrive = false }: { step: StepId; lines: string[]; onready: (byKey: boolean) => void; picture?: Snippet; y?: number; h?: number; arrive?: boolean } = $props();

  let open = $state(false);
  let gone = $state(false);
  let byKey = false; // Ready was pressed with Enter or Space
  let timer: ReturnType<typeof setTimeout> | undefined;
  let frame = 0;
  onDestroy(() => {
    clearTimeout(timer);
    cancelAnimationFrame(frame);
  });

  // a half is 198 wide, so the two overlap by 6 at the middle, as the old drapes did
  const HALF = 198;
  // every timing and the gather are the stylesheet's tokens; makeCloth holds a bad pair in range
  // rather than refusing it, so a game always opens (review 1, findings 2 and 4)
  const DURATIONS = ['--dur-card-out', '--dur-curtain', '--dur-curtain-stagger', '--dur-curtain-trail'];
  const raw: Record<string, string> = { '--curtain-gather': tokenRaw('--curtain-gather'), '--ease-curtain': tokenRaw('--ease-curtain') };
  for (const d of DURATIONS) raw[d] = tokenRaw(d);
  const ease = easeFrom(raw['--ease-curtain']);
  const pack = packFrom(raw['--curtain-gather'], HALF);
  const travel = tokenMs('--dur-curtain');
  // said only when the stylesheet is there but a curtain token cannot be read: with no stylesheet
  // at all (a component test) there is nothing to say (review 2, F and O). A duration must be a
  // number in ms or s (review 3: "1100" or "1100px" would read as seconds; 0ms stays legal).
  const unread = [...(ease ? [] : ['--ease-curtain']), ...(pack === null ? ['--curtain-gather'] : []), ...DURATIONS.filter((d) => !/^(\d+(\.\d+)?|\.\d+)m?s$/.test(raw[d]))];
  if (Object.values(raw).some((v) => v !== '') && (unread.length || !(travel > 0)))
    console.warn('CurtainCard: curtain tokens cannot be read; the cloth may jump:', unread.join(', ') || '--dur-curtain is 0');
  const cloth = makeCloth({
    half: HALF,
    pack: pack ?? 0,
    travel,
    stagger: tokenMs('--dur-curtain-stagger'),
    trail: tokenMs('--dur-curtain-trail'),
    ease: ease ?? ((u) => u),
  });
  let fr = $state.raw<ClothFrame>(cloth.step(0));
  const left = $derived(halfPaths(fr, false));
  const right = $derived(halfPaths(fr, true));

  function finish() {
    gone = true;
    // for the motion-on play check: how the open ended, and how many have (review 2, B and C)
    if (typeof document !== 'undefined') {
      const d = document.documentElement.dataset;
      d.curtainEnded = fr.ended ?? 'still';
      d.curtainsOpened = String(Number(d.curtainsOpened ?? 0) + 1);
    }
    onready(byKey);
  }
  // no card opens for a moment after it comes up: the second tap of a double tap on the button
  // before it, which lands where Ready is (the last game's Next overlaps it; Hide here is at its
  // place), must not open it unread. The hold is the longer of the project's double-tap hold
  // (--dur-step, as heldNext) and an arriving card's fade (--dur-card-out) (reviews 1 and 2 of B2).
  const born = typeof performance === 'undefined' ? 0 : performance.now();
  const held = () => performance.now() - born < Math.max(tokenMs('--dur-card-out'), tokenMs('--dur-step'));
  function ready() {
    if (open) return;
    if (held()) {
      byKey = false; // a key swallowed by the hold does not mark a later tap as a keyboard's (review 2)
      return;
    }
    open = true;
    click('curtain');
    const still = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (still) {
      timer = setTimeout(finish, 0);
      return;
    }
    // the card fades first; then the cloth moves, one step a frame, until it has left the stage
    timer = setTimeout(() => {
      const t0 = performance.now();
      const tick = (now: number) => {
        fr = cloth.step(now - t0);
        if (fr.done) finish();
        else frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }, tokenMs('--dur-card-out'));
  }

  // the line's baseline: the lines sit together near the card's foot
  const lineY = (i: number) => y + h - 34 - (lines.length - 1 - i) * 28;
  const bulbs = Array.from({ length: 15 }, (_, k) => 48 + k * 21);
</script>

{#if !gone}
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <!-- svelte-ignore a11y_click_events_have_key_events -->
  <g
    class="curtain-card"
    class:open
    class:arrive
    data-curtain={open ? 'opening' : 'closed'}
    onkeydowncapture={(e) => {
      // in the capture phase, so it is read before Ready's own handler opens the curtains; only
      // before Ready: a key during the open must not move the focus as if Ready had been keyed (review 1)
      // a held key's repeats are ignored, as Button ignores them (review 2, L)
      if (!open && !e.repeat && (e.key === 'Enter' || e.key === ' ')) byKey = true;
    }}
    onclickcapture={(e) => {
      // a press with no finger behind it (a screen reader's or a switch's) counts as a keyboard's (review 2)
      if (!open && e.detail === 0) byKey = true;
    }}
  >
    <!-- the house curtains, closed across the whole stage: they take every touch until they open -->
    <rect width="390" height="720" fill="transparent" class="catch" />
    <defs>
      <!-- one fold's light across it: a dark valley, the lit ridge, a dark valley -->
      <linearGradient id="cc-face" x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" style="stop-color:var(--curtain-deep)" />
        <stop offset=".14" style="stop-color:var(--curtain-dark)" />
        <stop offset=".34" style="stop-color:var(--curtain-shade)" />
        <stop offset=".5" style="stop-color:var(--curtain-light)" />
        <stop offset=".6" style="stop-color:var(--curtain)" />
        <stop offset=".82" style="stop-color:var(--curtain-dark)" />
        <stop offset="1" style="stop-color:var(--curtain-deep)" />
      </linearGradient>
      <!-- the valleys deepen as the cloth bunches (the path's opacity) -->
      <linearGradient id="cc-deep" x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stop-opacity=".7" style="stop-color:var(--black)" />
        <stop offset=".35" stop-opacity="0" style="stop-color:var(--black)" />
        <stop offset=".65" stop-opacity="0" style="stop-color:var(--black)" />
        <stop offset="1" stop-opacity=".7" style="stop-color:var(--black)" />
      </linearGradient>
      <!-- the light falls from above: a sheen at the top, darker to the hem -->
      <linearGradient id="cc-light" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stop-opacity=".1" style="stop-color:var(--cream)" />
        <stop offset=".25" stop-opacity="0" style="stop-color:var(--black)" />
        <stop offset="1" stop-opacity=".55" style="stop-color:var(--black)" />
      </linearGradient>
      <!-- the soft shadow each middle edge casts on the stage beside it -->
      <linearGradient id="cc-shl" x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stop-opacity=".5" style="stop-color:var(--black)" />
        <stop offset="1" stop-opacity="0" style="stop-color:var(--black)" />
      </linearGradient>
      <linearGradient id="cc-shr" x1="1" x2="0" y1="0" y2="0">
        <stop offset="0" stop-opacity=".5" style="stop-color:var(--black)" />
        <stop offset="1" stop-opacity="0" style="stop-color:var(--black)" />
      </linearGradient>
    </defs>
    {#if open}
      <!-- no blur: the gradient softens it, and a blur redrawn every frame costs a phone frames (review 1) -->
      <path d={left.shade} fill="url(#cc-shl)" opacity={0.8 * fr.shade} />
      <path d={right.shade} fill="url(#cc-shr)" opacity={0.8 * fr.shade} />
    {/if}
    {#each [left, right] as half, side (side)}
      <g class="drape" data-drape={side ? 'right' : 'left'}>
        {#each half.folds as f, i (i)}
          <path d={f.d} fill="url(#cc-face)" />
          <path d={f.d} fill="url(#cc-deep)" opacity={0.3 + 0.6 * f.bunch} />
          <path d={f.d} fill="url(#cc-light)" />
        {/each}
        <!-- the weighted hem: a heavier band, a brass braid along it -->
        <path d={half.hem} fill="none" stroke-width="16" opacity=".75" transform="translate(0 -8)" style="stroke:var(--curtain-dark)" />
        <path d={half.hem} fill="none" stroke-width="4.5" style="stroke:var(--brass-light)" />
        <path d={half.hem} fill="none" stroke-width="1.6" transform="translate(0 3.5)" style="stroke:var(--brass)" />
      </g>
    {/each}

    <g class="card">
      <StepSign y={34} h={98} name={NAME[step]} sub={signSub(step)} />
      <!-- the card hangs from the sign: a dark board in the sign's brass, lit round its edge -->
      <rect x="35" y={y + 10} width="320" height={h} rx="16" opacity=".55" filter="url(#fc-blur6)" style="fill:var(--black)" />
      <rect x="30" {y} width="330" height={h} rx="16" stroke="url(#fc-brass)" stroke-width="2.4" style="fill:var(--socket)" />
      {#each bulbs as bx (bx)}
        <circle cx={bx} cy={y + 10} r="2.2" style="fill:var(--amber)" />
        <circle cx={bx} cy={y + h - 10} r="2.2" style="fill:var(--amber)" />
      {/each}
      <g data-picture>{@render picture?.()}</g>
      {#each lines as l, i (i)}
        <text x="195" y={lineY(i)} class="t-body cream mid card-line" data-line>{l}</text>
      {/each}
      <!-- cream, as every Ready is: yellow is the player's (review 1) -->
      <Button y={630} label="Ready" onclick={ready} id="ready" />
    </g>
  </g>
{/if}

<style>
  .catch {
    pointer-events: all;
  }
  .arrive {
    animation: arrive var(--dur-card-out) var(--ease-curtain) both;
  }
  @keyframes arrive {
    from {
      opacity: 0;
    }
  }
  .card {
    transition:
      opacity var(--dur-card-out) var(--ease-curtain),
      transform var(--dur-card-out) var(--ease-curtain);
  }
  .open .card {
    opacity: 0;
    transform: translateY(var(--card-lift));
    pointer-events: none;
  }
  .card-line {
    font-size: var(--size-say);
  }
  @media (prefers-reduced-motion: reduce) {
    .arrive {
      animation: none;
    }
    .card {
      transition: none;
    }
  }
</style>
