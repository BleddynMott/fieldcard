// G-19 part D: the clicks, with a stand-in audio context. The right sound by name, silent when
// muted, and nothing thrown where audio, vibration or the device's store is missing. Every token
// the module asks for is read from design/tokens.css itself, so a missing token fails here.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { makeClicks, MUTE_KEY, SOUNDS, tokenValue, type AudioContextLike, type Sound } from '../src/lib/click';
import { MemoryKV } from '../src/lib/store';

const css = readFileSync(new URL('../design/tokens.css', import.meta.url), 'utf8');
const TOKENS = new Map([...css.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
const tok = (name: string) => TOKENS.get(name) ?? '';
const n = (name: string) => tokenValue(tok(name));

type Made = { kind: string; type?: string; hz?: number[]; at?: number; gain?: number };

/** An audio context that records what is made, in order. */
function standIn(state = 'running') {
  const made: Made[] = [];
  const param = (rec: number[] = []) => ({
    _v: 0,
    get value() { return this._v; },
    set value(v: number) { this._v = v; rec.push(v); },
    setValueAtTime(v: number) { rec.push(v); },
    exponentialRampToValueAtTime(v: number) { rec.push(v); },
  });
  let resumed = 0;
  const node = () => ({ connect: () => undefined });
  const ctx: AudioContextLike & { resumed: () => number } = {
    state,
    currentTime: 2,
    sampleRate: 8000,
    destination: node(),
    resume: async () => { resumed++; },
    resumed: () => resumed,
    createGain: () => { const rec: number[] = []; const g = { ...node(), gain: param(rec) }; made.push({ kind: 'gain', hz: rec }); return g; },
    createOscillator: () => { const hz: number[] = []; const m: Made = { kind: 'osc', hz }; made.push(m); return { ...node(), type: '', frequency: param(hz), start: (t: number) => (m.at = t), stop: () => undefined } as never; },
    createBiquadFilter: () => { const hz: number[] = []; const m: Made = { kind: 'filter', hz }; made.push(m); return { ...node(), type: '', frequency: param(hz), Q: param() }; },
    createBuffer: (_c: number, len: number) => { made.push({ kind: 'buffer' }); const d = new Float32Array(len); return { getChannelData: () => d }; },
    createBufferSource: () => { const m: Made = { kind: 'noise' }; made.push(m); return { ...node(), buffer: null, start: (t: number) => (m.at = t), stop: () => undefined }; },
  };
  return { ctx, made };
}

function setUp(o: { muted?: boolean; audio?: () => AudioContextLike | null; vibrate?: ((p: number | number[]) => unknown) | undefined; kv?: MemoryKV | null } = {}) {
  const a = standIn();
  const buzz: (number | number[])[] = [];
  const heard: Sound[] = [];
  const kv = o.kv === undefined ? new MemoryKV() : o.kv;
  if (o.muted && kv) kv.setItem(MUTE_KEY, 'off');
  const c = makeClicks({ audio: o.audio ?? (() => a.ctx), vibrate: 'vibrate' in o ? o.vibrate : (p) => buzz.push(p), kv, tok, onplay: (s) => heard.push(s) });
  return { c, ...a, buzz, heard, kv };
}

describe('every sound is made from tokens (design/tokens.css)', () => {
  it('each sound has its level, length, pitch and buzz as tokens', () => {
    for (const s of SOUNDS) {
      for (const t of [`--snd-${s}-gain`, `--snd-${s}-dur`, `--snd-${s}-hz`, `--buzz-${s}`]) expect(Number.isFinite(n(t)), t).toBe(true);
      expect(n(`--snd-${s}-gain`)).toBeGreaterThan(0);
      expect(n(`--snd-${s}-gain`)).toBeLessThanOrEqual(1);
    }
    expect(n('--snd-level')).toBeGreaterThan(0);
    expect(n('--snd-level')).toBeLessThanOrEqual(1);
    expect(tokenValue('45ms')).toBeCloseTo(0.045, 9);
    expect(tokenValue('0.2s')).toBeCloseTo(0.2, 9);
    expect(tokenValue(' 0.55 ')).toBe(0.55);
    expect(Number.isNaN(tokenValue(''))).toBe(true);
  });
});

describe('the right sound by name', () => {
  it('lamp, press and tick: a noise burst through a band filter at the sound\'s own pitch', () => {
    for (const s of ['lamp', 'press', 'tick'] as const) {
      const { c, made, buzz, heard } = setUp();
      expect(c.play(s)).toBe(true);
      expect(made.filter((m) => m.kind === 'noise')).toHaveLength(1);
      expect(made.filter((m) => m.kind === 'osc')).toHaveLength(0);
      const f = made.find((m) => m.kind === 'filter')!;
      expect(f.hz).toEqual([n(`--snd-${s}-hz`)]);
      // its level is the sound's own times the overall level
      expect(made.find((m) => m.kind === 'gain')!.hz![0]).toBeCloseTo(n(`--snd-${s}-gain`) * n('--snd-level'), 9);
      expect(made.find((m) => m.kind === 'noise')!.at).toBe(2); // now, not later
      expect(buzz).toEqual([Math.round(n(`--buzz-${s}`) * 1000)]);
      expect(heard).toEqual([s]);
    }
  });
  it('thud: one low note that falls by half', () => {
    const { c, made } = setUp();
    c.play('thud');
    const o = made.filter((m) => m.kind === 'osc');
    expect(o).toHaveLength(1);
    expect(o[0].hz).toEqual([n('--snd-thud-hz'), n('--snd-thud-hz') * n('--snd-thud-fall')]);
    expect(o[0].at).toBe(2);
    expect(made.some((m) => m.kind === 'noise')).toBe(false);
  });
  it('result: a rising pair of notes, the second a gap after the first', () => {
    const { c, made } = setUp();
    c.play('result');
    const o = made.filter((m) => m.kind === 'osc');
    expect(o).toHaveLength(2);
    expect(o[0].hz).toEqual([n('--snd-result-hz')]);
    expect(o[1].hz).toEqual([n('--snd-result-hz-2')]);
    expect(o[1].hz![0]).toBeGreaterThan(o[0].hz![0]);
    expect(o[0].at).toBe(2);
    expect(o[1].at).toBeCloseTo(2 + n('--snd-result-gap'), 9);
  });
  it('the audio context is made once, and woken if the browser left it asleep', () => {
    const a = standIn('suspended');
    let made = 0;
    const c = makeClicks({ audio: () => (made++, a.ctx), kv: null, tok });
    c.play('lamp');
    c.play('tick');
    expect(made).toBe(1);
    expect(a.ctx.resumed()).toBe(2);
    // the noise is made once and reused
    expect(a.made.filter((m) => m.kind === 'buffer')).toHaveLength(1);
  });
  it('refuses a name it has no sound for', () => {
    const { c } = setUp();
    expect(() => c.play('bang' as Sound)).toThrow();
  });
});

describe('a sound a screen makes as it opens plays only after a touch (G-19 review 7)', () => {
  it('within the touch window it plays; long after, or with no touch yet, it is silent', () => {
    const a = standIn();
    let since = Infinity;
    const c = makeClicks({ audio: () => a.ctx, kv: null, tok, sinceTouch: () => since });
    expect(c.afterTouch('thud')).toBe(false); // a cold load: no touch yet
    since = n('--snd-touch-window') * 1000 - 1;
    expect(c.afterTouch('thud')).toBe(true);
    since = n('--snd-touch-window') * 1000 + 1;
    expect(c.afterTouch('thud')).toBe(false);
    expect(a.made.filter((m) => m.kind === 'osc')).toHaveLength(1);
    // with no way to know, it stays silent
    expect(makeClicks({ audio: () => a.ctx, kv: null, tok }).afterTouch('thud')).toBe(false);
  });
  it('an iPhone context left "interrupted" is woken too; a running one is not touched', () => {
    for (const [state, wakes] of [['interrupted', 1], ['suspended', 1], ['running', 0]] as const) {
      const a = standIn(state);
      makeClicks({ audio: () => a.ctx, kv: null, tok }).play('lamp');
      expect(a.ctx.resumed(), state).toBe(wakes);
    }
  });
  it('the noise every burst is cut from is longer than any burst, and its shape is tokens', () => {
    for (const s of ['press', 'lamp', 'tick']) expect(n('--snd-noise-len')).toBeGreaterThan(n(`--snd-${s}-dur`));
    expect(n('--snd-band-q')).toBeGreaterThan(0);
    expect(n('--snd-thud-fall')).toBeGreaterThan(0);
    expect(n('--snd-thud-fall')).toBeLessThan(1);
  });
});

describe('silent when muted', () => {
  it('makes nothing and buzzes nothing; the choice is kept on the device; sound starts on', () => {
    const fresh = setUp();
    expect(fresh.c.muted).toBe(false); // starts on
    const { c, made, buzz, heard, kv } = setUp({ muted: true });
    expect(c.muted).toBe(true);
    for (const s of SOUNDS) expect(c.play(s)).toBe(false);
    expect(made).toEqual([]);
    expect(buzz).toEqual([]);
    expect(heard).toEqual([]);
    c.setMuted(false);
    expect(kv!.getItem(MUTE_KEY)).toBe('on');
    expect(c.play('lamp')).toBe(true);
    c.setMuted(true);
    expect(kv!.getItem(MUTE_KEY)).toBe('off');
    // a new visit reads it back
    expect(makeClicks({ audio: () => null, kv: kv!, tok }).muted).toBe(true);
    // a test link keeps it in memory instead, read afresh from there (review 9)
    const memory = new MemoryKV();
    c.keepIn(memory);
    expect(c.muted).toBe(false);
    c.setMuted(true);
    expect(memory.getItem(MUTE_KEY)).toBe('off');
    expect(kv!.getItem(MUTE_KEY)).toBe('off'); // the device's own choice is untouched
  });
});

describe('no throw where audio, vibration or the store is missing', () => {
  it('no audio context at all, or one that throws when made or used', () => {
    for (const audio of [() => null, () => { throw new Error('no audio'); }, () => ({ ...standIn().ctx, createGain: () => { throw new Error('broken'); } })]) {
      const { c, buzz, heard } = setUp({ audio: audio as () => AudioContextLike | null });
      for (const s of SOUNDS) expect(() => c.play(s)).not.toThrow();
      expect(buzz).toHaveLength(SOUNDS.length); // the buzz still goes
      expect(heard).toHaveLength(SOUNDS.length);
    }
  });
  it('no vibration (an iPhone), or a vibration that throws', () => {
    for (const vibrate of [undefined, () => { throw new Error('blocked'); }]) {
      const { c, made } = setUp({ vibrate });
      for (const s of SOUNDS) expect(() => c.play(s)).not.toThrow();
      expect(made.length).toBeGreaterThan(0); // the sound still plays
    }
  });
  it('no store, or a store that throws', () => {
    const broken = { getItem: () => { throw new Error('locked'); }, setItem: () => { throw new Error('locked'); }, removeItem: () => undefined };
    for (const kv of [null, broken]) {
      const c = makeClicks({ audio: () => null, kv: kv as never, tok });
      expect(c.muted).toBe(false);
      expect(() => c.setMuted(true)).not.toThrow();
      expect(c.muted).toBe(true); // kept for this visit
      expect(c.play('lamp')).toBe(false);
    }
  });
  it('the module loads where there is no window (a test, a server) and its click is silent', async () => {
    const m = await import('../src/lib/click');
    expect(() => m.click('lamp')).not.toThrow();
  });
});
