<script lang="ts">
  // The scorecard (picked screen 21): the curtain is down. The lit sign holds the day's points,
  // one sentence says where that stands, and on the stage's edge is one footlight a game, in its
  // stage light, with what it paid. It reads the day's record, fixed when the card was finished,
  // and never recomputes it (G-06 spec 4). Rulings 110 to 118 in tasks/G-16-scorecard.md.
  import Footlight from '../components/scorecard/Footlight.svelte';
  import Button from '../components/stage/Button.svelte';
  import Dots from '../components/stage/Dots.svelte';
  import Sign from '../components/stage/Sign.svelte';
  import Stage from '../components/stage/Stage.svelte';
  import type { DayRecord, StepId, StepResult } from '../lib/rules/for-day';
  import { ACTS, actOf, footlights, saidLine, shareText, signed } from '../lib/rules/for-scorecard';
  import { tokenMs } from '../lib/tokens';
  import { onMount } from 'svelte';
  import { clicks } from '../lib/click';

  let { card, day, results, streakDays = 0, preview = false, onagain }: { card: number; day: DayRecord; results: Partial<Record<StepId, StepResult>>; streakDays?: number; preview?: boolean; onagain?: () => void } = $props();
  // the curtain comes down, heard, as the scorecard opens on Find's Next (G-21 C9)
  // (afterTouch keeps a cold load silent; the preview build is heard too, as he listens on it)
  onMount(() => void clicks.afterTouch('curtain'));

  const HEM = 500; // where the curtain meets the stage front
  const BY = 540; // the footlights' feet, on the stage's edge
  /** Each game's stage light (DESIGN.md); the graph read uses the game it reads. */
  const LIGHT: Record<StepId, string> = { stop: 'stop', count: 'count', repeat: 'repeat', jump: 'jump', hideseek: 'hide', pair: 'pair', sort: 'sort', read: 'repeat', ink: 'ink', find: 'find' };
  const folds = Array.from({ length: 12 }, (_, i) => i * 34);

  const lamps = $derived(footlights(day, results));
  const findSaid = $derived(saidLine(results.find, day.better)); // what you said on Find yourself, and how far off (G-18 F2)
  const top = $derived(`CARD ${card}${streakDays > 0 ? ` · DAY ${streakDays}` : ''}`);

  // Share: the phone's share sheet where there is one, otherwise the clipboard; if neither
  // works the text is shown, so it can be copied by hand (ruling 116).
  let said: '' | 'copied' | 'byhand' = $state('');
  let timer: ReturnType<typeof setTimeout> | undefined;
  let gone = false; // the screen has been left: start no timer
  let busy = false; // one press at a time: a second tap while the sheet is open does nothing
  const text = $derived(shareText(day, card));
  async function share() {
    if (busy) return;
    busy = true;
    clearTimeout(timer);
    said = '';
    try {
      if (typeof navigator.share === 'function') {
        try {
          await navigator.share({ text });
          return;
        } catch (e) {
          if ((e as { name?: string } | null)?.name === 'AbortError') return; // closed the sheet: nothing to say
        }
      }
      try {
        await navigator.clipboard.writeText(text);
        if (gone) return;
        said = 'copied';
        timer = setTimeout(() => (said = ''), tokenMs('--copied-shows'));
      } catch {
        if (!gone) said = 'byhand';
      }
    } finally {
      busy = false;
    }
  }
  $effect(() => () => {
    gone = true;
    clearTimeout(timer);
  });
  /** The shown text goes away on Close, on Escape, or on a tap outside it (G-18 spec 1). */
  let closeBtn: HTMLButtonElement | undefined = $state();
  function closeText() {
    if (said !== 'byhand') return;
    said = '';
    // a keyboard goes back to Share, where it came from
    document.querySelector<SVGGElement>('[data-btn="share"]')?.focus({ preventScroll: true });
  }
  // when the text is shown, a keyboard lands on Close
  $effect(() => {
    if (said === 'byhand') closeBtn?.focus({ preventScroll: true });
  });
  function escKey(e: KeyboardEvent) {
    if (e.key === 'Escape') closeText();
  }
  function againKey(e: KeyboardEvent) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onagain?.();
    }
  }
</script>

<Stage label="Scorecard">
  <!-- the dark stage, and the curtain coming down over it -->
  <rect width="390" height={HEM} style="fill:var(--stage-dark)" />
  <g class="curtain">
    <rect x="0" y="-60" width="390" height={HEM + 60} fill="url(#fc-curt)" />
    <rect x="0" y="-60" width="390" height={HEM + 60} fill="url(#fc-shade)" opacity=".8" />
    {#each folds as x (x)}
      <path d="M{x} {HEM - 3} q17 8 34 0 v6 h-34Z" opacity=".8" style="fill:var(--dark)" />
    {/each}
  </g>
  <path d="M120 -10 L270 -10 L330 {HEM} L60 {HEM}Z" fill="url(#fc-beam)" filter="url(#fc-blur14)" opacity=".7" />

  <Dots x={195} y={66} text={top} size="s" wide />
  {#if preview}
    <g class="hit" role="button" tabindex="0" aria-label="Play again" data-btn="again" onclick={() => onagain?.()} onkeydown={againKey}>
      <rect x="240" y="0" width="150" height="52" fill="none" pointer-events="all" />
      <text x="372" y="34" class="t-dots dots-xs cap end quiet">PLAY AGAIN</text>
    </g>
  {/if}

  <!-- the sign, as on Home, holding the day's points -->
  <Sign y={98} h={138}>
    <rect x="80" y="116" width="230" height="92" opacity=".22" filter="url(#fc-blur14)" style="fill:var(--you)" />
    <text x="195" y="200" class="t-dots dots-sign num mid" filter="url(#fc-blur6)" opacity=".8" aria-hidden="true">{signed(day.score.points)}</text>
    <text x="195" y="200" class="t-dots dots-sign num mid" data-points={day.score.points}>{signed(day.score.points)}</text>
    <Dots x={195} y={223} text="POINTS TODAY" />
  </Sign>
  <text x="195" y="282" class="t-body say cream mid" data-better={day.better}>Better than {day.better} in 100 today.</text>
  {#if findSaid}<text x="195" y="308" class="t-dots dots-s cap mid you" data-find-said>{findSaid}</text>{/if}
  <text x="195" y={findSaid ? 334 : 308} class="t-dots dots-s cap mid amber" data-hands={day.score.hands} data-hunch={day.score.hunch}>HANDS {signed(day.score.hands)} · HUNCH {signed(day.score.hunch)}</text>
  <!-- no personality word (G-18, his "161 no"): the record keeps it; nothing shows it until it can agree with its line -->
  <Dots x={195} y={findSaid ? 360 : 334} text="SIMULATED CROWD" paint="var(--mute)" />

  <!-- the stage front, and on its edge one footlight a game -->
  <rect x="0" y={HEM} width="390" height="40" style="fill:var(--balcony)" />
  <rect x="0" y={HEM} width="390" height="40" fill="url(#fc-shade)" opacity=".5" />
  <rect x="0" y={HEM} width="390" height="10" opacity=".5" filter="url(#fc-blur3)" style="fill:var(--black)" />
  <rect x="0" y={BY} width="390" height={720 - BY} style="fill:var(--apron)" />
  <rect x="0" y={BY} width="390" height={720 - BY} fill="url(#fc-shade)" />
  {#each lamps as lamp, i (lamp.step)}
    <!-- in their acts (3, 3 and 2 since G-20), as on every stage's small rail (G-18 FL3: the finale) -->
    <Footlight x={195 - ((lamps.length - 1) * 38 + (ACTS.length - 1) * 12) / 2 + i * 38 + Math.max(0, actOf(lamp.step)) * 12} by={BY - 2} gel={`var(--${LIGHT[lamp.step]})`} {lamp} level={i % 2 ? 1 : 0} k={i} />
  {/each}

  <Button y={648} label={said === 'copied' ? 'Copied' : 'Share'} onclick={share} id="share" />
</Stage>
<!-- always in the page, so a screen reader is told when the text arrives -->
<svelte:window onkeydown={escKey} />
<div role="status">
  {#if said === 'byhand'}
    <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
    <div class="veil" data-share-veil onclick={closeText}></div>
    <div class="byhand">
      <pre data-share-text>{text}</pre>
      <button type="button" class="close" data-btn="share-close" bind:this={closeBtn} onclick={closeText}>Close</button>
    </div>
  {/if}
</div>

<style>
  .amber {
    fill: var(--amber);
  }
  .you {
    fill: var(--you);
  }
  .quiet {
    fill: var(--mute);
  }
  .curtain {
    transform-box: fill-box;
    animation: fall var(--curtain-fall) var(--ease-drop) both;
  }
  @keyframes fall {
    from {
      transform: translateY(-100%);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .curtain {
      animation: none;
    }
  }
  /* the share text, when the phone will not copy it: real text a finger can select */
  /* everything outside the text: a tap there closes it */
  .veil {
    position: fixed;
    z-index: 1;
    inset: 0;
  }
  .byhand {
    position: fixed;
    z-index: 2;
    top: var(--space-3);
    left: var(--space-5);
    right: var(--space-5);
    max-width: var(--page-max);
    margin: 0 auto;
    padding: var(--space-3) var(--space-4);
    border: var(--line-hair) solid var(--rail-edge);
    border-radius: var(--space-3);
    background: var(--socket);
    color: var(--cream);
  }
  .byhand pre {
    margin: 0;
    font-family: var(--font-body);
    font-weight: var(--w-semi);
    font-size: var(--size-sub);
    line-height: var(--lh-body);
    white-space: pre-line;
    user-select: all;
    -webkit-user-select: all;
  }
  .close {
    display: block;
    margin: var(--space-3) 0 0 auto;
    padding: var(--space-3) var(--space-6);
    border: 0;
    border-radius: var(--space-6);
    background: var(--cream);
    color: var(--sign);
    font-family: var(--font-display);
    font-size: var(--size-button-s);
    cursor: pointer;
  }
  .close:focus-visible {
    outline: var(--line-hair) solid var(--white);
    outline-offset: var(--line-hair);
  }
</style>
