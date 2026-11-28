// G-09: Repeat's bank or go on, as its screen asks for it. Worked examples by hand, and
// properties over 60 cards.
import { describe, expect, it } from 'vitest';
import { repeatParams } from '../src/lib/config';
import { crowdFor } from '../src/lib/crowd';
import { roundLengths } from '../src/lib/events/repeat';
import { repeatScore } from '../src/lib/rules/for-events';
import { clearedLenOf, inTen, repeatEnd, repeatField, repeatOffer, seatsUp } from '../src/lib/rules/for-repeat';

const cards = Array.from({ length: 60 }, (_, i) => i + 1);
const lengths = roundLengths();

describe('how many in ten cleared a round', () => {
  it('worked example: ten players', () => {
    const field = [0, 3, 3, 4, 5, 6, 6, 7, 8, 9];
    expect(inTen(6, field)).toBe(5); // 6, 6, 7, 8, 9
    expect(inTen(3, field)).toBe(9); // all but the 0
    expect(inTen(9, field)).toBe(1);
    expect(inTen(0, field)).toBe(10); // everyone
  });

  it('is 10 only when everyone did, and 0 under half a card', () => {
    const nearlyAll = [...Array.from({ length: 399 }, () => 5), 2];
    expect(inTen(5, nearlyAll)).toBe(9); // 399 in 400 rounds to 10, but one did not
    const hardlyAny = [...Array.from({ length: 399 }, () => 3), 9];
    expect(inTen(9, hardlyAny)).toBe(0); // 1 in 400
    expect(inTen(4, [])).toBe(0);
  });
});

describe('the small house', () => {
  it('raises exactly that many cards and leaves you a seat', () => {
    const s = seatsUp(43, 2, 3);
    expect(s.counts).toHaveLength(10);
    expect(s.counts.reduce((a, b) => a + b, 0)).toBe(3);
    expect(s.counts[s.spare]).toBe(0);
    expect(seatsUp(43, 2, 10).spare).toBe(-1);
    expect(seatsUp(43, 2, 0).counts.every((c) => c === 0)).toBe(true);
    expect(() => seatsUp(43, 2, 11)).toThrow();
  });
});

describe('rounds and lengths', () => {
  it('worked example: rounds are 3, 6 and 9 lamps (G-18, his word)', () => {
    expect(lengths).toEqual([3, 6, 9]);
    expect(roundLengths({ ...repeatParams(), lengthStep: 1 })).toEqual([3, 4, 5, 6, 7, 8, 9]); // as it was
    expect(roundLengths({ ...repeatParams(), lengthStep: 4 })).toEqual([3, 7]);
    expect(() => roundLengths({ ...repeatParams(), lengthStep: 0 })).toThrow();
    expect(clearedLenOf(0)).toBe(0);
    expect(clearedLenOf(1)).toBe(3);
    expect(clearedLenOf(2)).toBe(6);
    expect(clearedLenOf(3)).toBe(9);
    expect(() => clearedLenOf(4)).toThrow();
    expect(() => clearedLenOf(-1)).toThrow();
  });
});

describe('the offer and the end, on card 43', () => {
  const field = repeatField(43);

  it('the offer is repeatScore for this round and the next', () => {
    const o = repeatOffer(43, 2);
    expect(o.round).toBe(2);
    expect(o.nextRound).toBe(3);
    expect(o.hold).toBe(repeatScore(6, 'banked', field));
    expect(o.next).toBe(repeatScore(9, 'banked', field));
    expect(o.inTen).toBe(inTen(9, field));
    expect(o.counts.reduce((a, b) => a + b, 0)).toBe(o.inTen);
    const first = repeatOffer(43, 1);
    expect(first.hold).toBe(repeatScore(3, 'banked', field));
    expect(first.next).toBe(repeatScore(6, 'banked', field));
    // "N in 10 cleared it", counted by hand from the field
    const share6 = field.filter((l) => l >= 6).length / field.length;
    expect(first.inTen).toBe(share6 === 1 ? 10 : Math.min(9, Math.round(share6 * 10)));
    expect(() => repeatOffer(43, 0)).toThrow(); // nothing held before a round is cleared
    expect(() => repeatOffer(43, 3)).toThrow(); // the last round banks itself
  });

  it('banking pays what you held, with your card among the crowd', () => {
    const e = repeatEnd(43, 2, 'banked');
    expect(e.points).toBe(repeatScore(6, 'banked', field));
    expect(e.points).toBe(repeatOffer(43, 2).hold);
    expect(e.clearedLen).toBe(6);
    expect(e.round).toBe(2);
    expect(e.you).toHaveLength(1);
    expect(e.lost).toBe(0);
  });

  it('a miss pays 0 and says what was lost; the first round has nothing to lose', () => {
    const e = repeatEnd(43, 1, 'failed');
    expect(e.points).toBe(0);
    expect(e.lost).toBe(repeatOffer(43, 1).hold);
    expect(e.round).toBe(2); // the round that was missed
    expect(e.inTen).toBe(inTen(6, field));
    expect(e.you).toEqual([]);
    const first = repeatEnd(43, 0, 'failed');
    expect(first.points).toBe(0);
    expect(first.lost).toBe(0);
    expect(first.clearedLen).toBe(0);
    expect(first.round).toBe(1);
  });

  it('the last round is banked for you, and outcomes that cannot happen throw', () => {
    const e = repeatEnd(43, 3, 'finished');
    expect(e.points).toBe(repeatScore(9, 'finished', field));
    expect(() => repeatEnd(43, 2, 'finished')).toThrow();
    expect(() => repeatEnd(43, 3, 'banked')).toThrow();
    expect(() => repeatEnd(43, 0, 'banked')).toThrow();
    expect(() => repeatEnd(43, 3, 'failed')).toThrow();
  });
});

describe('over 60 cards', () => {
  it('the same output twice, in range, and going on never holds less', () => {
    for (const card of cards) {
      for (let cleared = 1; cleared < lengths.length; cleared++) {
        const o = repeatOffer(card, cleared);
        expect(repeatOffer(card, cleared)).toEqual(o);
        expect(o.hold).toBeGreaterThanOrEqual(0);
        expect(o.next).toBeLessThanOrEqual(100);
        expect(o.next).toBeGreaterThanOrEqual(o.hold);
        expect(o.inTen).toBeGreaterThanOrEqual(0);
        expect(o.inTen).toBeLessThanOrEqual(10);
        expect(o.counts.reduce((a, b) => a + b, 0)).toBe(o.inTen);
        const banked = repeatEnd(card, cleared, 'banked');
        expect(repeatEnd(card, cleared, 'banked')).toEqual(banked);
        expect(banked.points).toBe(o.hold);
        expect(banked.counts[banked.you[0]] === 0 || banked.inTen === 10).toBe(true);
      }
      for (let cleared = 0; cleared < lengths.length; cleared++) {
        const failed = repeatEnd(card, cleared, 'failed');
        expect(failed.points).toBe(0);
        expect(failed.lost).toBeGreaterThanOrEqual(0);
        expect(failed.lost).toBeLessThanOrEqual(100);
      }
      const all = repeatEnd(card, lengths.length, 'finished');
      expect(all.points).toBeGreaterThanOrEqual(0);
      expect(all.points).toBeLessThanOrEqual(100);
    }
  });
});

describe('the simulated crowd plays rounds of 3, 6 and 9 (G-18)', () => {
  it('over 60 cards: every longest run is 0 or a length played; reach is the lamps of the best go', () => {
    for (const card of cards) {
      const players = crowdFor(card).players.map((p) => p.results.repeat);
      expect(repeatField(card)).toEqual(players.map((r) => r.longest));
      for (const r of players) {
        expect([0, 3, 6, 9]).toContain(r.longest);
        // they got through the run, and not through the next round
        expect(r.reach).toBeGreaterThanOrEqual(r.longest);
        expect(r.reach).toBeLessThanOrEqual(9);
        const nextLen = lengths.find((l) => l > r.longest);
        if (nextLen !== undefined) expect(r.reach).toBeLessThan(nextLen);
        expect(Number.isInteger(r.reach)).toBe(true);
      }
    }
  });
  it('over 60 cards: fewer clear each longer round, and somebody clears the first', () => {
    for (const card of cards) {
      const field = repeatField(card);
      const shares = lengths.map((l) => field.filter((x) => x >= l).length / field.length);
      // 0.85: since ruling 166 a player holding two lamps misses round 1; the lowest is card 53, 0.8975
      expect(shares[0]).toBeGreaterThan(0.85);
      expect(shares[1]).toBeLessThan(shares[0]);
      expect(shares[2]).toBeLessThan(shares[1]);
    }
  });

  it('a player who holds fewer lamps than round 1 misses it, so the read has players at 2 lamps (ruling 166)', () => {
    const pile = Array(10).fill(0);
    for (const card of cards) {
      for (const p of crowdFor(card).players) {
        const r = p.results.repeat;
        // what a player can hold is not stored, only how far they got: so this is checked through
        // the pile, where the old rounding left 2 lamps empty on every card (review of C1, 3)
        pile[r.reach!]++;
      }
    }
    // over 60 cards every number of lamps from 0 to 9 has somebody: no empty column in the read
    for (const n of pile) expect(n).toBeGreaterThan(0);
    // and the column at 2 is not a crumb: under the old rule it was 0 in 24 000
    expect(pile[2] / pile.reduce((a, b) => a + b, 0)).toBeGreaterThan(0.01);
  });
});
