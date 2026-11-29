<svelte:options namespace="svg" />

<script lang="ts">
  // What a step paid after the lever, the same on every step that has one (G-17 ruling 124): the
  // shared Score at its own place, in the loss paint only for a lost double, captioned by the
  // rules' leverCaption (G-23 D4: one or two words). choice null: the step offered no lever today
  // (G-18: one lever a day), so the number is captioned as every other game's is. Keep or switch
  // pays no Hunch since G-23 ruling 245, so there is no second line.
  import Score from '../stage/Score.svelte';
  import type { DareChoice } from '../../lib/rules/dare';
  import { leverCaption, PLAIN_CAPTION, type StepId } from '../../lib/rules/for-day';

  let { step, paid, base, right, choice }: { step: StepId; paid: number; base: number; right: boolean; choice: DareChoice | null } = $props();
</script>

<Score value={paid} lose={choice === 'double' && !right} caption={choice ? leverCaption(base, right, choice, step) : PLAIN_CAPTION} />
