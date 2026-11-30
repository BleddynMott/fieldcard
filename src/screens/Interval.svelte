<script lang="ts">
  // G-18 FL3: the interval after act I or act II (three games each; act III has two since G-20). The curtain is down; the act's sign hangs
  // on it; the act's lamps stand in their lights with what each paid; under them the points
  // so far (the average of the games played, G-23 ruling 242) and the next act's games. One
  // button goes on. It is not a step: it stores nothing, and leaving here loses nothing.
  import Button from '../components/stage/Button.svelte';
  import Dots from '../components/stage/Dots.svelte';
  import Stage from '../components/stage/Stage.svelte';
  import Footlight from '../components/scorecard/Footlight.svelte';
  import Footlights from '../components/understood/Footlights.svelte';
  import StepSign from '../components/understood/StepSign.svelte';
  import type { StepId, StepResult } from '../lib/rules/for-day';
  import { ACTS, interval, LIGHT, signed } from '../lib/rules/for-scorecard';
  import { STEPS } from '../lib/rules/for-day';
  import { onMount } from 'svelte';
  import { clicks } from '../lib/click';
  // the interval is the curtain's: heard as the act ends, on the touch that brought it on (G-21 C9,
  // as round 4's page had it); the act's sign rolls in over it
  onMount(() => void clicks.afterTouch('curtain'));

  let { act, results, ongo }: { act: 0 | 1; results: Partial<Record<StepId, StepResult>>; ongo: () => void } = $props();

  const HEM = 500; // where the curtain meets the stage front
  const folds = Array.from({ length: 12 }, (_, i) => i * 34);
  const xs = [105, 195, 285];
  const shown = $derived(interval(results, act));
  // G-24 A1 (ruling 263): a break, not an act; it says how far through the card you are
  const done = $derived(ACTS.slice(0, act + 1).reduce((t, a) => t + a.length, 0));
</script>

<Stage label="A break: {done} of {STEPS.length} games done; next, {shown.next.join(', ')}">
  <!-- the act's lamps click on at once: no curtain falls here, as it does before the scorecard;
       its sound is heard as the interval opens (G-21 ruling 229) -->
  <g data-interval={act} data-so-far-points={shown.points} style="--curtain-fall: var(--dur-click)">
    <rect width="390" height={HEM} fill="url(#fc-curt)" />
    <rect width="390" height={HEM} fill="url(#fc-shade)" opacity=".8" />
    {#each folds as x (x)}
      <path d="M{x} {HEM - 3} q17 8 34 0 v6 h-34Z" opacity=".8" style="fill:var(--dark)" />
    {/each}
    <path d="M120 -10 L270 -10 L330 {HEM} L60 {HEM}Z" fill="url(#fc-beam)" filter="url(#fc-blur14)" opacity=".7" />
    <StepSign y={34} h={98} name="BREAK" sub="{done} OF {STEPS.length} DONE" />

    <Dots x={195} y={196} text="AVERAGE SO FAR" size="s" wide />
    <text x="195" y="250" class="t-dots dots-2xl mid" filter="url(#fc-blur6)" opacity=".8" aria-hidden="true" style="fill:var(--you)">{signed(shown.points)}</text>
    <text x="195" y="250" class="t-dots dots-2xl mid" style="fill:var(--you)" data-so-far>{signed(shown.points)}</text>
    <Dots x={195} y={300} text="NEXT: {shown.next.join(' · ')}" paint="var(--cream)" />
    <!-- the whole day, small, at the curtain's hem -->
    <Footlights y={HEM - 30} {results} at={null} />

    <!-- the stage front, and on its edge the act's games as the scorecard will show them -->
    <rect x="0" y={HEM} width="390" height="40" style="fill:var(--balcony)" />
    <rect x="0" y={HEM} width="390" height="10" opacity=".5" filter="url(#fc-blur3)" style="fill:var(--black)" />
    <rect x="0" y={HEM + 40} width="390" height={720 - HEM - 40} style="fill:var(--apron)" />
    <rect x="0" y={HEM + 40} width="390" height={720 - HEM - 40} fill="url(#fc-shade)" />
    {#each shown.lamps as l, k (l.step)}
      <g data-act-lamp={l.step} data-paid={l.paid}>
        <Footlight x={xs[k]} by={HEM + 38} gel={`var(--${LIGHT[l.step]})`} lamp={l} k={k} />
      </g>
    {/each}
    <Button y={630} label="Go on" onclick={ongo} id="go-on" />
  </g>
</Stage>
