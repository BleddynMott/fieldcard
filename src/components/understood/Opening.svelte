<svelte:options namespace="svg" />

<script lang="ts">
  // G-18 FL1 (S1 on every game): a game opens on its sign, its footlight's name and where it is
  // in the day (GAME 5 OF 7 since G-24), with its rule as one line by the thumb, not a title at the top. y: where the
  // line sits, just over the screen's button or call.
  import StepSign from './StepSign.svelte';
  import { NAME, signSub } from '../../lib/rules/for-scorecard';
  import type { StepId } from '../../lib/rules/for-day';

  let { step, line, y = 596 }: { step: StepId; line: string; y?: number } = $props();
</script>

<StepSign y={34} h={98} name={NAME[step]} sub={signSub(step)} />
<text x="195" {y} class="t-body sub line cream mid" data-line>{line}</text>
