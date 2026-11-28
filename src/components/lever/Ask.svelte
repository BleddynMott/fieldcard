<svelte:options namespace="svg" />

<script lang="ts">
  // Double or bank as every step asks it (G-17 ruling 125): the shared lever at its own size and
  // place, the step's tag, and one question with one line saying what "right" means, from the
  // rules' leverAsk (G-18 ruling 164: Sort's right is all in order). Count, Pair,
  // Sort and Hide and Seek all draw this and nothing else on their lever state, on whichever of
  // them config/screens.json puts on the lever (one a day since G-18: Count, then Sort, ruling 163).
  import Lever from '../stage/Lever.svelte';
  import Tag from '../stage/Tag.svelte';
  import Title from '../stage/Title.svelte';
  import type { DareChoice } from '../../lib/rules/dare';
  import { leverAsk, leverOdds, oddsLine, type StepId } from '../../lib/rules/for-day';

  // stake: what the lever stakes where a step stakes a known number (G-19 ruling 171: Sort stakes
  // what all in order pays today); the lamps then show the four numbers, from the rules
  let { step, tag, gel, onchoose, stake = null }: { step: StepId; tag: string; gel: string; onchoose: (c: DareChoice) => void; stake?: number | null } = $props();
  const ask = $derived(leverAsk(step));
</script>

<g data-odds={stake === null ? null : oddsLine(stake)}>
  <Lever {gel} {onchoose} odds={stake === null ? null : leverOdds(stake)} />
</g>
<Tag label={tag} {gel} />
<Title lines={[ask.title]} sub={ask.sub} />
