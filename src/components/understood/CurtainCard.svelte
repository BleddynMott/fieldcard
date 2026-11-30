<svelte:options namespace="svg" />

<script lang="ts">
  // G-24 X1 (his pick; rulings 258, 262): a game opens behind closed curtains. Its sign hangs over
  // them, and under it a card shows the move as a picture and says it in one line. Nothing behind
  // the curtains can be touched. Ready fades the card and draws the curtains back to the wings to
  // the curtain's sound; when they are open the game starts (onready). The game is drawn behind
  // the curtains from the first frame, so it is already there as they open. onready is told whether
  // Ready came from a keyboard, so the game can put the focus on its own control (review 1).
  import type { Snippet } from 'svelte';
  import { onDestroy } from 'svelte';
  import Button from '../stage/Button.svelte';
  import StepSign from './StepSign.svelte';
  import { click } from '../../lib/click';
  import { NAME, signSub } from '../../lib/rules/for-scorecard';
  import type { StepId } from '../../lib/rules/for-day';
  import { tokenMs } from '../../lib/tokens';

  let { step, lines, onready, picture, y = 168, h = 380 }: { step: StepId; lines: string[]; onready: (byKey: boolean) => void; picture?: Snippet; y?: number; h?: number } = $props();

  let open = $state(false);
  let gone = $state(false);
  let byKey = false; // Ready was pressed with Enter or Space
  let timer: ReturnType<typeof setTimeout> | undefined;
  onDestroy(() => clearTimeout(timer));

  function ready() {
    if (open) return;
    open = true;
    click('curtain');
    const still = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    timer = setTimeout(
      () => {
        gone = true;
        onready(byKey);
      },
      still ? 0 : tokenMs('--dur-card-out') + tokenMs('--dur-curtain'),
    );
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
    data-curtain={open ? 'opening' : 'closed'}
    onkeydown={(e) => {
      if (e.key === 'Enter' || e.key === ' ') byKey = true;
    }}
    onclick={(e) => {
      // a press with no finger behind it (a screen reader's or a switch's) counts as a keyboard's (review 2)
      if (e.detail === 0) byKey = true;
    }}
  >
    <!-- the house curtains, closed across the whole stage: they take every touch until they open -->
    <rect width="390" height="720" fill="transparent" class="catch" />
    <g class="drape left">
      <rect x="0" y="0" width="198" height="720" fill="url(#fc-curt)" />
      <rect x="0" y="0" width="198" height="720" fill="url(#fc-shade)" />
      <path d="M198 0 V720" stroke-width="3" opacity=".5" style="stroke:var(--curtain-dark)" />
    </g>
    <g class="drape right">
      <rect x="192" y="0" width="198" height="720" fill="url(#fc-curt)" />
      <rect x="192" y="0" width="198" height="720" fill="url(#fc-shade)" />
      <path d="M192 0 V720" stroke-width="3" opacity=".5" style="stroke:var(--curtain-dark)" />
    </g>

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
  .drape {
    transform-box: fill-box;
    transition: transform var(--dur-curtain) var(--ease-curtain) var(--dur-card-out);
  }
  .drape.left {
    transform-origin: left center;
  }
  .drape.right {
    transform-origin: right center;
  }
  .open .drape {
    transform: scaleX(var(--curtain-gather));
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
    .drape,
    .card {
      transition: none;
    }
  }
</style>
