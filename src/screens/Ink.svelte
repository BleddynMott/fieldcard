<script lang="ts">
  // INK, the Stroop game (G-20 part F; design/directions/stroop-g19.html, P1 with G1 to G3 by
  // card; its look G-22 I1 and J2). A colour word on a pale board hung on chains, painted in an
  // ink that names it or another: tap the lamp of the ink, not the word. Twelve words, the next on
  // as the finger lands; the board turns over for the guess and the reveal. Then one guess about
  // the test 100, before your own result. Since G-24 (his G1) every card asks G3, how many got all
  // twelve right (Find's dial); G1 (how much slower on a clash, a dial) and G2 (a drawing of their
  // time a clashing word) stay drawable here for config's forms. It opens on its card over the
  // closed curtains (X1, 7a). Every number comes from lib/rules/for-ink.ts: this file only asks and shows.
  import { onDestroy } from 'svelte';
  import { click } from '../lib/click';
  import Dial from '../components/find/Dial.svelte';
  import Draw from '../components/read/Draw.svelte';
  import InkBoard from '../components/ink/Board.svelte';
  import InkLamps from '../components/ink/Lamps.svelte';
  import InkBackdrop from '../components/ink/Backdrop.svelte';
  import InkBoardBack from '../components/ink/BoardBack.svelte';
  import InkDefs from '../components/ink/Defs.svelte';
  import InkHood from '../components/ink/Hood.svelte';
  import InkRig from '../components/ink/Rig.svelte';
  import InkWings from '../components/ink/Wings.svelte';
  import Button from '../components/stage/Button.svelte';
  import FlapNumber from '../components/stage/FlapNumber.svelte';
  import NextButton from '../components/stage/NextButton.svelte';
  import Shade from '../components/stage/Shade.svelte';
  import Stage from '../components/stage/Stage.svelte';
  import Tag from '../components/stage/Tag.svelte';
  import Title from '../components/stage/Title.svelte';
  import Footlights from '../components/understood/Footlights.svelte';
  import CurtainCard from '../components/understood/CurtainCard.svelte';
  import Score from '../components/stage/Score.svelte';
  import { PLAIN_CAPTION, type StepId, type StepResult } from '../lib/rules/for-day';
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

  let keyed = false; // the card's Ready came from a keyboard: the first lamp takes the focus (review 1)
  function ready(byKey = false) {
    if (phase !== 'ready') return;
    keyed = byKey;
    // marked started before any word shows, so a reload cannot buy a second look
    onstart();
    phase = 'play';
    show();
    if (keyed) requestAnimationFrame(() => document.querySelector<SVGGElement>('[data-btn=ink-0]')?.focus({ preventScroll: true }));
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
  // the dial's ends, by guess
  // G-24: the all-twelve dial runs from none of the test 100 to all of them
  const ends = $derived(form === 'slower' ? ['SAME SPEED', `${P.slowerMax}% SLOWER`] : ['NONE', 'ALL 100']);
  // the dial's marks and the reveal's words come from the rules (review 36)
  const dialForm = $derived(form === 'slower' ? 'slower' : 'all');
  const truthDial = $derived(out && typeof out.guess.truth === 'number' ? dialOf(dialForm, out.guess.truth) : null);
  const ownDial = $derived(out && form === 'slower' && out.tally.slower !== null ? dialOf('slower', out.tally.slower) : null);
  const saidDial = $derived(said && said.form !== 'draw' ? dialOf(said.form, said.value) : null);
  const words = $derived(out && said && said.form !== 'draw' ? inkRevealWords(said.form, typeof out.guess.truth === 'number' ? out.guess.truth : null, said.value, out.tally) : null);
  const title = $derived.by(() => {
    if (!out) return [''];
    // G-24 7c (his pick): your taps, then your guess against the truth, two short lines
    if (said?.form === 'all' && typeof out.guess.truth === 'number') return [`${out.tally.right} of ${day.words.length} right.`, `Said ${said.value}, was ${out.guess.truth}.`];
    if (words) return words.title;
    const t = out.guess.truth;
    return t === null || !Array.isArray(t) ? ['Nobody played.'] : inkDrawFact(t);
  });
  const example = $derived(inkExample(day));
  const asks = { slower: 'How much did a clash slow everyone?', all: 'How many of the test 100 got all twelve right?', draw: 'Draw everyone’s time a clashing word.' } as const;
  // G-23 B18, B19: the question alone
  // G-24 G1 (his pick): the only guess on the card is all twelve, asked of the test 100
  const askLines = { slower: ['How much did a clash', 'slow everyone?'], all: ['How many of the test 100', 'got all 12 right?'], draw: [] } as Record<string, string[]>;
  const askSubs = { slower: '', all: '', draw: '' } as Record<string, string>;
  const word = $derived(day.words[Math.min(k, day.words.length - 1)]);
  const pile = $derived(form === 'draw' ? inkPile(card) : null);
  // J2's geometry (G-22): the board's back and the dial set into it. The guess keeps its dial where
  // it was (cy 452, r 150), so the needle is pushed where the finger learned it; the board grows to
  // hold it and the FlapNumber under it. The reveal's dial sits a little lower, as drawn.
  const back = $derived.by(() =>
    phase === 'reveal'
      ? { x1: 26, y1: 300, x2: 364, y2: 524, hz: 470, front: 528, cy: 478, r: 128, chains: [[96, 230, 72, 296], [294, 230, 318, 296]] as [number, number, number, number][] }
      : { x1: 20, y1: 266, x2: 370, y2: 586, hz: 540, front: 596, cy: 452, r: 150, chains: [[96, 230, 80, 262], [294, 230, 310, 262]] as [number, number, number, number][] },
  );
  const label = $derived({ ready: 'INK: get ready', play: `INK: word ${k + 1} of ${day.words.length}, tap its ink`, guess: `INK: ${asks[form]}`, reveal: 'INK: the test 100, and you' }[phase]);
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
    aria="The seats: drag across them to draw everyone's time a clashing word, quick to slow"
    name="INK"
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
      <InkDefs />
      <rect width="390" height="720" style="fill:var(--stage-dark)" />
      {#if phase === 'ready' || phase === 'play'}
        <!-- I1 (G-22): the board hung on chains from a batten, one hood lighting it from above,
             its light falling over the board to the boards -->
        <InkBackdrop hz={398} front={452} wash={0.22} />
        <path d="M178 70 H212 L360 452 H30Z" fill="url(#fc-ink-cone)" opacity=".55" />
        <ellipse cx="195" cy="250" rx="200" ry="150" opacity=".2" filter="url(#fc-blur14)" style:fill={gel} />
        <ellipse cx="195" cy="430" rx="170" ry="22" opacity=".45" filter="url(#fc-blur14)" style:fill={gel} />
        <InkRig batten={96} chains={[[88, 98, 60, 146], [302, 98, 330, 146]]} />
        <!-- the opening shows an example, RED in blue ink, never the day's first word: no word is
             seen before its clock starts -->
        <InkBoard word={phase === 'ready' ? example.word : word.word} ink={phase === 'ready' ? example.ink : word.ink} dim={phase === 'ready'} at={phase === 'play' ? k : null} of={day.words.length} />
        <InkHood x={195} y={76} />
        <InkWings y2={452} />
        <Footlights y={444} {results} at="ink" />
        <InkLamps y={538} {lit} flash={taps.length} ontap={phase === 'play' ? tap : undefined} />
        <Shade y={596} />
        {#if phase === 'play'}
          <Tag label="INK" {gel} />
          <!-- G-24: the card said it; while you play, a reminder of four words at most -->
          <text x="195" y="652" class="t-body line cream mid" data-line>Colour, not word.</text>
        {/if}
      {:else}
        <!-- J2 (G-22): the same board turned over on its pivots, the guess's dial set into its
             plank back, under the same hood -->
        <InkBackdrop top={218} hz={back.hz} front={back.front} wash={0.18} />
        <path d="M178 226 H212 L370 {back.front} H20Z" fill="url(#fc-ink-cone)" opacity=".45" />
        <ellipse cx="195" cy={back.front - 18} rx="170" ry="18" opacity=".45" filter="url(#fc-blur14)" style:fill={gel} />
        <InkRig batten={228} chains={back.chains} />
        <InkBoardBack x1={back.x1} y1={back.y1} x2={back.x2} y2={back.y2} />
        <Dial
          cx={195}
          cy={back.cy}
          r={back.r}
          at={phase === 'reveal' && saidDial !== null ? saidDial : dial}
          crowd={phase === 'reveal' ? truthDial : null}
          own={phase === 'reveal' ? ownDial : null}
          onpush={phase === 'guess' ? push : undefined}
          label={asks[form]}
          valuetext={form === 'slower' ? `${pct}% slower` : `${dial} in 100`}
        />
        <text x={195 - back.r - 20} y={back.cy + 36} class="t-dots dots-xs cap" style="fill:var(--mute)">{ends[0]}</text>
        <text x={195 + back.r + 20} y={back.cy + 36} text-anchor="end" class="t-dots dots-xs cap" style="fill:var(--cream)">{ends[1]}</text>
        <InkWings y2={back.front} w={18} top={218} />
        <InkHood x={195} y={238} s={0.85} />
        <rect x="0" y="208" width="390" height="10" style="fill:var(--socket)" />
        <rect x="0" y="208" width="390" height="2.4" fill="url(#fc-brass)" />
        <rect x="0" y="216" width="390" height="2" opacity=".6" style="fill:var(--brass-deep)" />
        <Footlights y={208} {results} at="ink" />
        <Tag label="INK" {gel} />
        {#if phase === 'guess'}
          <Title lines={askLines[form]} sub={askSubs[form]} />
        {:else}
          <!-- G-23 B20: the crowd's fact alone; your guess is on the dial as SAID -->
          <Title lines={title} />
        {/if}
        {#if phase === 'guess'}
          <FlapNumber cx={195} y={500} value={form === 'slower' ? pct : dial} w={60} h={66} digits={2} window step="clock" />
          <Shade y={596} />
          <Button y={634} label={!moved ? 'Push the needle' : form === 'slower' ? `${pct}% slower` : `${dial} in 100`} disabled={!moved} onclick={lock} id="lock" />
        {:else}
          <Shade y={560} />
          {@render result()}
        {/if}
      {/if}
    </g>
    {#if phase === 'ready'}
      <!-- G-24 X1 and 7a: the card over the closed curtains; the example is RED in blue, its lamp lit -->
      <CurtainCard step="ink" lines={['Tap the colour you see,', 'not the word.']} onready={ready}>
        {#snippet picture()}
          <g transform="translate(39 76) scale(.8)" data-example><InkBoard word={example.word} ink={example.ink} dim={false} at={null} of={day.words.length} /></g>
          <g transform="translate(39 -22) scale(.8)"><InkLamps y={538} lit={example.ink} flash={1} /></g>
        {/snippet}
      </CurtainCard>
    {/if}
  </Stage>
{/if}

{#snippet result()}
  <g class="lamp-on">
    <!-- G-23: INK pays one number, 0 to 100, like every game (ruling 241) -->
    <Score value={points} caption={PLAIN_CAPTION} better />
    <NextButton onclick={onnext} />
  </g>
{/snippet}
<output hidden data-ink-state={phase} data-form={form} data-word={phase === "play" ? k : ""} data-taps={JSON.stringify(taps)} data-result={out ? JSON.stringify(out.result) : ""}></output>
