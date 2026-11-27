<script lang="ts">
  // STUB (G-06): the scorecard is not built in the look yet. It shows the day's stored numbers
  // plainly so the card can be finished. Its own task replaces this whole file.
  import Button from '../components/stage/Button.svelte';
  import Dots from '../components/stage/Dots.svelte';
  import Score from '../components/stage/Score.svelte';
  import Stage from '../components/stage/Stage.svelte';
  import Title from '../components/stage/Title.svelte';
  import type { DayRecord, StepId, StepResult } from '../lib/rules/for-day';

  let { day, preview = false, onagain }: { card: number; day: DayRecord; results: Partial<Record<StepId, StepResult>>; streakDays?: number; preview?: boolean; onagain?: () => void } = $props();
</script>

<Stage label="Scorecard: not built yet">
  <Title lines={['Card done.']} sub={`Better than ${day.better} in 100 today.`} />
  <Dots x={24} y={170} anchor="start" text={`HANDS ${day.score.hands} · HUNCH ${day.score.hunch}`} size="s" />
  <Score value={day.score.points} caption="POINTS TODAY" y={320} />
  {#if preview}<Button y={630} label="Play again" onclick={onagain} id="again" />{/if}
</Stage>
