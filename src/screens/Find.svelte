<script lang="ts">
  // Find yourself (picked screens m0 and m1): the meter. You push the needle to where you think
  // you will finish today, LAST to BEST, and lock it: your day over the seven games before this
  // one (G-23 ruling 243; the scorecard's average of eight adds this game's own number, so it can
  // differ by a few). Then, on the same dial: the needle falls back (or climbs) to where you
  // really came and leaves a dashed ghost where you said; everyone's guesses come up as cards
  // standing on the rim.
  // The truth is for-day.ts dayBeforeFind (G-23 ruling 243) and the score is placeOf on findBaseOf; this screen only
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
  import { dayBeforeFind, fieldDay, findBaseOf, placeOf, stepResult, type StepId, type StepResult } from '../lib/rules/for-day';
  import { findCaption, rimCards, wholeShare } from '../lib/rules/for-find';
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
    const truth = dayBeforeFind(results);
    const score = findYourself(guess, truth);
    const mine: Play = { guess, truth, gap: score.gap };
    // G-23 ruling 241: how many in 100 of the crowd guessed further from their own day
    const result = stepResult('find', placeOf(card, 'find', findBaseOf(guess, truth)), { play: mine });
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
      valuetext={`Your day: ${guess}`}
    />
    <text x={CX - r} y={cy + 36} class="t-dots dots-s ends mid" style="fill:var(--mute)">LAST</text>
    <text x={CX + r} y={cy + 36} class="t-dots dots-s ends mid" style="fill:var(--cream)">BEST</text>

    {#if !play}
      <rect x={CX - windowW / 2} y="492" width={windowW} height="82" rx="12" class="window" />
      <FlapNumber cx={CX} y={500} value={guess} w={60} h={66} digits={2} step="clock" />
    {/if}

    <Shade top={140} />
    <Shade y={596} />
    {#if play}
      <Tag label="FIND YOURSELF" gel="var(--find)" />
      {#if phase >= 3}<Title lines={fact} />{/if}
    {:else}
      <StepSign y={34} h={98} name={SHORT.find} sub={signSub('find')} />
      <text x="195" y="604" class="t-body sub line cream mid" data-line>Where will you finish today?</text>
    {/if}
    <Footlights y={200} {results} at="find" />

    {#if !play}
      <Button y={634} label={moved ? `Lock in ${guess}` : 'Push the needle'} disabled={!moved} onclick={lock} id="lock" />
    {:else if phase >= 4}
      <g class="lamp-on">
        <Score value={hunch} caption={`IN 100 · ${findCaption(play.gap)}`} />
        <NextButton onclick={onnext} />
      </g>
    {/if}
  </g>
</Stage>

<style>
  .ends {
    letter-spacing: var(--track-tag);
  }
</style>
