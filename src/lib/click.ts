// Clicks and vibration, card-wide (G-19 part D). Every sound is made in the browser with the Web
// Audio API: no sound files and no dependency. Five sounds, by name:
//   press   a button sinks (a short bright click)
//   lamp    a lamp clicks on (a burst of noise through a band filter): the games' main gestures
//   thud    the lever, a curtain, a sign dropping on its chains (a low falling note)
//   tick    a flap turns, a needle or a slide steps one place (a soft high tick)
//   result  a result (a rising pair of notes)
// Each level, length and pitch is a token in design/tokens.css (--snd-*, --buzz-*). Beside each
// sound the phone buzzes where it can (navigator.vibrate: Android Chrome; an iPhone has none).
// Screens call click(name) in the handler of the touch itself, never at an animation's end. The
// mute lamp on Home sets it off; the choice is kept on the device; sound starts on. Nothing here
// can throw into a screen: missing audio, missing vibration or a locked store are all silent.
import type { KeyValue } from './store';

export type Sound = 'press' | 'lamp' | 'thud' | 'tick' | 'result';
export const SOUNDS: readonly Sound[] = ['press', 'lamp', 'thud', 'tick', 'result'];
/** Where the mute choice is kept on the device. */
export const MUTE_KEY = 'fieldcard-sound';

/** The few parts of an AudioContext this uses, so a test can stand one in. */
export interface AudioParamLike {
  value: number;
  setValueAtTime(v: number, t: number): unknown;
  exponentialRampToValueAtTime(v: number, t: number): unknown;
}
export interface NodeLike {
  connect(to: NodeLike): unknown;
}
export interface AudioContextLike {
  state: string;
  currentTime: number;
  sampleRate: number;
  destination: NodeLike;
  resume?(): Promise<unknown>;
  createGain(): NodeLike & { gain: AudioParamLike };
  createOscillator(): NodeLike & { type: string; frequency: AudioParamLike; start(t: number): unknown; stop(t: number): unknown };
  createBiquadFilter(): NodeLike & { type: string; frequency: AudioParamLike; Q: AudioParamLike };
  createBuffer(channels: number, length: number, rate: number): { getChannelData(c: number): Float32Array };
  createBufferSource(): NodeLike & { buffer: unknown; start(t: number): unknown; stop(t: number): unknown };
}

export interface ClickEnv {
  /** Makes the audio context, or null where there is none. Called once, on the first sound. */
  audio: () => AudioContextLike | null;
  /** navigator.vibrate, or undefined where there is none. */
  vibrate?: (pattern: number | number[]) => unknown;
  /** Where the mute choice is kept; null where nothing can be kept. */
  kv: KeyValue | null;
  /** A token's value as written in design/tokens.css, e.g. "45ms" or "0.55". */
  tok: (name: string) => string;
  /** Told the name of each sound played (a play test reads it off the page). */
  onplay?: (name: Sound) => void;
  /** ms since the last touch or key press on the page; Infinity if none yet. */
  sinceTouch?: () => number;
}

const SILENT = 0.0001; // an exponential ramp cannot reach 0

/** A token as a number; a length in ms or s comes back in seconds. NaN where it is missing. */
export function tokenValue(raw: string): number {
  const v = raw.trim();
  const n = parseFloat(v);
  if (Number.isNaN(n)) return NaN;
  if (v.endsWith('ms')) return n / 1000;
  if (v.endsWith('s')) return n;
  return n;
}

export function makeClicks(env: ClickEnv) {
  let ctx: AudioContextLike | null | undefined;
  let noise: { getChannelData(c: number): Float32Array } | null = null;
  let muted = false;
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
      try {
        ctx = env.audio();
      } catch {
        ctx = null;
      }
    }
    // asleep ('suspended') or, on an iPhone after a call or Siri, 'interrupted': wake it
    if (ctx && ctx.state !== 'running' && ctx.state !== 'closed') ctx.resume?.().catch(() => undefined);
    return ctx;
  }

  function envelope(a: AudioContextLike, peak: number, t: number, dur: number) {
    const g = a.createGain();
    g.gain.setValueAtTime(Math.max(SILENT, peak), t);
    g.gain.exponentialRampToValueAtTime(SILENT, t + dur);
    g.connect(a.destination);
    return g;
  }

  /** A burst of white noise through a band filter at hz. */
  function burst(a: AudioContextLike, name: 'press' | 'lamp' | 'tick', level: number) {
    const t = a.currentTime;
    const dur = num(`--snd-${name}-dur`);
    if (!noise) {
      const len = Math.max(1, Math.round(a.sampleRate * num('--snd-noise-len')));
      noise = a.createBuffer(1, len, a.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1; // noise, not the game's seed
    }
    const src = a.createBufferSource();
    src.buffer = noise;
    const f = a.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = num(`--snd-${name}-hz`);
    f.Q.value = num('--snd-band-q');
    src.connect(f);
    f.connect(envelope(a, num(`--snd-${name}-gain`) * level, t, dur));
    src.start(t);
    src.stop(t + dur);
  }

  /** One note: a wave at hz for dur from t, falling to `to` x hz if given. */
  function note(a: AudioContextLike, type: string, hz: number, peak: number, t: number, dur: number, to?: number) {
    const o = a.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(hz, t);
    if (to) o.frequency.exponentialRampToValueAtTime(hz * to, t + dur);
    o.connect(envelope(a, peak, t, dur));
    o.start(t);
    o.stop(t + dur);
  }

  function voice(a: AudioContextLike, name: Sound) {
    const level = num('--snd-level');
    if (name === 'press' || name === 'lamp' || name === 'tick') return burst(a, name, level);
    if (name === 'thud') return note(a, 'sine', num('--snd-thud-hz'), num('--snd-thud-gain') * level, a.currentTime, num('--snd-thud-dur'), num('--snd-thud-fall'));
    const t = a.currentTime;
    const dur = num('--snd-result-dur');
    const peak = num('--snd-result-gain') * level;
    note(a, 'triangle', num('--snd-result-hz'), peak, t, dur);
    note(a, 'triangle', num('--snd-result-hz-2'), peak, t + num('--snd-result-gap'), dur);
  }

  return {
    /** Plays a sound by name, and buzzes beside it. False when muted (nothing is made). */
    play(name: Sound): boolean {
      if (muted) return false;
      if (!SOUNDS.includes(name)) throw new Error(`click: no sound '${name}'`);
      try {
        env.vibrate?.(Math.round(num(`--buzz-${name}`) * 1000));
      } catch {
        /* no vibration here */
      }
      try {
        const a = context();
        if (a) voice(a, name);
      } catch {
        /* no sound here */
      }
      env.onplay?.(name);
      return true;
    },
    /** A sound a screen makes as it opens (a sign dropping, a curtain falling): it plays only when
     *  a touch brought the screen on, so a reload or a link opened cold stays silent. */
    afterTouch(name: Sound): boolean {
      const since = env.sinceTouch?.() ?? Infinity;
      if (!(since <= num('--snd-touch-window') * 1000)) return false;
      return this.play(name);
    },
    /** Where the mute choice is kept from now on (memory on a test link, which stores nothing on
     *  the device); the choice is read again from there. */
    keepIn(store: KeyValue | null): void {
      kv = store;
      muted = readMuted(store);
    },
    get muted(): boolean {
      return muted;
    },
    /** Sets the mute lamp, and keeps the choice on the device where it can. */
    setMuted(m: boolean): void {
      muted = m;
      try {
        kv?.setItem(MUTE_KEY, m ? 'off' : 'on');
      } catch {
        /* kept for this visit only */
      }
    },
  };
}

export type Clicks = ReturnType<typeof makeClicks>;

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
    vibrate: has && typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function' ? (p) => navigator.vibrate(p) : undefined,
    kv,
    tok: (name) => (typeof document === 'undefined' ? '' : getComputedStyle(document.documentElement).getPropertyValue(name)),
    sinceTouch: () => (lastTouch < 0 ? Infinity : performance.now() - lastTouch),
    // the last sound's name and how many have played, on the page, so a play test can see a
    // touch was heard
    onplay: (name) => {
      if (typeof document === 'undefined') return;
      const d = document.documentElement.dataset;
      d.sound = name;
      d.sounds = String(Number(d.sounds ?? 0) + 1);
      d.soundLog = `${d.soundLog ?? ''} ${name}`.trim().split(' ').slice(-24).join(' ');
    },
  });
}

/** The card's one set of clicks. */
export const clicks: Clicks = browserClicks();
/** Plays a sound by name (see the list at the top). Safe to call anywhere. */
export const click = (name: Sound): boolean => clicks.play(name);
