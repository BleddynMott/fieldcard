<script lang="ts">
  // The graph read (G-14): one form a day, by card number: Draw, Select or Adjust. All three read
  // the same pile, where everyone stopped on plain Stop against its notch, and the house is the
  // graph (G-04 ruling 35). Each form is its own component in components/read/; this file picks
  // the form, stores the result once, and shows a test what was stored. Scores come from
  // lib/rules/ only.
  import Adjust from '../components/read/Adjust.svelte';
  import Draw from '../components/read/Draw.svelte';
  import Select from '../components/read/Select.svelte';
  import Button from '../components/stage/Button.svelte';
  import Stage from '../components/stage/Stage.svelte';
  import Tag from '../components/stage/Tag.svelte';
  import Title from '../components/stage/Title.svelte';
  import { stepResult, type StepId, type StepResult } from '../lib/rules/for-day';
  import { readSetup } from '../lib/rules/for-read';

  let { card, onstart, onresult, onnext }: { card: number; results: Partial<Record<StepId, StepResult>>; onstart: () => void; onresult: (r: StepResult) => void; onnext: () => void } = $props();

  const setup = $derived(readSetup(card));
  let started = false;
  let stored = $state<StepResult | null>(null);

  /** Play begins at the first touch (ruling 96). */
  function start() {
    if (started) return;
    started = true;
    onstart();
  }

  /** Stores the step once and gives back the points as stored, for the reveal to show. */
  function finish(points: number, play: unknown): number {
    if (stored) return stored.hunch;
    start();
    const r = stepResult('read', points, { play });
    stored = r;
    onresult(r);
    return r.hunch;
  }

  function none() {
    finish(0, { form: 'none' });
    onnext();
  }
</script>

{#if !setup}
  <Stage label="The graph read: no crowd today">
    <Tag label="STOP" gel="var(--stop)" />
    <Title lines={['No crowd yet.']} sub="Nothing to read today." />
    <Button y={630} label="Next" onclick={none} id="next" />
  </Stage>
{:else if setup.form === 'draw'}
  <Draw {card} {setup} onstart={start} onfinish={finish} {onnext} />
{:else if setup.form === 'select'}
  <Select {card} {setup} onstart={start} onfinish={finish} {onnext} />
{:else}
  <Adjust {card} {setup} onstart={start} onfinish={finish} {onnext} />
{/if}
<output hidden data-read={setup?.form ?? 'none'} data-state={stored ? 'reveal' : 'play'} data-points={stored ? stored.hunch : ''} data-play={stored ? JSON.stringify(stored.play) : ''}></output>
