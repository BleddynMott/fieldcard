<script lang="ts">
  // The card, start to finish: Home, the eight steps in order (lib/run.ts; Sort and the graph read
  // left the card in G-20, their screens kept off it), the scorecard; going
  // on into act II or act III by hand, an interval first, which stores nothing (G-18 FL3). Each
  // step's result is stored the moment it is made (one attempt, G-02 R6). A step is marked
  // started when its play begins; left before its end, it counts as played and pays nothing
  // (R11). A reload resumes at the first step not yet played; a finished card opens on its
  // scorecard, fixed at finish. If the local date changes while the page is open or asleep, the
  // page reloads onto the new card.
  //
  // Preview and dev builds only, for the play tests and for looking at one screen:
  //   ?card=43          play that card, kept in memory only (nothing is stored on the device)
  //   ?at=count         start on that step, with every step before it filled with a middling result
  //   ?at=scorecard     the same, with every step filled
  import { onMount } from 'svelte';
  import { click, clicks } from './lib/click';
  import Count from './screens/Count.svelte';
  import Find from './screens/Find.svelte';
  import HideSeek from './screens/HideSeek.svelte';
  import Home from './screens/Home.svelte';
  import Ink from './screens/Ink.svelte';
  import Interval from './screens/Interval.svelte';
  import { ACTS } from './lib/rules/for-scorecard';
  import Jump from './screens/Jump.svelte';
  import Pair from './screens/Pair.svelte';
  import Repeat from './screens/Repeat.svelte';
  import ScorecardScreen from './screens/Scorecard.svelte';
  import Stop from './screens/Stop.svelte';
  import { boardDate, cardNumber, dayOfCard, localDay, parseDay } from './lib/card';
  import { config } from './lib/config';
  import { dayRecord, fieldDay, stepResult, type DayRecord } from './lib/rules/for-day';
  import { nextMove, resultsOf, STEPS, type StepId, type StepResult } from './lib/run';
  import { AttemptStore, deviceStore, MemoryKV } from './lib/store';
  import { streak } from './lib/streak';
  import { tokenMs } from './lib/tokens';

  const preview = import.meta.env.DEV || import.meta.env.VITE_PREVIEW === '1';
  const q = new URLSearchParams(location.search);
  const forced = preview && q.has('card') ? Math.max(1, Number(q.get('card')) || 1) : null;
  const at = preview ? q.get('at') : null;

  const today = localDay(new Date());
  const card = forced ?? cardNumber(today);
  const store = forced !== null || at ? new AttemptStore(new MemoryKV()) : deviceStore(`${config.launch}:run`); // its own records: the old card's are another shape
  // a test link stores nothing on the device: the mute lamp's choice too (G-19 review 9)
  if (forced !== null || at) clicks.keepIn(new MemoryKV());
  const date = boardDate(card === null ? today : dayOfCard(card));
  const opensOn = boardDate(parseDay(config.launch));

  type Screen = 'home' | StepId | 'scorecard' | 'interval';

  if (card !== null && at) {
    for (const s of STEPS) {
      if (s === at) break;
      store.record(card, s, stepResult(s, 50, { play: { filled: true } })); // every game 50 (G-23: Find is 0 to 100 too)
    }
  }

  const initial = card === null ? null : store.load(card);
  let attempt = $state(initial);
  let notice = $state('');
  let saving = $state(store.persistent);
  const steps = $derived((attempt?.steps ?? {}) as Record<string, unknown>);
  const started = $derived(Object.keys(steps).length > 0);
  const closed = $derived(!!attempt?.finished && !('day' in steps));
  const results = $derived(resultsOf(steps));
  const day = $derived(steps.day as DayRecord | undefined);
  const streakLine = $derived(card === null ? { current: 0, best: 0, played: 0 } : streak(store.finishedCards(card), card));
  // the day of your run that today is: the streak so far, counting today once it is finished
  const dayOfRun = $derived(card === null ? 0 : attempt?.finished ? streakLine.current : card !== null && card > 1 ? streak(store.finishedCards(card - 1), card - 1).current + 1 : 1);

  let screen: Screen = $state(initial?.finished && 'day' in initial.steps ? 'scorecard' : 'home');

  function refresh() {
    if (card !== null) attempt = store.load(card);
    saving = store.persistent;
  }

  function save(step: string, value: unknown) {
    if (card === null) return;
    store.record(card, step, value);
    refresh();
  }

  /** The next screen, as lib/run.ts decides it. Reaching the scorecard fixes the day's record. */
  function next(byHand = true) {
    if (card === null) return;
    refresh();
    const move = nextMove(steps, !!attempt?.finished);
    for (const [s, v] of move.record) save(s, v);
    notice = move.notice;
    if (move.screen === 'scorecard' && !attempt?.finished) {
      save('day', dayRecord(card, resultsOf(steps)));
      store.finish(card);
      refresh();
    }
    // G-18 FL3: going on into act II or act III by hand, the curtain comes down for an interval
    // first; it stores nothing. A card opened part way (?at=) goes straight to its step.
    if (byHand && !attempt?.finished && (move.screen === ACTS[1][0] || move.screen === ACTS[2][0])) {
      after = move.screen;
      act = move.screen === ACTS[1][0] ? 0 : 1;
      screen = 'interval';
      hold();
      return;
    }
    screen = move.screen;
    if (byHand) hold();
  }

  let after: Screen = $state('home');
  let act: 0 | 1 = $state(0);
  function goOn() {
    screen = after;
    hold();
  }

  // a new screen takes no finger for a beat: a double tap on Next must not press what comes next
  let held = $state(false);
  let holdTimer: ReturnType<typeof setTimeout> | undefined;
  function hold() {
    held = true;
    clearTimeout(holdTimer);
    holdTimer = setTimeout(() => (held = false), tokenMs('--dur-step') || 400);
  }

  const start = (s: StepId) => () => save(`${s}:started`, true);
  // every result brings the crowd in as it is decided, on the touch that ended the play: the more
  // of everyone you beat, the longer and louder (G-21 R10). Since G-23 (ruling 241) a game's
  // number is how many in 100 you beat, so it is the number itself, held to 0 to 100 (a double
  // can pay 200 or less than 0)
  const result = (s: StepId) => (r: StepResult) => {
    save(s, r);
    const n = Math.min(100, Math.max(0, r.hands + r.hunch));
    click('crowd', n);
    clicks.house('reveal');
  };
  // the day's simulated field is worked out once, early and off any touch, so the first result's
  // crowd (which asks how many you beat) is not kept waiting on it (G-21 review 2)
  onMount(() => void setTimeout(() => {
    try {
      if (card !== null) fieldDay(card);
    } catch {
      /* the screens meet it themselves */
    }
  }, 0));
  // the house drops away once a game's play begins, swells on its result, and is back as it was
  // between games and on a game's opening (G-21 A6)
  $effect(() => {
    const s = screen;
    const isStep = (STEPS as readonly string[]).includes(s);
    clicks.house(!isStep ? 'rest' : s in steps ? 'reveal' : `${s}:started` in steps ? 'play' : 'rest');
  });

  function again() {
    if (card === null) return;
    store.clear(card);
    refresh();
    screen = 'home';
  }

  if (at && card !== null) next(false);

  // a new local day: load the new card, but never in the middle of a card. On Home at any time;
  // on the scorecard only when the tab comes back from sleep; during a card, not at all.
  const newDay = () => {
    const now = localDay(new Date());
    return forced === null && (now.y !== today.y || now.m !== today.m || now.d !== today.d);
  };
  $effect(() => {
    const onVisible = () => {
      if (document.visibilityState === 'visible' && newDay() && (screen === 'home' || screen === 'scorecard')) location.reload();
    };
    const check = () => {
      if (newDay() && screen === 'home') location.reload();
    };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('pageshow', onVisible);
    const t = setInterval(check, 30_000);
    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('pageshow', onVisible);
      clearInterval(t);
    };
  });
</script>

<div class="live" role="status" data-screen={screen}>{#if notice}<button class="notice" onclick={() => (notice = '')}>{notice}</button>{/if}</div>

<div class="screens" class:held>
{#if card === null || screen === 'home'}
  <Home {card} {date} {opensOn} {started} {closed} {saving} {results} day={dayOfRun} firstTime={card !== null && !started && !store.playedBefore(card)} onplay={() => next()} />
{:else if screen === 'stop'}
  <Stop {card} {results} onstart={start('stop')} onresult={result('stop')} onnext={() => next()} />
{:else if screen === 'count'}
  <Count {card} {results} onstart={start('count')} onresult={result('count')} onnext={() => next()} />
{:else if screen === 'repeat'}
  <Repeat {card} {results} onstart={start('repeat')} onresult={result('repeat')} onnext={() => next()} />
{:else if screen === 'jump'}
  <Jump {card} {results} onstart={start('jump')} onresult={result('jump')} onnext={() => next()} />
{:else if screen === 'hideseek'}
  <HideSeek {card} {results} onstart={start('hideseek')} onresult={result('hideseek')} onnext={() => next()} />
{:else if screen === 'pair'}
  <Pair {card} {results} onstart={start('pair')} onresult={result('pair')} onnext={() => next()} />
{:else if screen === 'ink'}
  <Ink {card} {results} onstart={start('ink')} onresult={result('ink')} onnext={() => next()} />
{:else if screen === 'find'}
  <Find {card} {results} onstart={start('find')} onresult={result('find')} onnext={() => next()} />
{:else if screen === 'interval'}
  <Interval {act} {results} ongo={goOn} />
{:else if screen === 'scorecard' && day}
  <ScorecardScreen {card} {day} {results} streakDays={streakLine.current} {preview} onagain={again} />
{:else}
  <Home {card} {date} {opensOn} {started} closed={true} {saving} {results} day={dayOfRun} firstTime={false} onplay={() => next()} />
{/if}
</div>

<style>
  .screens.held {
    pointer-events: none;
  }
  /* over the screen, not above it, so it never pushes the screen's buttons down */
  .live {
    position: fixed;
    z-index: 2;
    top: var(--space-3);
    left: var(--space-5);
    right: var(--space-5);
  }
  .notice {
    display: block;
    width: 100%;
    max-width: var(--page-max);
    margin: 0 auto;
    text-align: left;
    padding: var(--space-2) var(--space-3);
    border: var(--line-hair) solid var(--rail-edge);
    border-radius: var(--space-3);
    background: var(--socket);
    color: var(--cream);
    font-weight: var(--w-semi);
    font-size: var(--size-note);
  }
</style>
