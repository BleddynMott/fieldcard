// G-21 Part B: the sound by object, with a stand-in audio context. Each sound plays its own
// recording(s) at its own token level and time, silent when muted, the house starting on the first
// touch, moving with the game and following the mute lamp, and nothing thrown where audio, a file,
// vibration or the device's store is missing. Every token the module asks for is read from
// design/tokens.css itself, so a missing token fails here.
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { crowdFor, FILES, makeClicks, MUTE_KEY, SOUNDS, tokenValue, type AudioContextLike, type FileName, type Sound } from '../src/lib/click';
import { MemoryKV } from '../src/lib/store';

const css = readFileSync(new URL('../design/tokens.css', import.meta.url), 'utf8');
const TOKENS = new Map([...css.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
const tok = (name: string) => TOKENS.get(name) ?? '';
const n = (name: string) => tokenValue(tok(name));

type Played = { file: FileName; at: number; stop?: number; gain: number; loop: boolean; ramps: number[] };
/** A stand-in recording's length: the house loop 24 s, a crowd 6 s, the rest 1 s. */
const lengthOf = (f: string) => (f === 'house' ? 24 : f.startsWith('crowd') ? 6 : 1);

/** An audio context that records each recording started. Its buffers are their file names. */
function standIn(state = 'running') {
  const played: Played[] = [];
  let resumed = 0;
  let suspended = 0;
  const node = () => ({ connect: () => undefined });
  const param = (ramps: number[]) => ({
    value: 0,
    setValueAtTime() {},
    linearRampToValueAtTime(v: number, t: number) { ramps.push(v, t); },
    setTargetAtTime(v: number) { ramps.push(v); },
    cancelScheduledValues() {},
  });
  const gains: { gain: ReturnType<typeof param>; ramps: number[] }[] = [];
  const ctx: AudioContextLike & { resumed: () => number; suspended: () => number } = {
    state,
    currentTime: 2,
    destination: node(),
    resume: async () => { resumed++; },
    suspend: async () => { suspended++; },
    resumed: () => resumed,
    suspended: () => suspended,
    createGain: () => { const ramps: number[] = []; const g = { ...node(), gain: param(ramps) }; gains.push({ gain: g.gain, ramps }); return g; },
    createBufferSource: () => {
      const src = {
        ...node(),
        buffer: null as unknown,
        loop: false,
        start(t: number) {
          played.push({ file: (src.buffer as { name: FileName }).name, at: t, gain: NaN, loop: src.loop, ramps: [] });
        },
        stop(t?: number) { const p = played.find((x) => x.file === (src.buffer as { name: FileName }).name && x.stop === undefined); if (p) p.stop = t; },
      };
      return src;
    },
    decodeAudioData: async (b: ArrayBuffer) => {
      const name = new TextDecoder().decode(new Uint8Array(b));
      return { duration: lengthOf(name), name } as never;
    },
  };
  return { ctx, played, gains };
}
/** Loads a file as its own name (the stand-in decodes it back to the name). */
const load = (f: FileName) => Promise.resolve(new TextEncoder().encode(f).buffer as ArrayBuffer);

async function setUp(o: { muted?: boolean; audio?: () => AudioContextLike | null; vibrate?: ((p: number | number[]) => unknown) | undefined; kv?: MemoryKV | null; load?: (f: FileName) => Promise<ArrayBuffer> } = {}) {
  const a = standIn();
  const buzz: (number | number[])[] = [];
  const heard: Sound[] = [];
  const started: boolean[] = [];
  const house: string[] = [];
  const kv = o.kv === undefined ? new MemoryKV() : o.kv;
  if (o.muted && kv) kv.setItem(MUTE_KEY, 'off');
  const c = makeClicks({ audio: o.audio ?? (() => a.ctx), load: o.load ?? load, vibrate: 'vibrate' in o ? o.vibrate : (p) => buzz.push(p), kv, tok, onplay: (s, st) => (heard.push(s), started.push(st)), onhouse: (m, on) => house.push(`${m}:${on}`) });
  return { c, ...a, buzz, heard, started, house, kv };
}
/** Plays once to make the context and load the files, waits for them, and forgets that play. */
async function warm(s: Awaited<ReturnType<typeof setUp>>) {
  s.c.play('tick');
  await s.c.loaded();
  s.played.length = 0;
  s.buzz.length = 0;
  s.heard.length = 0;
}
const sounds = (p: Played[]) => p.filter((x) => x.file !== 'house');

describe('every sound is made from tokens (design/tokens.css) and recordings (src/assets/sound/)', () => {
  it('each sound has its level and buzz as tokens; each file is in the app', () => {
    for (const s of SOUNDS) {
      expect(Number.isFinite(n(`--buzz-${s}`)), `--buzz-${s}`).toBe(true);
      if (s === 'crowd' || s === 'double' || s === 'flaps') continue;
      expect(n(`--snd-${s}-gain`), `--snd-${s}-gain`).toBeGreaterThan(0);
      expect(n(`--snd-${s}-gain`)).toBeLessThanOrEqual(1);
    }
    for (const f of FILES) expect(existsSync(new URL(`../src/assets/sound/${f}.mp3`, import.meta.url)), f).toBe(true);
    expect(n('--snd-level')).toBeGreaterThan(0);
    expect(n('--snd-level')).toBeLessThanOrEqual(1);
    expect(tokenValue('45ms')).toBeCloseTo(0.045, 9);
    expect(tokenValue('0.2s')).toBeCloseTo(0.2, 9);
    expect(tokenValue(' 0.55 ')).toBe(0.55);
    expect(Number.isNaN(tokenValue(''))).toBe(true);
  });
  it('every file is named in SOURCES.md (its licence is written down)', () => {
    const src = readFileSync(new URL('../design/sound/SOURCES.md', import.meta.url), 'utf8');
    expect(src).toContain('src/assets/sound/');
    for (const f of FILES) expect(src.includes(`\`${f}.mp3\``), f).toBe(true);
  });
});

describe('the right recording by name, on the touch itself', () => {
  it('one file each: press, tick, right, wrong, lever, sign, curtain, needle', async () => {
    for (const s of ['press', 'tick', 'right', 'wrong', 'lever', 'sign', 'curtain', 'needle'] as const) {
      const t = await setUp();
      await warm(t);
      expect(t.c.play(s)).toBe(true);
      const p = sounds(t.played);
      expect(p.map((x) => x.file), s).toEqual([s]);
      expect(p[0].at).toBe(2); // now, not later
      expect(t.buzz).toEqual([Math.round(n(`--buzz-${s}`) * 1000)]);
      expect(t.heard).toEqual([s]);
    }
  });
  it('the lamp is cut short, so quick taps do not pile up', async () => {
    const t = await setUp();
    await warm(t);
    t.c.play('lamp');
    const p = sounds(t.played);
    expect(p.map((x) => x.file)).toEqual(['lamp']);
    expect(p[0].stop).toBeCloseTo(2 + Math.min(lengthOf('lamp'), n('--snd-lamp-dur')), 9);
  });
  it('double: the lever, then the bell after it; flaps: the run, then the small bell', async () => {
    for (const [s, files, at] of [['double', ['lever', 'double-bell'], '--snd-double-bell-at'], ['flaps', ['flaps', 'flaps-bell'], '--snd-flaps-bell-at']] as const) {
      const t = await setUp();
      await warm(t);
      t.c.play(s);
      const p = sounds(t.played);
      expect(p.map((x) => x.file)).toEqual(files);
      expect(p[0].at).toBe(2);
      expect(p[1].at).toBeCloseTo(2 + n(at), 9);
    }
  });
  it('crowd: a few hands, a theatre or an ovation by how many you beat; longer and louder with more', async () => {
    const lo = crowdFor(10, n), mid = crowdFor(60, n), hi = crowdFor(95, n);
    expect([lo.file, mid.file, hi.file]).toEqual(['crowd-small', 'crowd-theatre', 'crowd-ovation']);
    expect(crowdFor(n('--snd-crowd-mid'), n).file).toBe('crowd-theatre');
    expect(crowdFor(n('--snd-crowd-high'), n).file).toBe('crowd-ovation');
    expect(lo.dur).toBeLessThan(mid.dur);
    expect(mid.dur).toBeLessThan(hi.dur);
    expect(lo.gain).toBeLessThan(hi.gain);
    expect(crowdFor(-40, n)).toEqual(crowdFor(0, n)); // held to 0 to 100
    expect(crowdFor(140, n)).toEqual(crowdFor(100, n));
    expect(crowdFor(NaN, n).file).toBe('crowd-small');
    const t = await setUp();
    await warm(t);
    t.c.play('crowd', 95);
    const p = sounds(t.played);
    expect(p.map((x) => x.file)).toEqual(['crowd-ovation']);
    expect(p[0].stop).toBeCloseTo(2 + hi.dur, 9);
  });
  it('after a lever, bank or double, the crowd waits for the lever to finish; otherwise it comes at once', async () => {
    for (const s of ['lever', 'double'] as const) {
      const t = await setUp();
      await warm(t);
      t.c.play(s);
      t.c.play('crowd', 95);
      const crowd = sounds(t.played).find((x) => x.file === 'crowd-ovation')!;
      expect(crowd.at, s).toBeCloseTo(2 + lengthOf('lever') + n('--snd-crowd-after-lever'), 9);
    }
    const t = await setUp();
    await warm(t);
    t.c.play('crowd', 95);
    expect(sounds(t.played)[0].at).toBe(2);
  });
  it('the crowd is quieter than every other sound at its loudest, and swells in', () => {
    expect(n('--snd-crowd-gain-max')).toBeLessThan(1);
    expect(n('--snd-crowd-in')).toBeGreaterThan(0);
  });
  it('the audio context is made once, and woken if the browser left it asleep; the files load once', async () => {
    const a = standIn('suspended');
    let made = 0;
    let loads = 0;
    const c = makeClicks({ audio: () => (made++, a.ctx), load: (f) => (loads++, load(f)), kv: null, tok });
    c.play('lamp');
    c.play('tick');
    await c.loaded();
    expect(made).toBe(1);
    expect(a.ctx.resumed()).toBe(2);
    expect(loads).toBe(FILES.length);
  });
  it('a sound asked for before its file is in is silent, never thrown; a file that will not load stays silent', async () => {
    const t = await setUp({ load: (f) => (f === 'press' ? Promise.reject(new Error('404')) : load(f)) });
    expect(() => t.c.play('press')).not.toThrow(); // nothing loaded yet
    await t.c.loaded();
    t.played.length = 0;
    expect(t.c.play('press')).toBe(true);
    expect(sounds(t.played)).toEqual([]);
    t.c.play('tick');
    expect(sounds(t.played).map((x) => x.file)).toEqual(['tick']);
  });
  it('refuses a name it has no sound for', async () => {
    const { c } = await setUp();
    expect(() => c.play('bang' as Sound)).toThrow();
  });
});

describe('heard from the first touch (G-21 review B3, B4, B5)', () => {
  it('primed at page load, the files are in before any touch, and the first touch starts its recording', async () => {
    const t = await setUp();
    t.c.prime();
    await t.c.loaded();
    expect(t.played).toEqual([]); // nothing plays, not even the house, before a touch
    t.c.play('press');
    expect(sounds(t.played).map((x) => x.file)).toEqual(['press']);
    expect(t.started).toEqual([true]);
    expect(t.played.filter((x) => x.file === 'house')).toHaveLength(1); // the house comes in on that touch
  });
  it('a sound before its file is in is told as not started', async () => {
    const t = await setUp();
    t.c.play('press'); // makes the context; nothing decoded yet
    expect(t.started).toEqual([false]);
  });
  it('a gesture that counts wakes a sleeping context; a hidden page puts it to sleep and wakes it on its return', async () => {
    const a = standIn('suspended');
    const c = makeClicks({ audio: () => a.ctx, load, kv: null, tok });
    c.wake(); // no context yet: nothing to wake
    expect(a.ctx.resumed()).toBe(0);
    c.prime();
    const r = a.ctx.resumed();
    c.wake();
    expect(a.ctx.resumed()).toBe(r + 1);
    c.hidden(true);
    expect(a.ctx.suspended()).toBe(1);
    c.hidden(false);
    expect(a.ctx.resumed()).toBe(r + 2);
  });
});

describe('round 2 of the review', () => {
  it('a muted visit loads nothing and wakes nothing; turning sound on loads the files', async () => {
    const a = standIn('suspended');
    let made = 0;
    let loads = 0;
    const kv = new MemoryKV();
    kv.setItem(MUTE_KEY, 'off');
    const c = makeClicks({ audio: () => (made++, a.ctx), load: (f) => (loads++, load(f)), kv, tok });
    c.prime();
    c.wake();
    c.hidden(false);
    expect([made, loads, a.ctx.resumed()]).toEqual([0, 0, 0]);
    c.setMuted(false);
    await c.loaded();
    expect(made).toBe(1);
    expect(loads).toBe(FILES.length);
  });
  it('a hidden page sleeps even when muted, and a muted return does not wake it', () => {
    const a = standIn('running');
    const kv = new MemoryKV();
    const c = makeClicks({ audio: () => a.ctx, load, kv, tok });
    c.prime();
    c.setMuted(true);
    const r = a.ctx.resumed();
    c.hidden(true);
    c.hidden(false);
    expect(a.ctx.suspended()).toBe(1);
    expect(a.ctx.resumed()).toBe(r);
  });
  it('double and flaps still play their bell when the first file is missing, and say they started', async () => {
    for (const [s, missing, bell] of [['double', 'lever', 'double-bell'], ['flaps', 'flaps', 'flaps-bell']] as const) {
      const t = await setUp({ load: (f) => (f === missing ? Promise.reject(new Error('404')) : load(f)) });
      await warm(t);
      t.c.play(s);
      expect(sounds(t.played).map((x) => x.file), s).toEqual([bell]);
      expect(t.started.at(-1)).toBe(true);
    }
  });
  it('a setup that fails is tried again on the next sound, on the same context (never one a touch)', async () => {
    const a = standIn();
    let fail = true;
    const ctx = { ...a.ctx, createGain: () => { if (fail) { fail = false; throw new Error('not yet'); } return a.ctx.createGain(); } };
    let made = 0;
    const c = makeClicks({ audio: () => (made++, ctx), load, kv: null, tok });
    expect(() => c.play('press')).not.toThrow();
    c.play('press');
    await c.loaded();
    expect(made).toBe(1);
    c.play('press');
    expect(sounds(a.played).map((x) => x.file)).toEqual(['press']);
  });
  it('the clock tick is cut short, and at most one starts a gap, so a fast push never piles up', async () => {
    const t = await setUp();
    await warm(t);
    t.c.play('clock');
    expect(sounds(t.played)[0].stop).toBeCloseTo(2 + Math.min(lengthOf('clock'), n('--snd-clock-dur')), 9);
    t.c.play('clock'); // the same instant: skipped
    expect(sounds(t.played)).toHaveLength(1);
    expect(t.started.at(-1)).toBe(false);
    t.ctx.currentTime = 2 + n('--snd-clock-gap');
    t.c.play('clock');
    expect(sounds(t.played)).toHaveLength(2);
  });
  it('a test link on a device left muted loads the files as it takes sound back, so the first touch is heard', async () => {
    const a = standIn();
    const kv = new MemoryKV();
    kv.setItem(MUTE_KEY, 'off');
    const c = makeClicks({ audio: () => a.ctx, load, kv, tok });
    c.prime();
    expect(await c.loaded()).toBe(false); // muted: nothing loads
    c.keepIn(new MemoryKV());
    expect(await c.loaded()).toBe(true);
    c.play('press');
    expect(sounds(a.played).map((x) => x.file)).toEqual(['press']);
  });
  it('a game-set flap number comes up within the touch window (F11 rides on afterTouch)', () => {
    expect(n('--dur-step')).toBeLessThan(n('--snd-touch-window'));
  });
});

describe('the house: on with the first touch, down in play, up on a result, off with the mute lamp', () => {
  it('starts looping once the first touch has loaded it, and moves with the game', async () => {
    const t = await setUp();
    expect(t.played).toEqual([]); // nothing before a touch
    t.c.house('play'); // a game can begin before any sound: still silent
    expect(t.played).toEqual([]);
    t.c.play('press');
    await t.c.loaded();
    const bed = t.played.filter((x) => x.file === 'house');
    expect(bed).toHaveLength(1);
    expect(bed[0].loop).toBe(true);
    expect(t.house.at(-1)).toBe('play:true');
    // its level: settled under play, lifted on a result, back between games
    const g = t.gains.find((x) => x.ramps.includes(n('--snd-house-gain') * n('--snd-house-settle')));
    expect(g, 'the house to come in at its settled level').toBeTruthy();
    t.c.house('reveal');
    expect(g!.ramps.at(-1)).toBeCloseTo(n('--snd-house-gain') * n('--snd-house-lift'), 9);
    t.c.house('rest');
    expect(g!.ramps.at(-1)).toBeCloseTo(n('--snd-house-gain'), 9);
    t.c.play('tick');
    expect(t.played.filter((x) => x.file === 'house')).toHaveLength(1); // one house, not one a touch
  });
  it('the mute lamp stops it, and brings it back', async () => {
    const t = await setUp();
    t.c.play('press');
    await t.c.loaded();
    t.c.setMuted(true);
    expect(t.played.find((x) => x.file === 'house')!.stop).toBeGreaterThan(2);
    expect(t.house.at(-1)).toBe('rest:false');
    t.c.setMuted(false);
    expect(t.played.filter((x) => x.file === 'house')).toHaveLength(2);
    expect(t.house.at(-1)).toBe('rest:true');
  });
  it('muted from the start, the first touch starts nothing', async () => {
    const t = await setUp({ muted: true });
    t.c.play('press');
    await t.c.loaded();
    expect(t.played).toEqual([]);
  });
  it('its levels are tokens: settled under 1, lifted over it', () => {
    expect(n('--snd-house-settle')).toBeLessThan(1);
    expect(n('--snd-house-lift')).toBeGreaterThan(1);
    for (const k of ['--snd-house-ramp', '--snd-house-in', '--snd-house-out']) expect(n(k), k).toBeGreaterThan(0);
  });
});

describe('a sound a screen makes as it opens plays only after a touch (G-19 review 7)', () => {
  it('within the touch window it plays; long after, or with no touch yet, it is silent', async () => {
    const a = standIn();
    let since = Infinity;
    const c = makeClicks({ audio: () => a.ctx, load, kv: null, tok, sinceTouch: () => since });
    expect(c.afterTouch('sign')).toBe(false); // a cold load: no touch yet
    since = n('--snd-touch-window') * 1000 - 1;
    expect(c.afterTouch('sign')).toBe(true);
    since = n('--snd-touch-window') * 1000 + 1;
    expect(c.afterTouch('curtain')).toBe(false);
    // with no way to know, it stays silent
    expect(makeClicks({ audio: () => a.ctx, load, kv: null, tok }).afterTouch('sign')).toBe(false);
  });
  it('an iPhone context left "interrupted" is woken too; a running one is not touched', () => {
    for (const [state, wakes] of [['interrupted', 1], ['suspended', 1], ['running', 0]] as const) {
      const a = standIn(state);
      makeClicks({ audio: () => a.ctx, load, kv: null, tok }).play('lamp');
      expect(a.ctx.resumed(), state).toBe(wakes);
    }
  });
});

describe('silent when muted', () => {
  it('makes nothing and buzzes nothing; the choice is kept on the device; sound starts on', async () => {
    const fresh = await setUp();
    expect(fresh.c.muted).toBe(false); // starts on
    const { c, played, buzz, heard, kv } = await setUp({ muted: true });
    expect(c.muted).toBe(true);
    for (const s of SOUNDS) expect(c.play(s)).toBe(false);
    expect(played).toEqual([]);
    expect(buzz).toEqual([]);
    expect(heard).toEqual([]);
    c.setMuted(false);
    expect(kv!.getItem(MUTE_KEY)).toBe('on');
    expect(c.play('lamp')).toBe(true);
    c.setMuted(true);
    expect(kv!.getItem(MUTE_KEY)).toBe('off');
    // a new visit reads it back
    expect(makeClicks({ audio: () => null, load, kv: kv!, tok }).muted).toBe(true);
    // a test link keeps it in memory instead, read afresh from there (review 9)
    const memory = new MemoryKV();
    c.keepIn(memory);
    expect(c.muted).toBe(false);
    c.setMuted(true);
    expect(memory.getItem(MUTE_KEY)).toBe('off');
    expect(kv!.getItem(MUTE_KEY)).toBe('off'); // the device's own choice is untouched
  });
});

describe('no throw where audio, a file, vibration or the store is missing', () => {
  it('no audio context at all, or one that throws when made or used', async () => {
    for (const audio of [() => null, () => { throw new Error('no audio'); }, () => ({ ...standIn().ctx, createGain: () => { throw new Error('broken'); } })]) {
      const { c, buzz, heard } = await setUp({ audio: audio as () => AudioContextLike | null });
      for (const s of SOUNDS) expect(() => c.play(s)).not.toThrow();
      await c.loaded();
      for (const s of SOUNDS) expect(() => c.play(s)).not.toThrow();
      expect(() => c.house('reveal')).not.toThrow();
      expect(() => c.setMuted(true)).not.toThrow();
      expect(buzz).toHaveLength(SOUNDS.length * 2); // the buzz still goes
      expect(heard).toHaveLength(SOUNDS.length * 2);
    }
  });
  it('no vibration (an iPhone), or a vibration that throws', async () => {
    for (const vibrate of [undefined, () => { throw new Error('blocked'); }]) {
      const t = await setUp({ vibrate });
      await warm(t);
      for (const s of SOUNDS) expect(() => t.c.play(s)).not.toThrow();
      expect(sounds(t.played).length).toBeGreaterThan(0); // the sound still plays
    }
  });
  it('no store, or a store that throws', () => {
    const broken = { getItem: () => { throw new Error('locked'); }, setItem: () => { throw new Error('locked'); }, removeItem: () => undefined };
    for (const kv of [null, broken]) {
      const c = makeClicks({ audio: () => null, load, kv: kv as never, tok });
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
