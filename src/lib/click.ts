// The card's sound, by object (G-21 Part B, his picks of 29 Nov): recordings from free libraries
// (src/assets/sound/, sources and licences in design/sound/SOURCES.md), played with the Web Audio
// API. Each sound is named for the machine that makes it:
//   press    a button sinks                      a typewriter key (P10)
//   lamp     a lamp clicks on, a pick             a searchlight switching on (L10, ruling 220)
//   tick     a flap turns, a slide steps a place  one flap of a split-flap board (F10)
//   flaps    a flap number turns over and lands  the board's run, landing on a small bell (F11)
//   right    an answer known at once, right      round 2's bell (W3)
//   wrong    an answer known at once, wrong      round 2's buzzer (W3)
//   lever    the lever thrown to Bank            a steel lever (V10)
//   double   the lever thrown to Double          the steel lever and a boxing-ring bell (V10)
//   sign     a game's sign comes down            a snare roll ending on a rimshot (C9)
//   curtain  the curtain comes down              a theatre's stage curtain (C9)
//   needle   Find's needle runs to its place     round 2's clockwork and chime (N6)
//   clock    a needle pushed a step by finger    round 2's clockwork tick (N6)
//   crowd    the crowd on a result               applause, from a few hands to an ovation by how many you beat (R10)
// Under every screen the house plays: round 2's pit band waiting (A6), a loop. It starts on the
// first touch, drops away while a game is played, swells on a result, and follows the mute lamp.
// Every level, length and threshold is a token in design/tokens.css (--snd-*, --buzz-*). Beside
// each sound the phone buzzes where it can (navigator.vibrate: Android Chrome; an iPhone has none).
// Screens call click(name) in the handler of the touch itself, never at an animation's end.
// Nothing here can throw into a screen: missing audio, a file that does not load, missing
// vibration or a locked store are all silent.
import type { KeyValue } from './store';

export type Sound = 'press' | 'lamp' | 'tick' | 'flaps' | 'right' | 'wrong' | 'lever' | 'double' | 'sign' | 'curtain' | 'needle' | 'clock' | 'crowd';
export const SOUNDS: readonly Sound[] = ['press', 'lamp', 'tick', 'flaps', 'right', 'wrong', 'lever', 'double', 'sign', 'curtain', 'needle', 'clock', 'crowd'];
/** The recordings, by file name in src/assets/sound/ (without .mp3). */
export type FileName = 'press' | 'lamp' | 'tick' | 'flaps' | 'flaps-bell' | 'right' | 'wrong' | 'lever' | 'double-bell' | 'sign' | 'curtain' | 'needle' | 'clock' | 'crowd-small' | 'crowd-theatre' | 'crowd-ovation' | 'house';
export const FILES: readonly FileName[] = ['press', 'lamp', 'tick', 'flaps', 'flaps-bell', 'right', 'wrong', 'lever', 'double-bell', 'sign', 'curtain', 'needle', 'clock', 'crowd-small', 'crowd-theatre', 'crowd-ovation', 'house'];
/** How the house sits: between games, under a game being played, or on a result. */
export type House = 'rest' | 'play' | 'reveal';
/** Where the mute choice is kept on the device. */
export const MUTE_KEY = 'fieldcard-sound';

/** The few parts of an AudioContext this uses, so a test can stand one in. */
export interface AudioParamLike {
  value: number;
  setValueAtTime(v: number, t: number): unknown;
  linearRampToValueAtTime(v: number, t: number): unknown;
  setTargetAtTime(v: number, t: number, k: number): unknown;
  cancelScheduledValues(t: number): unknown;
}
export interface NodeLike {
  connect(to: NodeLike): unknown;
}
export interface BufferLike {
  duration: number;
}
export interface AudioContextLike {
  state: string;
  currentTime: number;
  destination: NodeLike;
  resume?(): Promise<unknown>;
  suspend?(): Promise<unknown>;
  createGain(): NodeLike & { gain: AudioParamLike };
  createBufferSource(): NodeLike & { buffer: unknown; loop: boolean; start(t: number): unknown; stop(t?: number): unknown };
  decodeAudioData(data: ArrayBuffer): Promise<BufferLike>;
}

export interface ClickEnv {
  /** Makes the audio context, or null where there is none. Called once a visit: at page load,
   *  or when sound is first turned on. */
  audio: () => AudioContextLike | null;
  /** A recording's bytes, or a rejection where it cannot be had. */
  load: (file: FileName) => Promise<ArrayBuffer>;
  /** navigator.vibrate, or undefined where there is none. */
  vibrate?: (pattern: number | number[]) => unknown;
  /** Where the mute choice is kept; null where nothing can be kept. */
  kv: KeyValue | null;
  /** A token's value as written in design/tokens.css, e.g. "45ms" or "0.55". */
  tok: (name: string) => string;
  /** Told the name of each sound played, whether a recording actually started (its file was in
   *  and the audio there), and the audio's state then: a play test reads all three off the page. */
  onplay?: (name: Sound, started: boolean, state: string) => void;
  /** Told how the house sits each time it changes, and whether it is sounding. */
  onhouse?: (mode: House, on: boolean) => void;
  /** ms since the last touch or key press on the page; Infinity if none yet. */
  sinceTouch?: () => number;
}

/** A token as a number; a length in ms or s comes back in seconds. NaN where it is missing. */
export function tokenValue(raw: string): number {
  const v = raw.trim();
  const n = parseFloat(v);
  if (Number.isNaN(n)) return NaN;
  if (v.endsWith('ms')) return n / 1000;
  if (v.endsWith('s')) return n;
  return n;
}

/** The crowd for a result that beat n in 100: which applause, how long, how loud, how it fades.
 *  Few hands under --snd-crowd-mid, a theatre's applause to --snd-crowd-high, an ovation above. */
export function crowdFor(n: number, num: (name: string) => number): { file: FileName; dur: number; gain: number; fade: number } {
  const u = Math.max(0, Math.min(100, Number.isFinite(n) ? n : 0)) / 100;
  const between = (lo: string, hi: string) => num(lo) + (num(hi) - num(lo)) * u;
  const file: FileName = u * 100 < num('--snd-crowd-mid') ? 'crowd-small' : u * 100 < num('--snd-crowd-high') ? 'crowd-theatre' : 'crowd-ovation';
  return { file, dur: between('--snd-crowd-dur-min', '--snd-crowd-dur-max'), gain: between('--snd-crowd-gain-min', '--snd-crowd-gain-max'), fade: between('--snd-crowd-fade-min', '--snd-crowd-fade-max') };
}

export function makeClicks(env: ClickEnv) {
  let ctx: AudioContextLike | null | undefined; // set up and ready
  let made: AudioContextLike | null | undefined; // made, maybe not yet set up
  let master: (NodeLike & { gain: AudioParamLike }) | null = null;
  const bufs = new Map<FileName, BufferLike>();
  let loading: Promise<unknown> | null = null;
  let muted = false;
  let mode: House = 'rest';
  let lastClock = -Infinity;
  let leverEnds = -Infinity; // when the last lever thrown finishes sounding
  let watched = false;
  let touched = false; // the house waits for the first touch, though the files load before it
  let bed: { src: ReturnType<AudioContextLike['createBufferSource']>; gain: NodeLike & { gain: AudioParamLike } } | null = null;
  const readMuted = (from: KeyValue | null): boolean => {
    try {
      return from?.getItem(MUTE_KEY) === 'off';
    } catch {
      return false;
    }
  };
  muted = readMuted(env.kv);

  const seen = new Map<string, number>(); // tokens do not change while the page is open
  const num = (name: string): number => {
    const kept = seen.get(name);
    if (kept !== undefined) return kept;
    const v = tokenValue(env.tok(name) ?? '');
    if (!Number.isFinite(v)) throw new Error(`click: no token ${name}`);
    seen.set(name, v);
    return v;
  };
  let kv = env.kv;

  function context(): AudioContextLike | null {
    if (ctx === undefined) {
      // one context a visit: made once, kept even if its setup fails, and its setup tried again
      // on the next sound (never a new context a touch)
      if (made === undefined) {
        try {
          made = env.audio();
        } catch {
          made = null;
        }
      }
      if (made) {
        const m = made.createGain();
        m.gain.value = num('--snd-level');
        m.connect(made.destination);
        master = m;
      }
      ctx = made;
      if (ctx) {
        const a = ctx;
        // every file at once, the first time a sound is wanted; each one as it is decoded
        loading = Promise.all(
          FILES.map((f) =>
            env
              .load(f)
              .then((b) => a.decodeAudioData(b))
              .then((b) => {
                bufs.set(f, b);
                if (f === 'house') houseOn(); // only once a touch has come
              })
              .catch(() => undefined),
          ),
        );
      }
    }
    // asleep ('suspended') or, on an iPhone after a call or Siri, 'interrupted': wake it
    if (ctx && ctx.state !== 'running' && ctx.state !== 'closed') ctx.resume?.().catch(() => undefined);
    return ctx;
  }

  /** One recording from t; cut at dur with a fade over its last `fade` s where dur is given. */
  /** One recording from t; cut at dur with a fade over its last `fade` s where dur is given; and
   *  faded in over `fadeIn` s where given. */
  function hit(a: AudioContextLike, f: FileName, t: number, gain: number, dur?: number, fade?: number, fadeIn?: number) {
    const b = bufs.get(f);
    if (!b || !master) return false;
    const src = a.createBufferSource();
    src.buffer = b;
    const g = a.createGain();
    g.gain.value = gain;
    const len = dur !== undefined ? Math.min(dur, b.duration) : b.duration;
    if (fadeIn) {
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(gain, t + Math.min(fadeIn, len));
    }
    if (dur !== undefined && dur < b.duration) {
      const f2 = Math.min(fade ?? 0, len);
      g.gain.setValueAtTime(gain, t + len - f2);
      g.gain.linearRampToValueAtTime(0, t + len);
    }
    src.connect(g);
    g.connect(master);
    src.start(t);
    src.stop(t + len);
    return true;
  }

  function voice(a: AudioContextLike, name: Sound, n: number): boolean {
    const t = a.currentTime;
    switch (name) {
      case 'lamp':
        return hit(a, 'lamp', t, num('--snd-lamp-gain'), num('--snd-lamp-dur'), num('--snd-lamp-fade'));
      case 'flaps': {
        const run = hit(a, 'flaps', t, num('--snd-flaps-gain'));
        return hit(a, 'flaps-bell', t + num('--snd-flaps-bell-at'), num('--snd-flaps-bell-gain')) || run;
      }
      case 'double': {
        leverEnds = t + (bufs.get('lever')?.duration ?? 0);
        const lever = hit(a, 'lever', t, num('--snd-lever-gain'));
        return hit(a, 'double-bell', t + num('--snd-double-bell-at'), num('--snd-double-bell-gain')) || lever;
      }
      case 'clock':
        // a fast push makes a value change a frame: one tick per gap at most, so they never pile up
        if (t - lastClock < num('--snd-clock-gap')) return false;
        lastClock = t;
        return hit(a, 'clock', t, num('--snd-clock-gain'), num('--snd-clock-dur'), num('--snd-clock-fade'));
      case 'crowd': {
        // after a lever, the crowd waits for the lever to finish landing (his ear, 29 Nov)
        const from = Math.max(t, leverEnds + num('--snd-crowd-after-lever'));
        const c = crowdFor(n, num);
        return hit(a, c.file, from, c.gain, c.dur, c.fade, num('--snd-crowd-in'));
      }
      case 'lever':
        leverEnds = t + (bufs.get('lever')?.duration ?? 0);
        return hit(a, 'lever', t, num('--snd-lever-gain'));
      default:
        return hit(a, name, t, num(`--snd-${name}-gain`));
    }
  }

  // ---- the house ----
  function houseLevel(m: House): number {
    return num('--snd-house-gain') * (m === 'play' ? num('--snd-house-settle') : m === 'reveal' ? num('--snd-house-lift') : 1);
  }
  function houseOn() {
    const a = ctx;
    const b = bufs.get('house');
    if (muted || bed || !touched || !a || !b || !master) return;
    const src = a.createBufferSource();
    src.buffer = b;
    src.loop = true;
    const g = a.createGain();
    g.gain.value = 0;
    g.gain.setTargetAtTime(houseLevel(mode), a.currentTime, num('--snd-house-in'));
    src.connect(g);
    g.connect(master);
    src.start(a.currentTime);
    bed = { src, gain: g };
    env.onhouse?.(mode, true);
  }
  function houseOff() {
    if (!bed || !ctx) return;
    const { src, gain } = bed;
    bed = null;
    const t = ctx.currentTime;
    try {
      gain.gain.cancelScheduledValues(t);
      gain.gain.setTargetAtTime(0, t, num('--snd-house-ramp'));
      src.stop(t + num('--snd-house-out'));
    } catch {
      /* already stopped */
    }
    env.onhouse?.(mode, false);
  }

  function sound(name: Sound, n: number): boolean {
    if (muted) return false;
    if (!SOUNDS.includes(name)) throw new Error(`click: no sound '${name}'`);
    try {
      env.vibrate?.(Math.round(num(`--buzz-${name}`) * 1000));
    } catch {
      /* no vibration here */
    }
    let started = false;
    try {
      const a = context();
      if (a) {
        touched = true;
        houseOn(); // the house starts on the first touch, once its loop is in
        started = voice(a, name, n);
      }
    } catch {
      /* no sound here */
    }
    env.onplay?.(name, started, ctx ? ctx.state : 'none');
    return true;
  }

  return {
    /** Makes the audio context and loads every recording now, before any touch, so the first
     *  touch is heard (a context made before a gesture starts asleep; the touch wakes it). */
    prime(): void {
      if (muted) return; // a muted visit loads nothing and makes no audio
      try {
        context();
      } catch {
        /* no sound here */
      }
    },
    /** Wakes the context on a gesture that counts as one (a finger lifted, a click, a key), so
     *  sounds made on a finger landing are heard after a call or an app switch. */
    wake(): void {
      if (muted) return;
      try {
        if (ctx && ctx.state !== 'running' && ctx.state !== 'closed') ctx.resume?.().catch(() => undefined);
      } catch {
        /* no sound here */
      }
    },
    /** Writes the audio's state where a play test reads it. */
    stateTo(d: Record<string, string | undefined>): void {
      d.audioState = ctx ? ctx.state : 'none';
      // and every time it changes from here on
      const c = ctx as (AudioContextLike & { onstatechange?: unknown }) | null | undefined;
      if (c && !watched) {
        watched = true;
        try {
          c.onstatechange = () => (d.audioState = c.state);
        } catch {
          /* not watchable here */
        }
      }
    },
    /** The page is hidden or shown again: the house and every sound sleep with it. */
    hidden(h: boolean): void {
      try {
        if (!ctx) return;
        if (h) ctx.suspend?.().catch(() => undefined);
        else if (!muted) ctx.resume?.().catch(() => undefined);
      } catch {
        /* no sound here */
      }
    },
    /** Plays a sound by name, and buzzes beside it. False when muted (nothing is made). For
     *  'crowd', n is how many in 100 the result beat. */
    play(name: Sound, n = 0): boolean {
      return sound(name, n);
    },
    /** A sound a screen makes as it opens (a sign dropping, a curtain falling): it plays only when
     *  a touch brought the screen on, so a reload or a link opened cold stays silent. */
    afterTouch(name: Sound): boolean {
      const since = env.sinceTouch?.() ?? Infinity;
      if (!(since <= num('--snd-touch-window') * 1000)) return false;
      return sound(name, 0);
    },
    /** How the house sits: 'play' drops it away under a game, 'reveal' swells it on a result,
     *  'rest' brings it back. Silent until the first touch has started it. */
    house(m: House): void {
      if (m === mode) return;
      mode = m;
      try {
        if (bed && ctx) {
          const t = ctx.currentTime;
          bed.gain.gain.cancelScheduledValues(t);
          bed.gain.gain.setTargetAtTime(houseLevel(m), t, num('--snd-house-ramp'));
        }
      } catch {
        /* no sound here */
      }
      env.onhouse?.(m, !!bed);
    },
    get houseMode(): House {
      return mode;
    },
    /** Resolves when every recording has loaded or failed (for a test); true when a load ran. */
    loaded(): Promise<boolean> {
      return loading ? loading.then(() => true) : Promise.resolve(false);
    },
    /** Where the mute choice is kept from now on (memory on a test link, which stores nothing on
     *  the device); the choice is read again from there. */
    keepIn(store: KeyValue | null): void {
      kv = store;
      muted = readMuted(store);
      if (muted) houseOff();
      else
        try {
          context(); // a test link on a device muted: load now, so the first touch is heard
        } catch {
          /* no sound here */
        }
    },
    get muted(): boolean {
      return muted;
    },
    /** Sets the mute lamp, and keeps the choice on the device where it can. The house goes with
     *  it: off at once, back on with the lamp. */
    setMuted(m: boolean): void {
      muted = m;
      try {
        if (m) houseOff();
        else {
          context(); // loads the files now, if the visit began muted
          houseOn();
        }
      } catch {
        /* no sound here */
      }
      try {
        kv?.setItem(MUTE_KEY, m ? 'off' : 'on');
      } catch {
        /* kept for this visit only */
      }
    },
  };
}

export type Clicks = ReturnType<typeof makeClicks>;

// the recordings, bundled by vite (a relative URL, so the built site works under any path)
const URLS = import.meta.glob('../assets/sound/*.mp3', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const urlOf = (f: FileName): string | undefined => URLS[`../assets/sound/${f}.mp3`];

let lastTouch = -1;
function browserClicks(): Clicks {
  const has = typeof window !== 'undefined';
  if (has) for (const t of ['pointerdown', 'keydown']) window.addEventListener(t, () => (lastTouch = performance.now()), { capture: true, passive: true });
  let kv: KeyValue | null = null;
  try {
    kv = has ? window.localStorage : null;
  } catch {
    kv = null;
  }
  return makeClicks({
    audio: () => {
      if (!has) return null;
      const C = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      return C ? (new C() as unknown as AudioContextLike) : null;
    },
    load: (f) => {
      const u = urlOf(f);
      if (!u || typeof fetch === 'undefined') return Promise.reject(new Error('no file ' + f));
      return fetch(u).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(`${f} ${r.status}`))));
    },
    vibrate: has && typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function' ? (p) => navigator.vibrate(p) : undefined,
    kv,
    tok: (name) => (typeof document === 'undefined' ? '' : getComputedStyle(document.documentElement).getPropertyValue(name)),
    sinceTouch: () => (lastTouch < 0 ? Infinity : performance.now() - lastTouch),
    // the last sound's name, how many have played and how the house sits, on the page, so a play
    // test can see a touch was heard
    onplay: (name, started, state) => {
      if (typeof document === 'undefined') return;
      const d = document.documentElement.dataset;
      d.sound = name;
      d.sounds = String(Number(d.sounds ?? 0) + 1);
      d.soundLog = `${d.soundLog ?? ''} ${name}`.trim().split(' ').slice(-24).join(' ');
      if (started) {
        d.soundsStarted = String(Number(d.soundsStarted ?? 0) + 1);
        d.soundStartedLog = `${d.soundStartedLog ?? ''} ${name}`.trim().split(' ').slice(-24).join(' ');
      }
      d.audioState = state;
    },
    onhouse: (mode, on) => {
      if (typeof document === 'undefined') return;
      const d = document.documentElement.dataset;
      d.house = mode;
      d.houseOn = String(on);
    },
  });
}

/** The card's one set of clicks. */
export const clicks: Clicks = browserClicks();
if (typeof window !== 'undefined') {
  clicks.prime();
  // the audio's state on the page shortly after each gesture, so a play test can see it running
  // (and again once a load starts on un-muting or on a test link)
  for (const t of ['pointerup', 'click']) window.addEventListener(t, () => (clicks.stateTo(document.documentElement.dataset), mark()), { passive: true });
  // the page says when every recording is in (a play test waits on it before the first touch)
  const mark = () =>
    void clicks.loaded().then((ran) => {
      if (ran && typeof document !== 'undefined') document.documentElement.dataset.soundLoaded = 'true';
    });
  mark();
  for (const t of ['pointerup', 'touchend', 'click', 'keydown']) window.addEventListener(t, () => clicks.wake(), { capture: true, passive: true });
  if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => clicks.hidden(document.visibilityState === 'hidden'));
}
/** Plays a sound by name (see the list at the top). Safe to call anywhere. For 'crowd', n is how
 *  many in 100 the result beat. */
export const click = (name: Sound, n = 0): boolean => clicks.play(name, n);
