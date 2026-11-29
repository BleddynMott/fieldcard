<script lang="ts">
  // Find yourself (picked screens m0 and m1): the meter. You push the needle to where you think
  // you will finish today, LAST to BEST, and lock it: the number the scorecard then shows (G-18 F2). Then, on the same dial: the needle falls back
  // (or climbs) to where you really came and leaves a dashed ghost where you said; everyone's
  // guesses come up as cards standing on the rim, with the HALF line through them.
  // The truth is for-day.ts placeSoFar (ruling 165) and the score is read.ts findYourself; this screen only
  // draws them (G-06 spec 4). Rulings 100 to 106 in tasks/G-15-find.md. G-18 FL1: it opens on
  // its sign (the last game) with its question by the thumb; a footlight a game under the sign.
  import { onDestroy } from 'svelte';
  import { backOut, cubicOut } from 'svelte/easing';
  import { Tween } from 'svelte/motion';
  import Dial from '../components/find/Dial.svelte';
  import Footlights from '../components/understood/Footlights.svelte';
  import StepSign from '../components/understood/StepSign.svelte';
  import { SHORT, signSub } from '../lib/rules/for-scorecard';
  import Button from '../components/stage/Button.svelte';
  import Card from '../components/stage/Card.svelte';
  import FlapNumber from '../components/stage/FlapNumber.svelte';
  import NextButton from '../components/stage/NextButton.svelte';
  import Score from '../components/stage/Score.svelte';
  import Shade from '../components/stage/Shade.svelte';
  import Stage from '../components/stage/Stage.svelte';
  import Tag from '../components/stage/Tag.svelte';
  import Title from '../components/stage/Title.svelte';
  import { fieldDay, placeSoFar, stepResult, type StepId, type StepResult } from '../lib/rules/for-day';
  import { findCaption, rimCards, signed, wholeShare } from '../lib/rules/for-find';
  import { findYourself, thoughtAboveMiddle } from '../lib/rules/read';
  import { dialPoint } from '../lib/stage';
  import { click } from '../lib/click';
  import { tokenMs } from '../lib/tokens';

  let { card, results, onstart, onresult, onnext }: { card: number; results: Partial<Record<StepId, StepResult>>; onstart: () => void; onresult: (r: StepResult) => void; onnext: () => void } = $props();

  interface Play {
    guess: number;
    truth: number;
    gap: number;
  }

  const CX = 195;
  // the needle starts upright, at the middle, and must be touched before it can be locked (ruling 100)
  let guess = $state(50);
  let moved = $state(false);
  let play: Play | null = $state(null);
  let hunch = $state(0);
  // the reveal's marks, in order: 1 the ghost, 2 the needle has come to rest, 3 everyone's cards, 4 the score
  let phase = $state(0);
  const needle = new Tween(50, { duration: 0 });
  // the dial sits lower and smaller on the reveal, to leave the rim room for the cards
  const settle = new Tween(0, { duration: 0 });
  const cy = $derived(452 + 34 * settle.current);
  const r = $derived(150 - 22 * settle.current);
  const timers: ReturnType<typeof setTimeout>[] = [];
  const later = (ms: number, f: () => void) => timers.push(setTimeout(f, ms));
  onDestroy(() => timers.forEach(clearTimeout));

  function push(v: number) {
    if (play) return;
    if (!moved) {
      moved = true;
      onstart();
    }
    guess = v;
  }

  function lock() {
    if (play || !moved) return;
    const truth = placeSoFar(card, results);
    const score = findYourself(guess, truth);
    const mine: Play = { guess, truth, gap: score.gap };
    const result = stepResult('find', score.hunch, { play: mine });
    click('needle'); // the needle runs to its place: clockwork, landing on a chime (G-21 N6), on Lock itself
    onresult(result);
    hunch = result.hunch;
    play = mine;
    needle.set(guess, { duration: 0 });
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      settle.set(1, { duration: 0 });
      needle.set(truth, { duration: 0 });
      phase = 4;
      return;
    }
    const step = tokenMs('--dur-step');
    const fall = tokenMs('--dur-reveal');
    phase = 1;
    settle.set(1, { duration: tokenMs('--dur-slide'), easing: cubicOut });
    later(step, () => needle.set(truth, { duration: fall, easing: backOut }));
    later(step + fall, () => (phase = 2));
    later(2 * step + fall, () => (phase = 3));
    later(3 * step + fall, () => (phase = 4));
  }

  // locking takes the slider and its button away; a keyboard's focus goes on to Next when it comes
  let root: SVGGElement | undefined = $state();
  $effect(() => {
    if (phase < 4 || !root) return;
    const next = root.querySelector<SVGGElement>('[data-btn=next]');
    if (next && (document.activeElement === document.body || document.activeElement === null)) next.focus();
  });

  const guesses = $derived(play ? fieldDay(card).findGuesses : []); // the guesses the field is scored on today
  const share = $derived(wholeShare(thoughtAboveMiddle(guesses)));
  const fact = $derived(share === null ? ['Where you', 'really came.'] : [`${share}% said they`, 'beat most.']);
  // one card several people, standing out from the rim in its tenth, two abreast (ruling 103)
  const rim = $derived(
    rimCards(guesses).flatMap((n, i) =>
      Array.from({ length: n }, (_, q) => {
        const v = 2.5 + 10 * i + 5 * (q % 2);
        const level = Math.floor(q / 2);
        const [x, y] = dialPoint(CX, cy, r + 26 + level * 15, v);
        return { id: `${i}-${q}`, x, y, turn: 90 - 180 * (1 - v / 100), level };
      }),
    ),
  );
  const flaps = $derived(Math.max(2, String(guess).length));
  const windowW = $derived(flaps * 60 + (flaps - 1) * 6 + 16);
  const stored = $derived(results.find ? JSON.stringify(results.find) : undefined);
</script>

<Stage label={play ? 'Find yourself: where you finish today' : 'Find yourself: where will you finish today?'}>
  <g bind:this={root} data-find={play ? 'reveal' : 'play'} data-phase={phase} data-guess={guess} data-needle={Math.round(play ? needle.current : guess)} data-stored={stored}>
    <rect width="390" height="720" style="fill:var(--stage-dark)" />
    <ellipse cx="195" cy="80" rx="300" ry="170" opacity=".14" filter="url(#fc-blur14)" style="fill:var(--find)" />

    {#if phase >= 3}
      <g class="lamp-on">
        <path d="M{CX} {cy - r - 16} V{cy - r - 112}" stroke-width="1.5" stroke-dasharray="3 5" opacity=".7" style="stroke:var(--cream)" />
        <text x={CX} y={cy - r - 120} class="t-dots dots-xs ends mid" style="fill:var(--cream)">HALF</text>
      </g>
      {#each rim as c (c.id)}
        <g transform="translate({c.x.toFixed(1)} {c.y.toFixed(1)}) rotate({c.turn.toFixed(0)})">
          <Card x={0} y={6} w={11} h={12} rise k={c.level * 3} />
        </g>
      {/each}
    {/if}

    <Dial
      cx={CX}
      {cy}
      {r}
      at={play ? needle.current : guess}
      said={play ? play.guess : null}
      rest={play ? play.truth : null}
      onpush={play ? undefined : push}
      label="Where you will finish today, from last to best"
      valuetext={`Better than ${guess} in 100`}
    />
    <text x={CX - r} y={cy + 36} class="t-dots dots-s ends mid" style="fill:var(--mute)">LAST</text>
    <text x={CX + r} y={cy + 36} class="t-dots dots-s ends mid" style="fill:var(--cream)">BEST</text>

    {#if !play}
      <rect x={CX - windowW / 2} y="492" width={windowW} height="82" rx="12" class="window" />
      <FlapNumber cx={CX} y={500} value={guess} w={60} h={66} digits={2} step="clock" />
    {/if}
    {#if play && phase >= 2}
      <text x={CX} y="552" class="t-body line you mid lamp-on" data-line="you">You said {play.guess}, came {play.truth}.</text>
    {/if}
    {#if phase >= 3 && rim.length > 0}
      <text x={CX} y="578" class="t-body guess crowd mid lamp-on">Each card is someone's guess.</text>
    {/if}

    <Shade top={140} />
    <Shade y={596} />
    {#if play}
      <Tag label="FIND YOURSELF" gel="var(--find)" />
      {#if phase >= 3}<Title lines={fact} />{/if}
    {:else}
      <StepSign y={34} h={98} name={SHORT.find} sub={signSub('find')} />
      <text x="195" y="604" class="t-body sub line cream mid" data-line>Where will you finish today?</text>
      <text x="195" y="624" class="t-dots dots-xs cap mid" style="fill:var(--amber)">THE NUMBER ON YOUR SCORECARD</text>
    {/if}
    <Footlights y={200} {results} at="find" />

    {#if !play}
      <Button y={634} label={moved ? `Better than ${guess} in 100` : 'Push the needle'} disabled={!moved} onclick={lock} id="lock" />
    {:else if phase >= 4}
      <g class="lamp-on">
        <Score value={signed(hunch)} caption={findCaption(play.gap)} />
        <NextButton onclick={onnext} />
      </g>
    {/if}
  </g>
</Stage>

<style>
  .ends {
    letter-spacing: var(--track-tag);
  }
  .guess {
    font-size: var(--size-sub);
    font-weight: var(--w-bold);
  }
</style>
