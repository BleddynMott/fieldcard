<script lang="ts">
  // Repeat (picked screens 8a, 8b and 9; G-04 ruling 33): a wall of nine stage lamps. Watch the
  // pattern blaze in Repeat's green, then press it back; your presses are yellow. After each round
  // you clear, bank what you hold or go on for more; a miss loses it. The pattern and its timings
  // are the signed game (lib/events/repeat.ts, config/games.json); every number shown is from
  // lib/rules/for-repeat.ts, on repeatScore. Rulings 40 to 49 in tasks/G-09-repeat.md.
  // G-24 B2 (3a, ruling 272): it opens on its card over the closed curtains, the wall drawn behind
  // them; once open, only the calls Watch. and Your turn. (ruling 288).
  import { tick } from 'svelte';
  import { click } from '../lib/click';
  import Apron from '../components/stage/Apron.svelte';
  import Bulb from '../components/stage/Bulb.svelte';
  import FlapNumber from '../components/stage/FlapNumber.svelte';
  import Footlights from '../components/understood/Footlights.svelte';
  import CurtainCard from '../components/understood/CurtainCard.svelte';
  import Heads from '../components/stage/Heads.svelte';
  import House from '../components/stage/House.svelte';
  import Lens from '../components/stage/Lens.svelte';
  import NextButton from '../components/stage/NextButton.svelte';
  import Score from '../components/stage/Score.svelte';
  import Shade from '../components/stage/Shade.svelte';
  import Stage from '../components/stage/Stage.svelte';
  import Tag from '../components/stage/Tag.svelte';
  import Title from '../components/stage/Title.svelte';
  import TwoButtons from '../components/stage/TwoButtons.svelte';
  import { repeatParams } from '../lib/config';
  import { generateRepeat, roundLengths } from '../lib/events/repeat';
  import { pressOrClick } from '../lib/press';
  import { PLAIN_CAPTION, stepResult, type StepId, type StepResult } from '../lib/rules/for-day';
  import { repeatEnd, repeatOffer, type RepeatEnd } from '../lib/rules/for-repeat';
  import type { RepeatOutcome } from '../lib/rules/dare';
  import { CX10 } from '../lib/stage';
  import { tokenMs } from '../lib/tokens';

  let { card, results, onstart, onresult, onnext }: { card: number; results: Partial<Record<StepId, StepResult>>; onstart: () => void; onresult: (r: StepResult) => void; onnext: () => void } = $props();

  const gel = 'var(--repeat)';
  const p = repeatParams();
  const lengths = roundLengths(p);
  const game = $derived(generateRepeat(card));
  const input = pressOrClick();

  // where the nine lamps hang, and the heads in the pit under them
  const xs = [78, 195, 312];
  const ys = [196, 312, 428];
  const lamps = ys.flatMap((y, j) => xs.map((x, i) => ({ x, y, cell: j * 3 + i })));
  const pit: [number, number, number][] = [
    [584, 1.6, 14],
    [626, 2.1, 10],
    [676, 2.7, 8],
    [722, 3.2, 6],
  ];

  // ready: before play. watch: the pattern plays. turn: you press it back. pause: a round has
  // just ended (after a miss or round 4 the result is already stored: G-19 part D). bank: bank or
  // go on. end: the game is over and its result shows.
  type Phase = 'ready' | 'watch' | 'turn' | 'pause' | 'bank' | 'end';
  let phase = $state<Phase>('ready');
  let cleared = $state(0); // rounds cleared so far
  let shown = $state(0); // lamps of the pattern shown so far this round
  let tapped = $state(0); // right presses so far this round
  let lit = $state(-1); // the lamp the pattern is showing
  let pressed = $state(-1); // the lamp under your finger
  let said = $state('');
  let end: RepeatEnd | null = $state(null);
  let stored: StepResult | null = $state(null);
  const dares = { taken: 0, offered: 0, cameOff: 0 };
  let dared = false; // this round is one you chose to go on to
  let pressNo = 0;
  let pressedAt = 0;
  let turnAt = 0;
  let inputMs = 0; // time spent pressing, over every round: the old raw result's tie-break, kept for G-03
  let endAt = 0;

  const len = $derived(lengths[Math.min(cleared, lengths.length - 1)]);
  const offer = $derived(phase === 'bank' ? repeatOffer(card, cleared) : null);
  const blaze = $derived(pressed >= 0 ? pressed : lit);
  const blazeKind = $derived(pressed >= 0 ? 'you' : 'on');
  const light = $derived(pressed >= 0 ? 'var(--you)' : gel);
  const blazeX = $derived(blaze >= 0 ? xs[blaze % 3] : 0);
  const rim = $derived.by(() => {
    const on = blaze >= 0;
    const x0 = blazeX;
    const c = light;
    return (x: number) => (on && Math.abs(x - x0) < 170 ? c : 'var(--rim-off)');
  });
  const bulbs = $derived(Array.from({ length: len }, (_, i) => 195 + (i - (len - 1) / 2) * 26));

  let timers: ReturnType<typeof setTimeout>[] = [];
  const later = (fn: () => void, ms: number) => timers.push(setTimeout(fn, ms));
  $effect(() => () => timers.forEach(clearTimeout));

  let keyed = false; // Ready came from a keyboard: the first lamp takes the focus on your turn
  let root = $state<SVGGElement>();
  /** The curtains are open: the first pattern plays. */
  function begin(byKey = false) {
    if (phase !== 'ready') return;
    keyed = byKey;
    onstart();
    play();
  }

  /** Plays this round's pattern, one lamp at a time, then hands over to you. */
  function play() {
    phase = 'watch';
    shown = 0;
    tapped = 0;
    lit = -1;
    pressed = -1;
    const n = len;
    const each = game.flashMs + p.gapMs;
    for (let i = 0; i < n; i++) {
      later(() => {
        lit = game.sequence[i];
        shown = i + 1;
        said = `Lamp ${game.sequence[i] + 1}`; // announced, for players who cannot see the wall
      }, p.pauseBeforeMs + i * each);
      later(() => (lit = -1), p.pauseBeforeMs + i * each + game.flashMs);
    }
    later(() => {
      said = 'Your turn';
      phase = 'turn';
      turnAt = performance.now();
    }, p.pauseBeforeMs + n * each);
  }

  /** The result is decided and stored on the press that decides it (its sound with it: G-19
   *  part D); the end shows after the pause, so the last lamps stay lit. */
  function settle(outcome: RepeatOutcome, done = cleared) {
    const e = repeatEnd(card, done, outcome);
    const r = stepResult('repeat', e.points, { dares: { ...dares }, play: { cleared: e.cleared, clearedLen: e.clearedLen, outcome: e.outcome, timeMs: Math.round(inputMs) } });
    onresult(r);
    stored = r;
    end = e;
  }
  function show() {
    pressed = -1;
    endAt = performance.now();
    phase = 'end';
  }
  function finish(outcome: RepeatOutcome) {
    settle(outcome);
    show();
  }

  /** Next, but not from the second tap of a double tap on Bank, which lands where Next is drawn. */
  function next() {
    if (phase === 'end' && performance.now() - endAt >= tokenMs('--dur-step')) onnext();
  }

  function tap(cell: number) {
    if (phase !== 'turn') return;
    click('lamp'); // the lamp clicks on the press itself (G-19 part D)
    pressed = cell;
    pressedAt = performance.now();
    pressNo += 1;
    if (cell !== game.sequence[tapped]) {
      inputMs += performance.now() - turnAt;
      phase = 'pause';
      said = 'Missed';
      click('wrong'); // a wrong lamp is known at once (G-21 W3)
      settle('failed');
      later(show, tokenMs('--dur-step'));
      return;
    }
    tapped += 1;
    if (tapped < len) return;
    click('right'); // the whole run right (G-21 W3)
    inputMs += performance.now() - turnAt;
    // the round is counted when the pause ends, so its bulbs stay lit through it
    phase = 'pause';
    if (dared) dares.cameOff += 1;
    dared = false;
    if (cleared + 1 >= lengths.length) settle('finished', cleared + 1); // the last round: decided now
    later(() => {
      cleared += 1;
      if (cleared >= lengths.length) return show();
      dares.offered += 1;
      pressed = -1;
      said = 'Stop here, or one more?';
      phase = 'bank';
    }, tokenMs('--dur-step'));
  }

  /** The lamp goes dark when the finger lifts, but never sooner than a press can be seen. */
  function release() {
    const mine = pressNo;
    later(() => {
      if (pressNo === mine && phase !== 'end') pressed = -1;
    }, Math.max(0, tokenMs('--dur-press') - (performance.now() - pressedAt)));
  }

  function byKey(cell: number) {
    return (e: KeyboardEvent) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      if (e.repeat) return; // a held key is one press
      tap(cell);
      release();
    };
  }

  function bank() {
    if (phase !== 'bank') return;
    finish('banked');
  }

  function goOn() {
    if (phase !== 'bank') return;
    dares.taken += 1;
    dared = true;
    play();
  }

  // from a keyboard (Ready keyed), the focus follows the play: the first lamp on each of your
  // turns, Stop on the stop-or-more screen (as B1's games; review 1 of B2)
  $effect(() => {
    const want = phase === 'turn' ? '[data-btn=lamp-0]' : phase === 'bank' ? '[data-btn=a]' : null;
    if (keyed && want) tick().then(() => root?.querySelector<SVGGElement>(want)?.focus({ preventScroll: true }));
  });

  const label = $derived(phase === 'bank' ? 'Repeat: stop here, or one more?' : phase === 'end' ? 'Repeat: how it ended' : phase === 'watch' ? 'Repeat: watch' : phase === 'ready' ? 'Repeat' : 'Repeat: your turn');
  const flap = (n: number) => (String(n).length > 2 ? { w: 84, gap: 7 } : { w: 122, gap: 26 });
</script>

<p class="said" aria-live="assertive">{said}</p>

<Stage {label}>
  <g
    bind:this={root}
    data-repeat
    data-state={phase}
    data-round={Math.min(cleared + 1, lengths.length)}
    data-cleared={cleared}
    data-len={len}
    data-shown={shown}
    data-tapped={tapped}
    data-hold={offer?.hold}
    data-next={offer?.next}
    data-points={end?.points}
    data-result={stored ? JSON.stringify(stored) : undefined}
  >
    {#if phase === 'bank' || phase === 'end'}
      {@const value = offer ? offer.hold : (end?.points ?? 0)}
      {@const f = flap(value)}
      <rect width="390" height="720" style="fill:var(--stage-dark)" />
      <ellipse cx="195" cy="250" rx="240" ry="190" opacity=".12" filter="url(#fc-blur14)" style:fill={gel} />
      <Shade top={130} />
      <Tag label="REPEAT" {gel} />

      <!-- what you hold: one big number over the crowd -->
      <FlapNumber cx={195} y={148} {value} w={f.w} h={148} gap={f.gap} window run={end?.outcome !== 'failed'} />
      <ellipse cx="195" cy="330" rx="150" ry="16" opacity=".3" filter="url(#fc-blur6)" style="fill:var(--you)" />

      {#if offer}
        <!-- G-24 3b: the question in plain words; the numbers are on the buttons, and the seats show
             how many of the test 100 cleared the next round -->
        <Title lines={['Stop here,', 'or one more?']} />
        <House counts={offer.counts} xs={CX10} rows={4} y0={466} dy={40} seed={172} />
        <Footlights y={414} {results} at="repeat" />
        <Shade y={560} />
        <TwoButtons y={636} a={`Stop: ${offer.hold}`} b={`More: ${offer.next} or 0`} ona={bank} onb={goOn} />
      {:else if end && stored}
        <!-- G-24 3c: what you did, in lamps; the number says the rest -->
        <Title lines={end.outcome === 'failed' ? (end.cleared > 0 ? [`You repeated ${end.clearedLen},`, 'then missed.'] : ['Missed.']) : ['You repeated', `${end.clearedLen} lamp${end.clearedLen === 1 ? '' : 's'}.`]} />
        <House counts={end.counts} you={end.you} xs={CX10} rows={4} y0={466} dy={40} seed={172} rise />
        <Footlights y={414} {results} at="repeat" />
        <Shade y={560} />
        <!-- what the step paid at the left, Next at the right, as on every reveal (ruling 123) -->
        <Score value={stored.hands} caption={PLAIN_CAPTION} better />
        <NextButton onclick={next} />
      {/if}
    {:else}
      <rect width="390" height="720" style="fill:var(--stage-dark)" />
      <rect width="390" height="720" opacity=".05" style:fill={gel} />
      {#each ys as y (y)}
        <rect x="0" y={y - 5} width="390" height="10" style="fill:var(--hard)" />
        <rect x="0" y={y - 5} width="390" height="2" opacity=".06" style="fill:var(--white)" />
      {/each}
      {#each lamps as l (l.cell)}
        {#if l.cell !== blaze}<Lens x={l.x} y={l.y} {gel} />{/if}
      {/each}
      {#each lamps as l (l.cell)}
        {#if l.cell === blaze}<Lens x={l.x} y={l.y} {gel} state={blazeKind} />{/if}
      {/each}

      <!-- the stage front: a bulb for each lamp of this round's pattern -->
      <Apron y={498} />
      <rect x={bulbs[0] - 22} y="514" width={(len - 1) * 26 + 44} height="22" rx="11" class="socket" />
      {#each bulbs as x, i (i)}
        <Bulb {x} y={525} r={5} kind={phase === 'watch' ? (i < shown ? 'on' : 'off') : i < tapped ? 'you' : 'off'} />
      {/each}

      <!-- the lamp lights the house -->
      {#if blaze >= 0}<ellipse cx={blazeX} cy="640" rx="190" ry="80" opacity=".2" filter="url(#fc-blur14)" style:fill={light} />{/if}
      <Heads rows={pit} {rim} seed={171} />
      <Footlights y={490} {results} at="repeat" />
      <Shade top={130} />

      <!-- ruling 273: the tag from the first frame, behind the curtains too -->
      <Tag label="REPEAT" {gel} />
      {#if phase === 'ready'}
        <CurtainCard step="repeat" lines={['Watch the lamps light up,', 'then tap them in order.']} onready={begin}>
          {#snippet picture()}
            <!-- G-24 3a: three lamps of the wall, numbered in the order they light -->
            <g data-example transform="translate(0 40)">
              {#each [[95, 2], [195, 1], [295, 3]] as [x, k] (x)}
                <Lens {x} y={250} r={30} {gel} state={k === 1 ? 'on' : 'off'} />
                <text x={x} y={326} class="t-dots dots-m mid" style="fill:var(--amber)" data-order={k}>{k}</text>
              {/each}
            </g>
          {/snippet}
        </CurtainCard>
      {:else}
        <!-- ruling 288: the two calls stay: they say when to tap -->
        <text x="195" y="612" class="t-body line cream mid" data-call>{phase === 'watch' ? 'Watch.' : 'Your turn.'}</text>
        {#each lamps as l (l.cell)}
          <g
            class="hit"
            role="button"
            tabindex={phase === 'turn' ? 0 : -1}
            aria-label={`Lamp ${l.cell + 1}`}
            aria-disabled={phase !== 'turn'}
            data-btn={`lamp-${l.cell}`}
            onpointerdown={(e) => {
              e.preventDefault();
              input.press(() => tap(l.cell));
            }}
            onpointerup={release}
            onpointercancel={release}
            onpointerleave={release}
            onclick={() => input.click(() => (tap(l.cell), release()))}
            onkeydown={byKey(l.cell)}
          >
            <circle cx={l.x} cy={l.y} r="56" fill="transparent" />
          </g>
        {/each}
      {/if}
    {/if}
  </g>
</Stage>

<style>
  /* heard, not seen: each lamp of the pattern is announced */
  .said {
    position: absolute;
    width: var(--line-hair);
    height: var(--line-hair);
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  /* a keyboard's place on the wall: a white ring round the lamp (ruling 127) */
  .hit:focus-visible circle {
    stroke: var(--white);
    stroke-width: var(--line-truth);
  }
</style>
