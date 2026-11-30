<svelte:options namespace="svg" />

<script lang="ts">
  // What a step paid after the lever, the same on every step that has one (G-17 ruling 124). G-24
  // N1 and L1 (his picks, rulings 253, 264): the big number is your place, "better than N in 100",
  // as on every game; what the lever did is said under it, with what it paid (DOUBLED: 200), except
  // a right bank, which pays the place itself (BANKED). "POINTS" is left off so the longest line,
  // DOUBLE LOST: −100, stays clear of Next (review 1). choice null: the step offered no lever today
  // (G-18: one lever a day), so the number is captioned as every other game's is.
  import Score from '../stage/Score.svelte';
  import type { DareChoice } from '../../lib/rules/dare';
  import { leverCaption, PLAIN_CAPTION, type StepId } from '../../lib/rules/for-day';
  import { signed } from '../../lib/rules/for-scorecard';

  let { step, paid, base, right, choice }: { step: StepId; paid: number; base: number; right: boolean; choice: DareChoice | null } = $props();
  const sub = $derived(!choice ? '' : choice === 'bank' && right ? leverCaption(base, right, choice, step) : `${leverCaption(base, right, choice, step)}: ${signed(paid)}`);
</script>

<Score value={choice ? base : paid} better caption={PLAIN_CAPTION} {sub} lose={choice === 'double' && !right} />
