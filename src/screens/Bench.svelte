<script lang="ts">
  // The bench: every shared piece of the studio look, on four boards (?bench=a to d). Preview and
  // dev builds only. A piece is looked at here beside the mock-up before a screen uses it (G-05).
  import Apron from '../components/stage/Apron.svelte';
  import Beam from '../components/stage/Beam.svelte';
  import BigLamp from '../components/stage/BigLamp.svelte';
  import Boards from '../components/stage/Boards.svelte';
  import BulbBar from '../components/stage/BulbBar.svelte';
  import Button from '../components/stage/Button.svelte';
  import Call from '../components/stage/Call.svelte';
  import Curtains from '../components/stage/Curtains.svelte';
  import Dots from '../components/stage/Dots.svelte';
  import FlapNumber from '../components/stage/FlapNumber.svelte';
  import Heads from '../components/stage/Heads.svelte';
  import House from '../components/stage/House.svelte';
  import Knob from '../components/stage/Knob.svelte';
  import Lever from '../components/stage/Lever.svelte';
  import Lens from '../components/stage/Lens.svelte';
  import NextButton from '../components/stage/NextButton.svelte';
  import Rail from '../components/stage/Rail.svelte';
  import Score from '../components/stage/Score.svelte';
  import Shade from '../components/stage/Shade.svelte';
  import Sign from '../components/stage/Sign.svelte';
  import Stage from '../components/stage/Stage.svelte';
  import Tag from '../components/stage/Tag.svelte';
  import Title from '../components/stage/Title.svelte';
  import TopStage from '../components/stage/TopStage.svelte';
  import TwoButtons from '../components/stage/TwoButtons.svelte';
  import Wash from '../components/stage/Wash.svelte';
  import { CX, type BulbKind } from '../lib/stage';

  let { board = 'a' }: { board?: string } = $props();
  let taps = $state(0);
  let choice = $state('');
  const mine = [3, 6, 10];
  const bar: BulbKind[] = CX.map((_, i) => (mine.includes(i) ? 'you' : 'off'));
  const numbers = CX.map((_, c) => 20 + c);
  const xs = [78, 195, 312];
  const ys = [196, 312, 428];
</script>

{#if board === 'e'}
  <Stage label="Bench: double or bank">
    <Lever gel="var(--count)" onchoose={(c) => (choice = c)} />
    <Tag label="COUNT" gel="var(--count)" />
    <Title lines={['Sure about 23?']} />
  </Stage>
{:else if board === 'b'}
  <Stage label="Bench: the rail and two buttons">
    <Wash gel="var(--count)" />
    <Tag label="COUNT" gel="var(--count)" />
    <Title lines={['The crowd says 27.']} sub="You said 23." subTone="you" size="s" />
    <TopStage />
    <Rail y={192} {numbers} you={23} crowd={27} />
    <House counts={[0, 1, 1, 2, 3, 5, 7, 8, 6, 4, 2, 1, 0]} seed={181} />
    <Shade y={540} />
    <TwoButtons y={606} a="Keep 23" b="Switch to 27" ona={() => taps++} onb={() => taps++} />
  </Stage>
{:else if board === 'c'}
  <Stage label="Bench: the wall of lamps">
    <rect width="390" height="720" style="fill:var(--stage-dark)" />
    {#each ys as y, j (j)}
      {#each xs as x, i (i)}
        <Lens {x} {y} gel="var(--repeat)" state={j * 3 + i === 1 ? 'on' : j * 3 + i === 5 ? 'you' : 'off'} />
      {/each}
    {/each}
    <Apron y={498} />
    <Heads rows={[[584, 1.6, 14], [626, 2.1, 10], [676, 2.7, 8], [722, 3.2, 6]]} rim="var(--repeat)" seed={171} />
    <Shade top={130} />
    <Tag label="REPEAT" gel="var(--repeat)" />
    <Title lines={['Watch.']} size="l" />
  </Stage>
{:else if board === 'd'}
  <Stage label="Bench: the stage, lamps, flaps and the sign">
    <Boards gel="var(--count)" hz={170} front={412} />
    <BigLamp x={98} y={250} state="on" />
    <BigLamp x={195} y={250} state="cur" />
    <BigLamp x={292} y={250} state="off" />
    <Curtains w={40} y2={412} />
    <Sign y={60} h={70}><text x="195" y="108" class="t-title word mid">FIELDCARD</text></Sign>
    <Apron y={412} sill />
    <FlapNumber cx={195} y={440} value={23} window />
    <Knob x={70} y={480} />
    <Dots x={320} y={484} text="GO 2 OF 3" size="m" />
    <Call text="Tap to stop" y={590} />
    <Button y={630} label="Lock in 23" onclick={() => taps++} />
  </Stage>
{:else}
  <Stage label="Bench: the house and the bulb bar">
    <Tag label="STOP" gel="var(--stop)" />
    <Title lines={['The middle', 'was crowded.']} sub="Peekers scored 41 today. The rest, 55." />
    <TopStage />
    {#each mine as c (c)}<Dots x={CX[c]} y={178} text={[88, 12, 90][mine.indexOf(c)]} size="l" paint="var(--you)" />{/each}
    <BulbBar y={204} states={bar} />
    <House counts={[5, 3, 1, 1, 2, 4, 7, 6, 3, 1, 0, 3, 5]} you={mine} seed={142} />
    <Beam x={CX[3]} />
    <Shade y={560} />
    <Score value={63} caption="OF 100" />
    <NextButton onclick={() => taps++} />
  </Stage>
{/if}
<output hidden data-taps={taps} data-choice={choice}></output>
