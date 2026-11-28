<svelte:options namespace="svg" />

<script lang="ts">
  // Double or bank as every step asks it (G-17 ruling 125): the shared lever at its own size and
  // place, the step's tag, and one question with one line saying what "right" means. Count, Pair,
  // Sort and Hide and Seek all draw this and nothing else on their lever state, on whichever of
  // them config/screens.json puts on the lever (one a day since G-18: Count, then Sort, ruling 163).
  import Lever from '../stage/Lever.svelte';
  import Tag from '../stage/Tag.svelte';
  import Title from '../stage/Title.svelte';
  import type { DareChoice } from '../../lib/rules/dare';

  let { tag, gel, onchoose }: { tag: string; gel: string; onchoose: (c: DareChoice) => void } = $props();
</script>

<Lever {gel} {onchoose} />
<Tag label={tag} {gel} />
<Title lines={['Sure of 50?']} sub="Right is a score of 50 or more." />
