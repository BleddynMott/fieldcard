<script lang="ts">
  // STUB (G-06): Hide And Seek is not built in the look yet. It keeps the card playable end to end:
  // one tap stores a middling result and moves on. Its own task replaces this whole file.
  import Button from '../components/stage/Button.svelte';
  import Stage from '../components/stage/Stage.svelte';
  import Tag from '../components/stage/Tag.svelte';
  import Title from '../components/stage/Title.svelte';
  import { stepResult, type StepId, type StepResult } from '../lib/rules/for-day';

  let { onstart, onresult, onnext }: { card: number; results: Partial<Record<StepId, StepResult>>; onstart: () => void; onresult: (r: StepResult) => void; onnext: () => void } = $props();

  function skip() {
    onstart();
    onresult(stepResult('hideseek', 50, { play: { stub: true } }));
    onnext();
  }
</script>

<Stage label="Hide And Seek: not built yet">
  <Tag label="HIDE AND SEEK" gel="var(--hide)" />
  <Title lines={['Not built yet.']} sub="This game is still in the workshop." />
  <Button y={630} label="Skip it" onclick={skip} id="skip" />
</Stage>
