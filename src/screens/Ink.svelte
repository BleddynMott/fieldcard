<script lang="ts">
  // INK, the Stroop game (G-20 part F; design/directions/stroop-g19.html, P1 with G1 to G3 by
  // card). A colour word on a pale board, painted in an ink that names it or another: tap the
  // lamp of the ink, not the word. Twelve words, the next on as the finger lands. Then one guess
  // about everyone, before your own result: G1 how much slower everyone was on a clash (a dial),
  // G2 a drawing of everyone's time a clashing word (the read's Draw), G3 how many got all twelve
  // right (Find's dial). The reveal is on the guess's own picture: everyone's answer, your guess,
  // your own number, and your result in H2's form. Every number comes from lib/rules/for-ink.ts:
  // this file only asks and shows.
  import { onDestroy } from 'svelte';
  import { click } from '../lib/click';
  import Dial from '../components/find/Dial.svelte';
  import Draw from '../components/read/Draw.svelte';
  import InkBoard from '../components/ink/Board.svelte';
  import InkLamps from '../components/ink/Lamps.svelte';
  import Button from '../components/stage/Button.svelte';
  import FlapNumber from '../components/stage/FlapNumber.svelte';
  import NextButton from '../components/stage/NextButton.svelte';
  import Shade from '../components/stage/Shade.svelte';
  import Stage from '../components/stage/Stage.svelte';
  import Tag from '../components/stage/Tag.svelte';
  import Title from '../components/stage/Title.svelte';
  import Footlights from '../components/understood/Footlights.svelte';
  import Opening from '../components/understood/Opening.svelte';
  import Result from '../components/understood/Result.svelte';
  import { stepBetter, type StepId, type StepResult } from '../lib/rules/for-day';
  import { dialOf, inkAxis, inkCard, inkColumn, inkDrawFact, inkExample, inkForm, inkGuessScore, inkRevealWords, inkOutcome, inkParams, inkPile, type InkGuess, type InkOutcome, type InkTap } from '../lib/rules/for-ink';
  import type { DrawScore } from '../lib/rules/for-read';
  import type { StrokePoint } from '../lib/rules/read';

  let { card, results, onstart, onresult, onnext }: { card: number; results: Partial<Record<StepId, StepResult>>; onstart: () => void; onresult: (r: StepResult) => void; onnext: () => void } = $props();

  const gel = 'var(--ink)';
  const P = inkParams();
  const day = $derived(inkCard(card));
  const form = $derived(inkForm(card));

  type Phase = 'ready' | 'play' | 'guess' | 'reveal';
  let phase: Phase = $state('ready');
  let k = $state(0); // the word on the board now
  let taps: InkTap[] = $state([]);
  let lit = $state(-1); // the lamp your finger is on
  let shownAt = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  onDestroy(() => clearTimeout(timer));

  // the guess on a dial: 0 to 100 of the dial (G1: 0 to slowerMax % slower)
  let dial = $state(50);
  let moved = $state(false);
  let out = $state<InkOutcome | null>(null);
  let said = $state<InkGuess | null>(null);

  function ready() {
    if (phase !== 'ready') return;
    // marked started before any word shows, so a reload cannot buy a second look
    onstart();
    phase = 'play';
    show();
  }

  /** A word goes up: its clock starts when it is painted, and it runs out after the day's wordMs. */
  function show() {
    shownAt = performance.now();
    requestAnimationFrame(() => {
      if (phase === 'play') shownAt = Math.max(shownAt, performance.now() - 1);
    });
    clearTimeout(timer);
    const at = k;
    timer = setTimeout(() => {
      if (phase === 'play' && k === at) answer(null, day.wordMs);
    }, day.wordMs);
  }

  function answer(ink: number | null, ms: number) {
    if (phase !== 'play') return;
    clearTimeout(timer);
    taps = [...taps, { ink, ms: Math.max(0, Math.round(ms)) }];
    if (taps.length >= day.words.length) {
      phase = 'guess';
      return;
    }
    k += 1;
    show();
  }

  /** A lamp, as the finger lands: the answer and the next word at once (P1). */
  function tap(i: number, stamp: number) {
    if (phase !== 'play') return;
    const now = performance.now();
    const at = stamp > shownAt && stamp <= now ? stamp : now;
    click(i === day.words[k].ink ? 'right' : 'wrong'); // the answer is known at once: bell or buzzer, on the tap itself (G-21 W3)
    lit = i;
    answer(i, at - shownAt);
  }

  const pct = $derived(Math.round((dial * P.slowerMax) / 100));
  function push(v: number) {
    if (phase !== 'guess') return;
    moved = true;
    dial = v;
  }
  function lock() {
    if (phase !== 'guess' || !moved) return;
    // a G2 day with nobody to draw (an empty field) is shown the dial and pays no Hunch (review 11)
    if (form === 'draw') finish({ form: 'draw', stroke: [] });
    else finish(form === 'slower' ? { form: 'slower', value: pct } : { form: 'all', value: dial });
  }
  /** G2's drawing, scored by the rules as Draw shows it: your shares, everyone's average, the
   *  overlap (INK's Hunch). null for a stroke too short to read: Done stays shut. */
  function drawScore(stroke: StrokePoint[]): DrawScore | null {
    const g = inkGuessScore(card, { form: 'draw', stroke });
    if (!g?.mine) return null;
    return { mine: g.mine, average: g.average ?? null, score: g.hunch, crowdScore: g.crowdPoints ?? null, crowdPoints: g.crowdPoints ?? null, badge: false };
  }
  function finish(g: InkGuess): number | null {
    if (out) return out.result.hands + out.result.hunch;
    const o = inkOutcome(card, taps, g);
    if (!o) return null;
    out = o;
    said = g;
    onresult(o.result);
    phase = 'reveal';
    return o.result.hands + o.result.hunch;
  }

  const points = $derived(out ? out.result.hands + out.result.hunch : 0);
  const better = $derived(out ? stepBetter(card, 'ink', points) : 0);
  // the dial's ends, by guess
  const ends = $derived(form === 'slower' ? ['SAME SPEED', `${P.slowerMax}% SLOWER`] : ['NOBODY', 'EVERYONE']);
  // the dial's marks and the reveal's words come from the rules (review 36)
  const dialForm = $derived(form === 'slower' ? 'slower' : 'all');
  const truthDial = $derived(out && typeof out.guess.truth === 'number' ? dialOf(dialForm, out.guess.truth) : null);
  const ownDial = $derived(out && form === 'slower' && out.tally.slower !== null ? dialOf('slower', out.tally.slower) : null);
  const saidDial = $derived(said && said.form !== 'draw' ? dialOf(said.form, said.value) : null);
  const words = $derived(out && said && said.form !== 'draw' ? inkRevealWords(said.form, typeof out.guess.truth === 'number' ? out.guess.truth : null, said.value, out.tally) : null);
  const title = $derived.by(() => {
    if (!out) return [''];
    if (words) return words.title;
    const t = out.guess.truth;
    return t === null || !Array.isArray(t) ? ['Nobody played.'] : inkDrawFact(t);
  });
  const mine = $derived.by(() => {
    if (!out) return '';
    if (words) return words.mine;
    return out.tally.clashMs === null ? 'You got no clash right.' : `Yours: ${(out.tally.clashMs / 1000).toFixed(2)} s a clash.`;
  });
  const example = $derived(inkExample(day));
  const asks = { slower: 'How much slower was everyone on a clash?', all: 'How many got all twelve right?', draw: 'Draw everyone’s time a clashing word.' } as const;
  const askLines = { slower: ['How much slower', 'was everyone?'], all: ['How many got', 'all twelve right?'], draw: [] } as Record<string, string[]>;
  const askSubs = { slower: 'On a clashing word, than a matching one.', all: 'Of everyone who played today.', draw: '' } as Record<string, string>;
  const word = $derived(day.words[Math.min(k, day.words.length - 1)]);
  const pile = $derived(form === 'draw' ? inkPile(card) : null);
  const label = $derived({ ready: 'INK: get ready', play: `INK: word ${k + 1} of ${day.words.length}, tap its ink`, guess: `INK: ${asks[form]}`, reveal: 'INK: everyone, and you' }[phase]);
</script>

{#if (phase === 'guess' || phase === 'reveal') && form === 'draw' && pile}
  <Draw
    {card}
    setup={{ form: 'draw', pile }}
    tag="INK"
    {gel}
    axis={inkAxis()}
    axisLabel="SECONDS A CLASHING WORD"
    ask={['Draw everyone’s', 'time a clash.']}
    askSub="Quick on the left. Deeper is more people."
    fact={title}
    factSub={mine}
    aria="The seats: drag across them to draw everyone's time a clashing word, quick to slow"
    name="INK"
    sim
    you={out?.tally.clashMs != null ? inkColumn(out.tally.clashMs) : null}
    scorer={drawScore}
    onfinish={(_, play) => finish({ form: 'draw', stroke: play.stroke })}
    onstart={() => {}}
    {onnext}
    {result}
  />
{:else}
  <Stage {label}>
    <g data-ink={phase} data-form={form}>
      <rect width="390" height="720" style="fill:var(--stage-dark)" />
      <ellipse cx="195" cy="250" rx="260" ry="190" opacity=".16" filter="url(#fc-blur14)" style:fill={gel} />
      {#if phase === 'ready' || phase === 'play'}
        <!-- the opening shows an example, RED in blue ink, never the day's first word: no word is
             seen before its clock starts -->
        <InkBoard word={phase === 'ready' ? example.word : word.word} ink={phase === 'ready' ? example.ink : word.ink} dim={phase === 'ready'} at={phase === 'play' ? k : null} of={day.words.length} />
        <Footlights y={444} {results} at="ink" />
        <InkLamps y={530} {lit} flash={taps.length} ontap={phase === 'play' ? tap : undefined} />
        <Shade y={590} />
        {#if phase === 'ready'}
          <Opening step="ink" line="Tap the ink, not the word." y={614} />
          <Button y={630} label="Ready" onclick={ready} id="ready" />
        {:else}
          <Tag label="INK" {gel} />
          <text x="195" y="640" class="t-body line cream mid" data-line>Tap the ink, not the word.</text>
        {/if}
      {:else}
        <Tag label="INK" {gel} />
        {#if phase === 'guess'}
          <Title lines={askLines[form]} sub={askSubs[form]} />
        {:else}
          <Title lines={title} sub={mine} subTone="you" />
          <!-- everyone's answer is the simulated crowd's, said by it (review 9) -->
          <text x="24" y="162" class="t-dots dots-xs cap" style="fill:var(--crowd)" data-sim>SIMULATED CROWD</text>
        {/if}
        <Footlights y={208} {results} at="ink" />
        <Dial
          cx={195}
          cy={phase === 'reveal' ? 470 : 452}
          r={phase === 'reveal' ? 128 : 150}
          at={phase === 'reveal' && saidDial !== null ? saidDial : dial}
          crowd={phase === 'reveal' ? truthDial : null}
          own={phase === 'reveal' ? ownDial : null}
          onpush={phase === 'guess' ? push : undefined}
          label={asks[form]}
          valuetext={form === 'slower' ? `${pct}% slower` : `${dial} in 100`}
        />
        <text x={195 - (phase === 'reveal' ? 128 : 150) - 20} y={(phase === 'reveal' ? 470 : 452) + 36} class="t-dots dots-xs cap" style="fill:var(--mute)">{ends[0]}</text>
        <text x={195 + (phase === 'reveal' ? 128 : 150) + 20} y={(phase === 'reveal' ? 470 : 452) + 36} text-anchor="end" class="t-dots dots-xs cap" style="fill:var(--cream)">{ends[1]}</text>
        {#if phase === 'guess'}
          <FlapNumber cx={195} y={500} value={form === 'slower' ? pct : dial} w={60} h={66} digits={2} window />
          <Shade y={596} />
          <Button y={634} label={!moved ? 'Push the needle' : form === 'slower' ? `${pct}% slower` : `${dial} in 100`} disabled={!moved} onclick={lock} id="lock" />
        {:else}
          <Shade y={560} />
          {@render result()}
        {/if}
      {/if}
    </g>
  </Stage>
{/if}

{#snippet result()}
  <g class="lamp-on">
    <!-- INK pays 0 to 200: say what the points are made of (review 10) -->
    <text x="30" y="566" class="t-dots dots-xs cap" style="fill:var(--you-dim)" data-ink-split>HANDS {out?.result.hands ?? 0} · HUNCH {out?.result.hunch ?? 0}</text>
    <Result {points} {better} />
    <NextButton onclick={onnext} />
  </g>
{/snippet}
<output hidden data-ink-state={phase} data-form={form} data-word={phase === "play" ? k : ""} data-taps={JSON.stringify(taps)} data-result={out ? JSON.stringify(out.result) : ""}></output>
