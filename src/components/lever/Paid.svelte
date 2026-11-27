<svelte:options namespace="svg" />

<script lang="ts">
  // What a step paid after the lever, the same on every step that has one (G-17 ruling 124): the
  // shared Score at its own place, in the loss paint only for a lost double, captioned by the
  // rules' leverCaption and nothing else. hunch: keep or switch's Hunch (Count, Pair), one small
  // line under the caption when it is not 0.
  import Score from '../stage/Score.svelte';
  import type { DareChoice } from '../../lib/rules/dare';
  import { leverCaption } from '../../lib/rules/for-day';

  let { paid, base, right, choice, hunch = 0 }: { paid: number; base: number; right: boolean; choice: DareChoice; hunch?: number } = $props();
</script>

<Score value={paid} lose={choice === 'double' && !right} caption={leverCaption(base, right, choice)} />
{#if hunch !== 0}
  <text x="30" y="702" class="t-dots dots-xs cap hunch" data-hunch-line>KEEP OR SWITCH · HUNCH {hunch > 0 ? '+' : '−'}{Math.abs(hunch)}</text>
{/if}

<style>
  .hunch {
    fill: var(--you-dim);
  }
</style>
