<svelte:options namespace="svg" />

<script lang="ts">
  // What a step paid after the lever, the same on every step that has one (G-17 ruling 124): the
  // shared Score at its own place, in the loss paint only for a lost double, captioned by the
  // rules' leverCaption and nothing else. hunch: keep or switch's Hunch (Count, Pair), one small
  // line under the caption when it is not 0. choice null: the step offered no lever today (G-18:
  // one lever a day), so the number is its 0-to-100 score as it is, captioned as Repeat's is.
  import Score from '../stage/Score.svelte';
  import type { DareChoice } from '../../lib/rules/dare';
  import { leverCaption, PLAIN_CAPTION, type StepId } from '../../lib/rules/for-day';

  let { step, paid, base, right, choice, hunch = 0 }: { step: StepId; paid: number; base: number; right: boolean; choice: DareChoice | null; hunch?: number } = $props();
</script>

<Score value={paid} lose={choice === 'double' && !right} caption={choice ? leverCaption(base, right, choice, step) : PLAIN_CAPTION} />
{#if hunch !== 0}
  <text x="30" y="702" class="t-dots dots-xs cap hunch" data-hunch-line>KEEP OR SWITCH · HUNCH {hunch > 0 ? '+' : '−'}{Math.abs(hunch)}</text>
{/if}

<style>
  .hunch {
    fill: var(--you-dim);
  }
</style>
