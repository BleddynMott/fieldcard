// G-24 ruling 278: the curtains as heavy cloth (src/lib/cloth.ts). The motion is judged by eye on
// his phone; these hold what must be true whatever it looks like.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { cubicBezier, easeFrom, halfPaths, makeCloth, packFrom } from '../src/lib/cloth';

// the curtain's own tokens, read from design/tokens.css, so a change there is tested here (review 2, G)
const css = readFileSync(new URL('../design/tokens.css', import.meta.url), 'utf8');
const token = (name: string) => {
  const m = new RegExp(`${name}:\\s*([^;]+);`).exec(css);
  if (!m) throw new Error(`tokens.css has no ${name}`);
  return m[1].trim();
};
const ms = (v: string) => (v.endsWith('ms') ? parseFloat(v) : parseFloat(v) * 1000);
const ease = easeFrom(token('--ease-curtain'));
const pack = packFrom(token('--curtain-gather'), 198);
const opts = { travel: ms(token('--dur-curtain')), stagger: ms(token('--dur-curtain-stagger')), trail: ms(token('--dur-curtain-trail')), pack: pack ?? 0, ease: ease ?? ((u: number) => u) };

it('the curtain tokens read: an easing, a gather, three timings', () => {
  expect(ease).not.toBeNull();
  expect(pack).not.toBeNull();
  expect(opts.travel).toBeGreaterThan(0);
  expect(opts.stagger).toBeLessThan(opts.travel);
  expect(opts.trail).toBeGreaterThanOrEqual(0);
});
const allX = (fr: ReturnType<ReturnType<typeof makeCloth>['step']>) => fr.edges.flat().map((q) => q.x);

describe('the cloth (ruling 278)', () => {
  it('starts closed: straight folds across its half, the middle edge at the half, not done', () => {
    const c = makeCloth(opts);
    const fr = c.step(0);
    expect(fr.done).toBe(false);
    expect(fr.edges.length).toBe(7); // six folds a side
    fr.edges.forEach((e, k) => e.forEach((q) => expect(q.x).toBeCloseTo((k * 198) / 6, 9)));
    expect(fr.edges[0][0].y).toBe(0);
    expect(fr.edges[0][5].y).toBe(720);
  });

  it('is done by the end of its trail at the latest, and never swings past the middle', () => {
    const c = makeCloth(opts);
    let fr = c.step(0);
    let most = -Infinity;
    for (let t = 16; t <= opts.travel + opts.trail + 16; t += 16) {
      fr = c.step(t);
      most = Math.max(most, ...allX(fr));
      if (fr.done) break;
    }
    expect(fr.done).toBe(true);
    expect(most).toBeLessThanOrEqual(198 + 1e-9);
  });

  it('leaves the stage on its own, before the cap, its shadow already faded (review 1)', () => {
    const c = makeCloth(opts);
    let t = 0;
    let fr = c.step(0);
    while (!fr.done && t < opts.travel + opts.trail + 100) fr = c.step((t += 16));
    expect(t).toBeLessThan(opts.travel + opts.trail); // measured ~1344 ms on today's tokens; the cap is travel + trail
    expect(fr.ended).toBe('gone');
    expect(Math.max(...allX(fr))).toBeLessThan(0);
    expect(fr.shade).toBe(0);
    expect(makeCloth(opts).step(0).shade).toBe(1);
  });

  it('catches up at most to its end: a page hidden for an hour comes back at once, done (review 1)', () => {
    const c = makeCloth(opts);
    c.step(0);
    const at = performance.now();
    const fr = c.step(3_600_000);
    expect(performance.now() - at).toBeLessThan(50);
    expect(fr.done).toBe(true);
  });

  it('the middle edge leads; the hem trails its top while it moves', () => {
    const c = makeCloth(opts);
    const fr = c.step(550);
    const lead = fr.edges[6];
    expect(lead[0].x).toBeLessThan(198); // moving
    expect(lead[5].x).toBeGreaterThan(lead[0].x + 5); // the hem behind the top, towards the middle
    // the cloth by the wing has moved least
    expect(198 / 6 - fr.edges[1][0].x).toBeLessThan(198 - lead[0].x);
  });

  it('bunches: the folds narrow towards the wing as it draws back', () => {
    const fr = makeCloth(opts).step(900);
    expect(Math.max(...fr.bunch)).toBeGreaterThan(0.5);
    fr.bunch.forEach((b) => expect(b).toBeGreaterThanOrEqual(0));
  });

  it('moves the same however the frames fall (a fixed step)', () => {
    const a = makeCloth(opts);
    const b = makeCloth(opts);
    for (let t = 0; t <= 900; t += 16.7) a.step(t);
    for (let t = 0; t <= 900; t += 33.4) b.step(t);
    const fa = a.step(900);
    const fb = b.step(900);
    expect(allX(fa)).toEqual(allX(fb));
  });

  it('keeps its shadow while the edge is still on the stage (review 2, A)', () => {
    const c = makeCloth(opts);
    for (let t = 0; t <= 900; t += 16) {
      const fr = c.step(t);
      const hem = fr.edges[6][5].x;
      if (hem > 100) expect(fr.shade, `at ${t} ms the hem is at ${hem.toFixed(0)}`).toBeGreaterThan(0.3);
    }
  });

  it('holds bad timings and gathers in range rather than refusing them, so a game always opens (review 1, review 2 I)', () => {
    const bads = [{ stagger: 1100 }, { travel: 250, stagger: 300 }, { travel: 0 }, { trail: -5 }, { stagger: Number.NaN }, { travel: Number.NaN }, { trail: Number.NaN }, { trail: Infinity }, { pack: -44 }, { pack: 4356 }, { pack: Number.NaN }];
    for (const bad of bads) {
      const c = makeCloth({ ...opts, ...bad });
      let t = 0;
      let fr = c.step(0);
      while (!fr.done && t < 5000) {
        fr = c.step((t += 16));
        // held, not broken: every point stays a number (review 3: a NaN cloth is only ever done at the cap)
        expect(fr.edges.flat().every((q) => Number.isFinite(q.x) && Number.isFinite(q.y)), JSON.stringify(bad)).toBe(true);
      }
      expect(fr.done, JSON.stringify(bad)).toBe(true);
      if ('pack' in bad) expect(fr.ended, JSON.stringify(bad)).toBe('gone');
      // and a hidden page still comes back at once (review 3: an Infinity trail must not lift the cap)
      const at = performance.now();
      makeCloth({ ...opts, ...bad }).step(3_600_000);
      expect(performance.now() - at, JSON.stringify(bad)).toBeLessThan(50);
    }
  });

  it('draws six folds a half, a hem and the edge shadow; the right half mirrors the left', () => {
    const fr = makeCloth(opts).step(0);
    const L = halfPaths(fr, false);
    const R = halfPaths(fr, true);
    expect(L.folds.length).toBe(6);
    expect(L.folds[0].d.startsWith('M0.0 0.0')).toBe(true);
    expect(R.folds[0].d.startsWith('M390.0 0.0')).toBe(true);
    expect(L.hem.startsWith('M0.0 720.0')).toBe(true);
    expect(R.shade.startsWith('M192.0 0.0')).toBe(true);
  });
});

describe('the curtain easing', () => {
  it('is CSS cubic-bezier: 0 and 1 at the ends, rising between', () => {
    const e = cubicBezier(0.55, 0, 0.25, 1);
    expect(e(0)).toBe(0);
    expect(e(1)).toBe(1);
    let last = 0;
    for (let u = 0.05; u < 1; u += 0.05) {
      expect(e(u)).toBeGreaterThanOrEqual(last);
      last = e(u);
    }
    expect(e(0.5)).toBeCloseTo(0.5, 0); // slow start, fast middle, slow end: near half at half
    expect(cubicBezier(0, 0, 1, 1)(0.3)).toBeCloseTo(0.3, 6); // linear
  });
  it('refuses malformed or out-of-range numbers, as CSS does; reads exponents and any case (review 2, D)', () => {
    expect(easeFrom('cubic-bezier(1.2.3, 0, 1, 1)')).toBeNull();
    expect(easeFrom('cubic-bezier(-, 0, 1, 1)')).toBeNull();
    expect(easeFrom('cubic-bezier(., 0, 1, 1)')).toBeNull();
    expect(easeFrom('cubic-bezier(1.5, 0, 1, 1)')).toBeNull(); // x outside 0..1
    expect(easeFrom('cubic-bezier(0, 0, -0.1, 1)')).toBeNull();
    expect(easeFrom('cubic-bezier(.55, 1.4, .25, 1)')).not.toBeNull(); // y may overshoot
    expect(easeFrom('cubic-bezier(1e-1, 0, 1, 1)')!(0.5)).toBeCloseTo(cubicBezier(0.1, 0, 1, 1)(0.5), 9);
    expect(easeFrom('EASE-IN')!(0.5)).toBeCloseTo(cubicBezier(0.42, 0, 1, 1)(0.5), 9);
    expect(easeFrom('cubic-bezier(+.55, 0, .25, 1)')).not.toBeNull(); // CSS allows the sign (review 3)
    expect(easeFrom('cubic-bezier(.55, 0, .25, 1.)')).toBeNull(); // CSS does not allow "1."
    expect(easeFrom('cubic-bezier(.55, 1e400, .25, 1)')).toBeNull(); // Infinity
  });
  it('reads the token as written: cubic-bezier or a named easing; anything else is null, for the caller to say so', () => {
    expect(easeFrom('cubic-bezier(0, 0, 1, 1)')!(0.3)).toBeCloseTo(0.3, 6);
    expect(easeFrom(' cubic-bezier(.55, 0, .25, 1) ')!(0.3)).toBeCloseTo(cubicBezier(0.55, 0, 0.25, 1)(0.3), 9);
    expect(easeFrom('ease-in-out')!(0.3)).toBeCloseTo(cubicBezier(0.42, 0, 0.58, 1)(0.3), 9);
    expect(easeFrom('linear')!(0.3)).toBeCloseTo(0.3, 6);
    expect(easeFrom('')).toBeNull();
    expect(easeFrom('steps(4)')).toBeNull();
  });
});

describe('the gather token (review 2, E)', () => {
  it('is a share of the half, as a fraction or a percentage', () => {
    expect(packFrom('.22', 198)).toBeCloseTo(43.56, 9);
    expect(packFrom(' 22% ', 198)).toBeCloseTo(43.56, 9);
    expect(packFrom('0', 198)).toBe(0);
    expect(packFrom('1', 198)).toBe(198);
    expect(packFrom('2.2e+1%', 198)).toBeCloseTo(43.56, 9);
  });
  it('is null when it is not one, or outside 0..1', () => {
    for (const bad of ['', '22', '-.22', '150%', 'abc', '.2.2', '22px']) expect(packFrom(bad, 198), bad).toBeNull();
  });
});
