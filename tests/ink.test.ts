// G-20 F: INK, the Stroop game (src/lib/rules/for-ink.ts). The day's twelve words, the play's
// score by hand and over 60 cards, each guess's Hunch by hand. G-24 (his picks D3 and G1): fewer
// clashing words (3 on a Monday to 5 on a Sunday) and one guess on every card, G3 (how many got all
// twelve right). G1 and G2 stay in the rules (rulings 184, 188) and are tested here on G-20's
// settings, passed in as G20.
import { describe, expect, it } from 'vitest';
import { dayOfCard, weekdayStep } from '../src/lib/card';
import { fieldDay, placeOf, STEPS, type StepResult } from '../src/lib/rules/for-day';
import {
  crowdAllRight,
  crowdSlower,
  inkAxis,
  dialOf,
  inkCard,
  inkColumn,
  inkExample,
  inkRevealWords,
  inkDrawFact,
  inkDrawings,
  inkField,
  inkFieldHunch,
  inkFieldPaid,
  inkForm,
  inkGuessScore,
  inkHands,
  inkOutcome,
  inkPile,
  inkTally,
  INK_NAMES,
  nearHunch,
  type InkCard,
  type InkTap,
} from '../src/lib/rules/for-ink';
import { inkParams } from '../src/lib/rules/for-ink';
import { overlap } from '../src/lib/reads';
import { strokeToBins } from '../src/lib/rules/read';

const cards = Array.from({ length: 60 }, (_, i) => i + 1);
/** G-20's settings, before G-24's D3 and G1: 6 to 9 clashes, the guess rotating G1, G2, G3. */
const G20 = { ...inkParams(), clashMonday: 6, clashStepPerDay: 0.5, forms: ['slower', 'draw', 'all'] as ('slower' | 'draw' | 'all')[] };
const right = (c: InkCard, ms: number): InkTap[] => c.words.map((w) => ({ ink: w.ink, ms }));

describe("the day's twelve words", () => {
  it('card 1 by hand: a Thursday, four clash, a word stays up 2.4 s (G-24 D3)', () => {
    const c = inkCard(1);
    expect(c.step).toBe(3); // Thursday
    // 3 clash on a Monday and 0.34 of a word more a day: 3 + 1.02 = 4.02, rounded to 4
    expect(c.clashes).toBe(4);
    // 3000 ms on a Monday, 200 less a day: 3000 - 600
    expect(c.wordMs).toBe(2400);
    // re-pinned by hand for G-24: words 1, 5, 7 and 8 clash, the other eight match
    expect(c.words.map((w) => `${INK_NAMES[w.word]}/${INK_NAMES[w.ink]}`)).toEqual([
      'RED/BLUE', 'BLUE/BLUE', 'RED/RED', 'BLUE/BLUE', 'GREEN/BLUE', 'RED/RED',
      'ORANGE/GREEN', 'RED/BLUE', 'BLUE/BLUE', 'GREEN/GREEN', 'ORANGE/ORANGE', 'BLUE/BLUE',
    ]);
    // G-20's settings still make G-20's eight
    expect(inkCard(1, G20).clashes).toBe(8);
  });

  it('over 60 cards: twelve words, the day\'s clashes, no word twice in a row, more clashes and less time through the week', () => {
    const want = [3, 3, 4, 4, 4, 5, 5]; // Monday to Sunday: round(3 + 0.34 x step) (G-24 D3); most words match
    const ms = [3000, 2800, 2600, 2400, 2200, 2000, 1800];
    for (const n of cards) {
      const c = inkCard(n);
      expect(c.step).toBe(weekdayStep(dayOfCard(n)));
      expect(c.words).toHaveLength(12);
      expect(c.words.filter((w) => w.clash).length).toBe(want[c.step]);
      expect(c.clashes).toBe(want[c.step]);
      expect(c.wordMs).toBe(ms[c.step]);
      c.words.forEach((w, i) => {
        expect(w.clash).toBe(w.word !== w.ink);
        if (i > 0) expect(w.word).not.toBe(c.words[i - 1].word);
      });
      expect(inkCard(n)).toEqual(c);
    }
    // no two cards in a row share their twelve
    for (const n of cards.slice(1)) expect(JSON.stringify(inkCard(n).words)).not.toBe(JSON.stringify(inkCard(n - 1).words));
  });
});

describe('the play: time per right answer, a wrong answer costing a fixed time (ruling 185)', () => {
  it('by hand on card 1: all right at 0.8 s; one wrong; one run out; none right', () => {
    const c = inkCard(1);
    // all twelve right at 800 ms: 9600 ms over 12 right is 800 a right answer; no slower on a clash
    const all = inkTally(c, right(c, 800));
    expect(all).toMatchObject({ right: 12, wrong: 0, totalMs: 9600, perRightMs: 800, slower: 0, clashMs: 800 });
    // word 1 (RED in blue ink) answered red, the word not the ink: 11 right; 9600 + 1500 over 11
    const one = right(c, 800);
    one[0] = { ink: 0, ms: 800 };
    const t1 = inkTally(c, one);
    expect([t1.right, t1.wrong, t1.totalMs]).toEqual([11, 1, 11100]);
    expect(t1.perRightMs).toBeCloseTo(11100 / 11, 9);
    // word 2 runs out: its full 2400 counts, and it is wrong: 11 x 800 + 2400 + 1500 over 11
    const out = right(c, 800);
    out[1] = { ink: null, ms: 99999 };
    expect(inkTally(c, out).totalMs).toBe(11 * 800 + 2400 + 1500);
    // a tap slower than the limit is held to it
    const slow = right(c, 800);
    slow[2] = { ink: 0, ms: 5000 };
    expect(inkTally(c, slow).totalMs).toBe(11 * 800 + 2400);
    // none right: no time per right answer
    expect(inkTally(c, c.words.map(() => ({ ink: null, ms: 0 }))).perRightMs).toBeNull();
    // clashing words at 1.0 s, matching at 0.8 s: 25 % slower
    const s = inkTally(c, c.words.map((w) => ({ ink: w.ink, ms: w.clash ? 1000 : 800 })));
    expect([s.slower, s.clashMs]).toEqual([25, 1000]);
    expect(() => inkTally(c, right(c, 800).slice(1))).toThrow();
    expect(() => inkTally(c, c.words.map(() => ({ ink: 4, ms: 1 })))).toThrow();
  });

  it('Hands by hand on a made-up field: the share beaten, ties half, none right behind all', () => {
    const t = (perRightMs: number | null, totalMs = 0) => ({ right: perRightMs === null ? 0 : 1, wrong: 0, totalMs, perRightMs, slower: null, clashMs: null });
    const field = [t(700), t(900), t(900), t(1200), t(null, 30000)];
    // 900: beats 1200 and the none-right, ties two at 900: 2 + 2 x 0.5 = 3 of 5 = 60
    expect(inkHands(t(900), field)).toBe(60);
    expect(inkHands(t(650), field)).toBe(100);
    expect(inkHands(t(null, 40000), field)).toBe(0);
    expect(inkHands(t(800), [])).toBe(50);
  });

  it('over 60 cards: Hands is the share of the field beaten, worked out here, 0 to 100, the same twice', () => {
    for (const n of cards) {
      const c = inkCard(n);
      const f = inkField(n);
      expect(f.taps).toHaveLength(400);
      for (const ms of [600, 900, 1400]) {
        const mine = inkTally(c, right(c, ms));
        let beat = 0;
        for (const o of f.tallies) {
          if (o.perRightMs === null || o.perRightMs > ms) beat += 1;
          else if (o.perRightMs === ms) beat += 0.5;
        }
        const h = inkHands(mine, f.tallies);
        expect(h).toBe(Math.round((beat / f.tallies.length) * 100));
        expect(h >= 0 && h <= 100).toBe(true);
      }
      expect(inkField(n)).toBe(f);
    }
  });

  it("the simulated crowd is the Stroop page's: about 0.75 s a matching word, about 15 % slower on a clash, most all right", () => {
    for (const n of cards.slice(0, 14)) {
      const f = inkField(n);
      const c = inkCard(n);
      const matchMs = f.taps.flatMap((ts) => ts.filter((t, i) => !c.words[i].clash && t.ink === c.words[i].ink).map((t) => t.ms)).sort((a, b) => a - b);
      const mid = matchMs[matchMs.length >> 1];
      expect(mid).toBeGreaterThan(680);
      expect(mid).toBeLessThan(820);
      const s = crowdSlower(n)!;
      expect(s).toBeGreaterThanOrEqual(10);
      expect(s).toBeLessThanOrEqual(20);
      const all = crowdAllRight(n)!;
      expect(all).toBeGreaterThan(45);
      expect(all).toBeLessThan(70);
    }
  });
});

describe('the guess: G3 on every card since G-24 (his G1); G1, G2, G3 rotating on G-20\'s settings (rulings 184, 188)', () => {
  it('G3 on every card; on G-20\'s settings G1 on card 1, G2 on 2, G3 on 3, G1 on 4', () => {
    for (const n of cards) expect(inkForm(n)).toBe('all');
    expect([1, 2, 3, 4, 5, 6, 7].map((n) => inkForm(n, G20))).toEqual(['slower', 'draw', 'all', 'slower', 'draw', 'all', 'slower']);
    for (const n of cards) expect(inkForm(n, G20)).toBe(['slower', 'draw', 'all'][(n - 1) % 3]);
  });

  it('G1 and G3 Hunch by hand: 100 less a point of the dial off, never below 0', () => {
    // G1's dial runs 0 to 60 % slower: 10 points of slow-down off is 100 x 10 / 60 of the dial
    expect(nearHunch(25, 15, 60)).toBe(83);
    expect(nearHunch(15, 15, 60)).toBe(100);
    expect(nearHunch(60, 0, 60)).toBe(0);
    // G3's dial is 0 to 100: 9 off is 91
    expect(nearHunch(40, 31)).toBe(91);
    expect(nearHunch(0, 100)).toBe(0);
    // through the rules on card 1 (G1, on G-20's settings) and card 3 (G3)
    const t1 = crowdSlower(1, G20)!;
    expect(inkGuessScore(1, { form: 'slower', value: t1 + 6 }, G20)).toEqual({ hunch: 90, truth: t1 });
    const t3 = crowdAllRight(3)!;
    expect(inkGuessScore(3, { form: 'all', value: t3 - 20 })).toEqual({ hunch: 80, truth: t3 });
    // a guess of another form than the card asks is refused
    expect(() => inkGuessScore(1, { form: 'slower', value: 50 })).toThrow();
    expect(() => inkGuessScore(1, { form: 'all', value: 50 }, G20)).toThrow();
  });

  it("G2 by hand on card 2: the read's Draw rule, overlap of your drawing with the crowd's pile", () => {
    // G2's columns, a clashing word's time: under 0.8 s, 0.8 to 0.9, 0.9 to 1.0, 1.0 to 1.1, 1.1 and over
    expect(inkAxis()).toEqual(['<0.8', '0.8', '0.9', '1.0', '1.1+']);
    expect([750, 800, 899, 900, 1099, 1100].map((ms) => inkColumn(ms))).toEqual([0, 1, 1, 2, 3, 4]);
    const pile = inkPile(2, G20)!;
    expect(pile.reduce((a, b) => a + b, 0)).toBeCloseTo(100, 9);
    // a flat stroke across the house: every column at the same depth, so 20 in each
    const flat = [0.02, 0.2, 0.4, 0.6, 0.8, 0.98].map((x) => ({ x, y: 0.5 }));
    const mine = strokeToBins(flat, 5)!;
    expect(mine.map((v) => Math.round(v))).toEqual([20, 20, 20, 20, 20]);
    // overlap by hand: the smaller of yours and the crowd's in each column, added up
    const byHand = pile.reduce((t, v) => t + Math.min(v, 20), 0);
    const g = inkGuessScore(2, { form: 'draw', stroke: flat }, G20)!;
    expect(g.hunch).toBe(Math.round(byHand));
    expect(g.truth).toEqual(pile);
    // the reveal's fact by hand: the busiest column and its share
    expect(inkDrawFact([18, 23, 27, 18, 14])).toEqual(['27% took', '0.9 to 1.0 s a clash.']);
    expect(inkDrawFact([40, 20, 20, 10, 10])).toEqual(['40% took', 'under 0.8 s a clash.']);
    expect(inkDrawFact([10, 10, 20, 20, 40])).toEqual(['40% took', '1.1 s or more a clash.']);
    // a stroke too short to read is no guess
    expect(inkGuessScore(2, { form: 'draw', stroke: [{ x: 0.5, y: 0.5 }] }, G20)).toBeNull();
  });

  it("over 60 cards: the field's Hunch is 0 to 100, and on G2 each drawing is scored as yours is", () => {
    for (const n of cards) {
      const h = inkFieldHunch(n);
      expect(h).toHaveLength(400);
      for (const v of h) expect(Number.isInteger(v) && v >= 0 && v <= 100).toBe(true);
      if (inkForm(n) === 'draw') expect(h[0]).toBe(Math.round(overlap(inkDrawings(n)[0], inkPile(n)!)));
    }
    // and on G-20's settings, over the same 60 cards, every G2 card's drawings scored as yours are
    for (const n of cards) {
      if (inkForm(n, G20) !== 'draw') continue;
      const h = inkFieldHunch(n, G20);
      for (const v of h) expect(Number.isInteger(v) && v >= 0 && v <= 100).toBe(true);
      expect(h[0]).toBe(Math.round(overlap(inkDrawings(n, G20)[0], inkPile(n, G20)!)));
    }
  });
});

describe("INK's result is the rules' (ruling 185)", () => {
  it('by hand on card 1: all right at 0.8 s and G3 said 10 under the crowd: Hands and Hunch stored', () => {
    const c = inkCard(1);
    const taps = right(c, 800);
    const t1 = crowdAllRight(1)!;
    expect(t1).toBeGreaterThanOrEqual(10);
    const o = inkOutcome(1, taps, { form: 'all', value: t1 - 10 })!;
    // Hands by hand (review 24): 800 ms a right answer against each simulated player's time per
    // right answer, a slower one or none right beaten, a tie half
    let beat = 0;
    for (const f of inkField(1).taps) {
      let total = 0;
      let ok = 0;
      f.forEach((t, i) => {
        const right = t.ink === c.words[i].ink;
        total += (t.ink === null ? c.wordMs : Math.min(t.ms, c.wordMs)) + (right ? 0 : 1500);
        ok += right ? 1 : 0;
      });
      const per = ok === 0 ? Infinity : total / ok;
      beat += per > 800 ? 1 : per === 800 ? 0.5 : 0;
    }
    expect(o.hands).toBe(Math.round((beat / 400) * 100));
    // the guess's Hunch is 90; INK's base is the play plus the guess, and its number (G-23 ruling
    // 241) is how many in 100 of the crowd's bases that beats, ties half, all paid as INK's
    expect(o.guess.hunch).toBe(90);
    expect(o.base).toBe(o.hands + 90);
    const f = fieldDay(1).base.ink;
    expect(o.place).toBe(Math.round(((f.filter((v) => v < o.base).length + f.filter((v) => v === o.base).length / 2) / f.length) * 100));
    expect(o.result).toEqual({ hands: o.place, hunch: 0, play: { taps, guess: { form: 'all', value: t1 - 10 } } });
  });

  it('over 60 cards: one number 0 to 100 (G-23 ruling 241), the field based the same way, and INK last on the card (G-24 ruling 260)', () => {
    expect(STEPS).toEqual(['stop', 'count', 'repeat', 'jump', 'hideseek', 'pair', 'ink']);
    for (const n of cards) {
      const c = inkCard(n);
      const form = inkForm(n);
      const guess = form === 'draw' ? { form, stroke: [0.1, 0.5, 0.9].map((x) => ({ x, y: 0.4 })) } : { form, value: 30 };
      const o = inkOutcome(n, right(c, 900), guess as never)!;
      const r: StepResult = o.result;
      expect(r.hands >= 0 && r.hands <= 100 && r.hunch === 0).toBe(true);
      expect(r.hands).toBe(placeOf(n, 'ink', o.base));
      expect(inkOutcome(n, right(c, 900), guess as never)!.result).toEqual(r);
      expect(fieldDay(n).base.ink).toEqual(inkFieldPaid(n));
    }
  });
});


describe('what the screen shows, from the rules (review 2, 7, 36)', () => {
  it("the opening's example is never the day's first word", () => {
    // card 1 starts with RED in blue, the usual example: it shows BLUE in red instead
    expect(INK_NAMES[inkCard(1).words[0].word] + '/' + INK_NAMES[inkCard(1).words[0].ink]).toBe('RED/BLUE');
    expect(inkExample(inkCard(1))).toEqual({ word: 1, ink: 0, clash: true });
    for (let n = 1; n <= 365; n++) {
      const c = inkCard(n);
      const e = inkExample(c);
      expect([e.word, e.ink]).not.toEqual([c.words[0].word, c.words[0].ink]);
    }
  });
  it('the reveal words by hand, a slow-down below 0 said as quicker', () => {
    const t = (slower: number | null, right = 11) => ({ right, wrong: 12 - right, totalMs: 0, perRightMs: 1, slower, clashMs: null });
    expect(inkRevealWords('slower', 15, 30, t(22))).toEqual({ title: ['Everyone was 15%', 'slower on a clash.'], mine: 'You said 30%. You were 22% slower.' });
    expect(inkRevealWords('slower', 15, 30, t(-12)).mine).toBe('You said 30%. You were 12% quicker.');
    expect(inkRevealWords('slower', 15, 30, t(null)).mine).toBe('You said 30%. You got no clash right.');
    expect(inkRevealWords('all', 61, 60, t(null, 11))).toEqual({ title: ['61 in 100 got', 'all twelve right.'], mine: 'You said 60. You got 11 of 12 right.' });
    expect(inkRevealWords('all', null, 60, t(null)).title).toEqual(['Nobody played.']);
  });
  it("the dial: G1's 0 to 60 % over 100 points, held to the dial", () => {
    expect([dialOf('slower', 15), dialOf('slower', 60), dialOf('slower', -12), dialOf('all', 61)]).toEqual([25, 100, 0, 61]);
  });
});
