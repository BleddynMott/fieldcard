<svelte:options namespace="svg" />

<script lang="ts">
  // G-18 S1, FL1, FL3: the scorecard's footlights, small, on a stage's edge (a game's, Home's,
  // the interval's), one a game in its act (3, 3 and 2 since G-20), so you can see where you are. labels: the
  // acts named over their groups (Home, where acts are first met). It takes no touch: it is never in
  // the way of a control under it. This game's lamp glows with a white ring; a game played is lit in
  // its stage light with what it paid under it (not this game's: its reveal says it); one to come is dark glass. From the rules'
  // railLamps; drawn from understood-g18.html railFoot.
  import { ACTS, actOf, LIGHT, railLamps } from '../../lib/rules/for-scorecard';
  import { STEPS, type StepId, type StepResult } from '../../lib/rules/for-day';

  let { y, results, at, labels = false }: { y: number; results: Partial<Record<StepId, StepResult>>; at: StepId | null; labels?: boolean } = $props();
  const lamps = $derived(railLamps(results, at));
  // in their acts, with a gap between acts (G-18 FL3), centred on the stage
  const STEP = 36;
  const GAP = 24;
  const x0 = 195 - ((STEPS.length - 1) * STEP + (ACTS.length - 1) * GAP) / 2;
  const x = (i: number) => x0 + i * STEP + Math.max(0, actOf(lamps[i].step)) * GAP;
  const dome = (cx: number) => `M${cx - 7.5} ${y} A7.5 7.5 0 0 1 ${cx + 7.5} ${y}Z`;
</script>

<g pointer-events="none" data-foot-rail={lamps.map((l) => (l.current ? 'at' : l.played ? l.state : 'to')).join(' ')}>
  {#each lamps as l, i (l.step)}
    {@const on = l.state === 'lit' || l.current}
    {@const gel = `var(--${LIGHT[l.step]})`}
    <g data-foot-rail-lamp={l.step} data-state={l.current ? 'at' : l.played ? l.state : 'to'}>
      <ellipse cx={x(i)} cy={y + 1.5} rx="10" ry="2.6" style="fill:var(--pit)" />
      {#if on}<circle cx={x(i)} cy={y - 3} r={l.current ? 17 : 10} opacity={l.current ? 0.75 : 0.5} filter="url(#fc-blur6)" style:fill={gel} />{/if}
      {#if on}
        <path d={dome(x(i))} style:fill={gel} />
      {:else}
        <path d={dome(x(i))} fill="url(#fc-off)" stroke-width="1" style="stroke:var(--rim-off)" />
        <path d={dome(x(i))} opacity=".2" style:fill={gel} />
      {/if}
      <path d="M{x(i) - 4.4} {y - 3.4} A5.4 5.4 0 0 1 {x(i) + 1} {y - 6}" fill="none" stroke-width="1.1" opacity={on ? 0.6 : 0.15} style="stroke:var(--white)" />
      {#if l.current}<path d="M{x(i) - 11} {y + 0.5} A11 11 0 0 1 {x(i) + 11} {y + 0.5}" fill="none" stroke-width="1.7" style="stroke:var(--white)" />{/if}
      <!-- this game's own number is its reveal's big score: not said twice -->
      {#if l.played && !l.current}
        <rect x={x(i) - 15} y={y + 5} width="30" height="14" rx="3" opacity=".85" style="fill:var(--pit)" />
        <!-- what you paid is yours, yellow, as on the scorecard's footlights; a lost double in the loss colour -->
        <text x={x(i)} y={y + 16} class="t-dots dots-xs mid" data-foot-rail-paid style:fill={l.state === 'lost' ? 'var(--lose)' : 'var(--you)'}>{l.text}</text>
      {/if}
    </g>
  {/each}
  {#if labels}
    {#each ACTS as act, k (k)}
      {@const first = lamps.findIndex((l) => l.step === act[0])}
      <text x={(x(first) + x(first + act.length - 1)) / 2} y={y - 22} class="t-dots dots-xs cap mid" style="fill:var(--mute)" data-act-label>ACT {['I', 'II', 'III'][k]}</text>
    {/each}
  {/if}
</g>
