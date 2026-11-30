// G-11: Hide and Seek's screen. The floor's projection and back, the follow spot's outline
// against the rule, the reveal's counts, and a play's outcome against the rules it is built from.
import { describe, expect, it } from 'vitest';
import { FLATS } from '../src/components/hideseek/flats';
import { BACK_Y, FRONT, FRONT_Y, HZ, inside, narrow, onPlayground, ringPath, ringPoints, standing, toFloor, toStage } from '../src/components/hideseek/floor';
import { values } from '../src/lib/rules/field';
import { fieldsFor } from '../src/lib/rules/fields';
import { dared, placeOf, rightFor, stepResult } from '../src/lib/rules/for-day';
import { hideSeekPoints } from '../src/lib/rules/for-events';
import { biggestCrowd, cardCounts, hideCounts, hideSeekLines, hideSeekOutcome, hideSeekReveal, hideSeekTitle, TOP_CARDS, type HideSeekReveal } from '../src/lib/rules/for-hideseek';
import { generatePlayground, hidePoints, hideScore, mostOneTapFinds, seekPoints, seekScore, spotsFound } from '../src/lib/rules/hideseek';
import { rules } from '../src/lib/rules/params';

const cards = Array.from({ length: 60 }, (_, i) => i + 1);
const P = rules().hideSeek;

describe('the floor: a place on the playground, on the stage and back', () => {
  it('worked examples by hand', () => {
    // the middle of the playground: the middle of the stage, halfway down the floor it uses
    const mid = toStage({ x: 0.5, y: 0.5 });
    expect(mid.x).toBe(195);
    expect(mid.y).toBe((BACK_Y + FRONT_Y) / 2);
    // the boards are 0.55 as wide at the horizon as at the stage front
    expect(narrow(HZ)).toBeCloseTo(0.55, 9);
    expect(narrow(FRONT)).toBeCloseTo(1, 9);
    // the same step sideways is shorter at the back than at the front
    const back = toStage({ x: 0.9, y: 0 }).x - toStage({ x: 0.5, y: 0 }).x;
    const front = toStage({ x: 0.9, y: 1 }).x - toStage({ x: 0.5, y: 1 }).x;
    expect(back).toBeLessThan(front);
    expect(back / front).toBeCloseTo(narrow(BACK_Y) / narrow(FRONT_Y), 9);
  });

  it('there and back is the same place, for every spot on 60 cards', () => {
    for (const card of cards) {
      for (const sp of generatePlayground(card)) {
        const at = toStage(sp);
        const back = toFloor(at.x, at.y);
        expect(back.x).toBeCloseTo(sp.x, 9);
        expect(back.y).toBeCloseTo(sp.y, 9);
      }
    }
  });

  it('further back is higher and smaller; every piece stands on the boards, inside the frame', () => {
    for (const card of cards) {
      const spots = generatePlayground(card);
      expect(spots.length).toBe(P.spots);
      const byDepth = spots.slice().sort((a, b) => a.y - b.y).map((sp) => toStage(sp));
      for (let i = 1; i < byDepth.length; i++) {
        expect(byDepth[i].y).toBeGreaterThan(byDepth[i - 1].y);
        expect(byDepth[i].s).toBeGreaterThan(byDepth[i - 1].s);
      }
      for (const sp of spots) {
        const f = FLATS[P.kinds[sp.kind]];
        const at = standing(sp, f.h);
        expect(at.foot).toBeGreaterThan(HZ);
        expect(at.foot).toBeLessThan(FRONT);
        expect(at.x).toBeGreaterThan(30);
        expect(at.x).toBeLessThan(360);
        expect(at.foot - at.y).toBeCloseTo((f.h * at.s) / 2, 9);
      }
    }
  });

  it('a place off the playground is brought to its edge, to four decimals', () => {
    expect(onPlayground({ x: -0.3, y: 1.7 })).toEqual({ x: 0, y: 1 });
    expect(onPlayground({ x: 0.123456, y: 0.5 })).toEqual({ x: 0.1235, y: 0.5 });
    const p = onPlayground(toFloor(10, 700));
    expect(p.x).toBeGreaterThanOrEqual(0);
    expect(p.y).toBe(1);
  });

  it('every kind in the rules has a shape with a height, a width and a paint token name', () => {
    expect(P.kinds.length).toBe(20);
    for (const k of P.kinds) {
      expect(FLATS[k], k).toBeDefined();
      expect(FLATS[k].h).toBeGreaterThan(10);
      expect(FLATS[k].w).toBeGreaterThan(10);
      expect(FLATS[k].d.startsWith('M')).toBe(true);
    }
  });
});

describe("the follow spot's pool is the rule's circle", () => {
  it('a piece is inside the drawn outline exactly when the rule finds it, on 60 cards', () => {
    const dist = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);
    let checked = 0;
    for (const card of cards) {
      const spots = generatePlayground(card);
      // look at each piece in turn, a little off it, and at the middle
      const looks = [{ x: 0.5, y: 0.5 }, ...spots.map((s) => onPlayground({ x: s.x + 0.05, y: s.y - 0.04 }))];
      for (const look of looks) {
        const ring = ringPoints(look, P.seekRadius); // as many sides as the screen draws
        const found = spotsFound(look, spots);
        for (const sp of spots) {
          // the outline is a many-sided shape: leave out a piece within a hair of the edge
          if (Math.abs(dist(sp, look) - P.seekRadius) < 0.004) continue;
          const at = toStage(sp);
          expect(inside(ring, at.x, at.y), `card ${card} spot ${sp.id}`).toBe(found.includes(sp.id));
          checked++;
        }
      }
    }
    expect(checked).toBeGreaterThan(9000);
  });

  it('worked examples by hand: the outline passes through the four places a radius away', () => {
    const c = { x: 0.5, y: 0.5 };
    const ring = ringPoints(c, 0.16, 4); // right, front, left, back
    const right = toStage({ x: 0.66, y: 0.5 });
    const front = toStage({ x: 0.5, y: 0.66 });
    expect(ring[0][0]).toBeCloseTo(right.x, 9);
    expect(ring[0][1]).toBeCloseTo(right.y, 9);
    expect(ring[1][0]).toBeCloseTo(195, 9);
    expect(ring[1][1]).toBeCloseTo(front.y, 9);
    // the pool is deeper than a flat circle would be at the front, and wider there than at the back
    const full = ringPoints(c, 0.16);
    const widthAt = (y: number) => {
      const xs = full.filter((p) => Math.abs(p[1] - y) < 4).map((p) => p[0]);
      return Math.max(...xs) - Math.min(...xs);
    };
    expect(widthAt(toStage({ x: 0.5, y: 0.6 }).y)).toBeGreaterThan(widthAt(toStage({ x: 0.5, y: 0.4 }).y));
    // a square, by hand
    const sq: [number, number][] = [[0, 0], [10, 0], [10, 10], [0, 10]];
    expect(inside(sq, 5, 5)).toBe(true);
    expect(inside(sq, 15, 5)).toBe(false);
    expect(inside(sq, 5, -1)).toBe(false);
  });

  it('the outline is the same twice and is a closed path', () => {
    const a = ringPath({ x: 0.3, y: 0.6 }, P.seekRadius);
    expect(a).toBe(ringPath({ x: 0.3, y: 0.6 }, P.seekRadius));
    expect(a.startsWith('M')).toBe(true);
    expect(a.endsWith('Z')).toBe(true);
  });
});

describe('the reveal: who hid where', () => {
  const ground = [
    { id: 0, kind: 0, x: 0.2, y: 0.2 },
    { id: 1, kind: 1, x: 0.8, y: 0.2 },
    { id: 2, kind: 2, x: 0.5, y: 0.8 },
  ];

  it('worked example by hand', () => {
    const hides = [ground[0], ground[0], ground[0], ground[0], ground[2], { x: 0.79, y: 0.21 }];
    const counts = hideCounts(ground, hides);
    expect(counts).toEqual([4, 1, 1]);
    // the busiest gets the top, 1 in 4 of seven is 1.75, so two cards
    expect(cardCounts(counts, 7)).toEqual([7, 2, 2]);
    expect(cardCounts([40, 3, 0], 7)).toEqual([7, 1, 0]); // someone there: at least one card
    expect(cardCounts([0, 0, 0])).toEqual([0, 0, 0]);
    expect(biggestCrowd(counts)).toEqual({ spot: 0, tied: false });
    expect(biggestCrowd([3, 5, 5])).toEqual({ spot: 1, tied: true });
    expect(biggestCrowd([0, 0])).toBeNull();
    expect(() => cardCounts([1, -1])).toThrow();
    expect(() => cardCounts([1], 0)).toThrow();
    expect(() => hideCounts([], hides)).toThrow();
  });

  it('over 60 cards: everyone is counted once, the same twice, cards in range, the biggest named', () => {
    for (const card of cards) {
      const F = fieldsFor(card).hideSeek;
      const r = hideSeekReveal(card);
      expect(r).toEqual(hideSeekReveal(card));
      expect(r.counts.length).toBe(P.spots);
      expect(r.counts.reduce((a, b) => a + b, 0)).toBe(F.hides.length);
      expect(r.people).toBe(F.hides.length);
      // a hider stands on a piece's own place
      F.playground.forEach((sp, i) => expect(r.counts[i]).toBe(values(F.hides).filter((h) => h.x === sp.x && h.y === sp.y).length));
      r.cards.forEach((n, i) => {
        expect(Number.isInteger(n)).toBe(true);
        expect(n).toBeGreaterThanOrEqual(r.counts[i] > 0 ? 1 : 0);
        expect(n).toBeLessThanOrEqual(TOP_CARDS);
      });
      expect(r.biggest).not.toBeNull();
      expect(r.cards[r.biggest!.spot]).toBe(TOP_CARDS);
      expect(r.counts[r.biggest!.spot]).toBe(Math.max(...r.counts));
      expect(r.biggest!.kind).toBe(P.kinds[F.playground[r.biggest!.spot].kind]);
    }
  });
});

describe('a play, scored by the rules', () => {
  it('is the rules, composed: on 60 cards, banked and doubled', () => {
    for (const card of cards) {
      const F = fieldsFor(card).hideSeek;
      const spot = F.playground[card % P.spots];
      const look = onPlayground({ x: F.playground[(card * 5) % P.spots].x + 0.03, y: F.playground[(card * 5) % P.spots].y - 0.02 });
      const hide = hideScore(spot, values(F.seeks));
      const seek = seekScore(look, values(F.hides));
      const hp = Math.round(hidePoints(spot, values(F.seeks), F.playground));
      const sp = Math.round(seekPoints(look, values(F.hides)));
      const base = hideSeekPoints(hp, sp);
      // G-23 ruling 241: the number is how many in 100 of the crowd that base beats
      const place = placeOf(card, 'hideseek', base);
      const right = rightFor('hideseek', { base: place });
      for (const choice of ['bank', 'double'] as const) {
        const o = hideSeekOutcome(card, spot.id, look, choice);
        expect(o).toEqual(hideSeekOutcome(card, spot.id, look, choice));
        expect(o.base).toBe(base);
        expect(o.place).toBe(place);
        expect(o.right).toBe(right);
        expect(o.right).toBe(place >= 50);
        expect(o.hide).toBe(Math.round(hide));
        expect(o.seek).toBe(Math.round(seek));
        expect([o.hidePoints, o.seekPoints]).toEqual([hp, sp]);
        expect(o.points).toBe(dared(place, right, choice));
        // the signed rule, whole: bank pays the number if right and 0 if wrong; double twice it or minus it
        expect(o.points).toBe(choice === 'bank' ? (right ? place : 0) : right ? 2 * place : place === 0 ? 0 : -place);
        expect(o.points).toBeGreaterThanOrEqual(-100);
        expect(o.points).toBeLessThanOrEqual(200);
        const taken = choice === 'double' ? 1 : 0;
        expect(o.result).toEqual(
          stepResult('hideseek', o.points, {
            dares: { taken, offered: 1, cameOff: taken && right ? 1 : 0 },
            play: { spot: spot.id, seek: look, hide: Math.round(hide), seekScore: Math.round(seek), hidePoints: hp, seekPoints: sp, choice },
          }),
        );
        // Hide and Seek is Hunch (G-06 ruling 10)
        expect(o.result.hands).toBe(0);
        expect(o.result.hunch).toBe(o.points);
      }
    }
  });

  it('right and wrong are both reached, banked and doubled, on 60 cards; a wrong bank pays 0', () => {
    const seen = new Set<string>();
    for (const card of cards) {
      const F = fieldsFor(card).hideSeek;
      for (const sp of F.playground) {
        for (const choice of ['bank', 'double'] as const) {
          const o = hideSeekOutcome(card, sp.id, onPlayground(F.playground[0]), choice);
          seen.add(`${choice}:${o.right}`);
          if (choice === 'bank' && !o.right) expect(o.points).toBe(0);
        }
      }
    }
    expect([...seen].sort()).toEqual(['bank:false', 'bank:true', 'double:false', 'double:true']);
  });

  it('a spot that is not on the card, or a look off the playground, throws', () => {
    expect(() => hideSeekOutcome(43, 99, { x: 0.5, y: 0.5 }, 'bank')).toThrow();
    expect(() => hideSeekOutcome(43, 0, { x: 1.2, y: 0.5 }, 'bank')).toThrow();
  });
});

describe('with no lever offered (G-18: one lever a day)', () => {
  it('over 20 cards: the step pays its base, records no dare and no choice, and the halves are the same', () => {
    for (let card = 1; card <= 20; card++) {
      const spot = generatePlayground(card)[card % 12];
      const look = { x: 0.3, y: 0.6 };
      const plain = hideSeekOutcome(card, spot.id, look, null);
      const banked = hideSeekOutcome(card, spot.id, look, 'bank');
      expect(plain.base).toBe(banked.base);
      expect(plain.hide).toBe(banked.hide);
      expect(plain.seek).toBe(banked.seek);
      expect(plain.points).toBe(plain.place); // not 0 when under 50, as a bank would be
      expect(plain.result).toEqual(stepResult('hideseek', plain.place, { play: { spot: spot.id, seek: look, hide: plain.hide, seekScore: plain.seek, hidePoints: plain.hidePoints, seekPoints: plain.seekPoints } }));
      expect(plain.result.dares).toBeUndefined();
    }
  });
});


describe("the reveal's title says the same kind of thing as the plates (G-20 ruling 182)", () => {
  // a made-up reveal: 100 people; the tree (spot 1) has 31, the shed (spot 0) 16, the bench 16
  const r = (counts: number[]): HideSeekReveal => {
    const big = biggestCrowd(counts);
    const kinds = ['shed', 'tree', 'bench', 'bin'];
    return { counts, cards: cardCounts(counts), biggest: big ? { ...big, kind: kinds[big.spot] } : null, people: counts.reduce((a, b) => a + b, 0), kinds };
  };
  it('by hand: your piece drew the biggest crowd, with its number', () => {
    expect(hideSeekTitle(r([16, 31, 16, 37]), 3)).toEqual(['Your bin', 'drew the most:', '37 in 100.']);
  });
  it('by hand: another piece drew the most, with its number', () => {
    expect(hideSeekTitle(r([16, 31, 16, 37]), 0)).toEqual(['The bin', 'drew the most:', '37 in 100.']);
    expect(hideSeekTitle(r([16, 47, 16, 21]), 2)).toEqual(['The tree', 'drew the most:', '47 in 100.']);
  });
  it('by hand: a tie, yours among the tied and not; and nobody', () => {
    expect(hideSeekTitle(r([30, 30, 20, 20]), 1)).toEqual(['Your tree', 'tied for the most:', '30 in 100.']);
    expect(hideSeekTitle(r([30, 30, 20, 20]), 2)).toEqual(['The shed', 'tied for the most:', '30 in 100.']);
    expect(hideSeekTitle(r([0, 0, 0, 0]), 1)).toEqual(['Nobody hid today.']);
  });
  it('over 60 cards: the number is the biggest crowd in 100, and "your" only when yours had the most', () => {
    for (const card of cards) {
      const v = hideSeekReveal(card);
      const most = Math.max(...v.counts);
      for (const mine of [0, v.biggest!.spot]) {
        const t = hideSeekTitle(v, mine);
        expect(t[2]).toBe(`${Math.round((most / v.people) * 100)} in 100.`);
        // every line fits the title: nineteen letters at most
        for (const line of t) expect(line.length).toBeLessThanOrEqual(19);
        expect(t[0].startsWith('Your')).toBe(v.counts[mine] === most);
      }
    }
  });
});

describe('each half against the best there was (G-23 ruling 233)', () => {
  const R = { ...P, seekRadius: 0.16 };
  const pg = [
    { x: 0.2, y: 0.2 },
    { x: 0.5, y: 0.5 },
    { x: 0.8, y: 0.8 },
  ];
  it('Hide: 100 behind the quietest piece, 0 behind the busiest, in between by looks', () => {
    const looks = [...Array(6).fill(pg[0]), ...Array(3).fill(pg[1]), pg[2]]; // 6, 3 and 1 look
    expect(hidePoints(pg[0], looks, pg, R)).toBe(0);
    expect(hidePoints(pg[2], looks, pg, R)).toBe(100);
    expect(hidePoints(pg[1], looks, pg, R)).toBeCloseTo(60, 9); // (6 - 3) / (6 - 1)
    expect(hidePoints(pg[0], [], pg, R)).toBe(50); // an empty field, as the raw share
    expect(hidePoints(pg[0], Array(4).fill(pg[1]), [pg[0], pg[2]], R)).toBe(100); // nobody looked anywhere it could be
  });
  it('Seek: lighting the biggest crowd one look could light is 100; an empty piece 0', () => {
    const hid = [...Array(5).fill(pg[0]), ...Array(2).fill(pg[1])];
    expect(mostOneTapFinds(hid, R)).toBe(5);
    expect(seekPoints(pg[0], hid, R)).toBe(100);
    expect(seekPoints(pg[1], hid, R)).toBe(40);
    expect(seekPoints(pg[2], hid, R)).toBe(0);
    expect(seekPoints(pg[2], [], R)).toBe(50);
  });
  it('a look between two pieces close together can light both, and that is the best there was', () => {
    const a = { x: 0.4, y: 0.4 };
    const b = { x: 0.6, y: 0.4 }; // 0.2 apart: one look of reach 0.16 can light both
    const hid = [...Array(3).fill(a), ...Array(3).fill(b), { x: 0.9, y: 0.9 }];
    expect(mostOneTapFinds(hid, R)).toBe(6);
    expect(seekPoints({ x: 0.5, y: 0.4 }, hid, R)).toBe(100);
    expect(seekPoints(a, hid, R)).toBe(50);
  });
  it('over 60 cards: both halves 0 to 100; each card has a hiding place worth 100 and a look worth 100', () => {
    for (const card of cards) {
      const F = fieldsFor(card).hideSeek;
      const hs = F.playground.map((s) => hidePoints(s, values(F.seeks), F.playground));
      const best = mostOneTapFinds(values(F.hides));
      for (const h of hs) expect(h >= 0 && h <= 100).toBe(true);
      expect(Math.max(...hs)).toBe(100);
      expect(Math.min(...hs)).toBe(0);
      expect(best).toBeGreaterThanOrEqual(Math.max(...F.playground.map((s) => values(F.hides).filter((h) => Math.hypot(h.x - s.x, h.y - s.y) <= P.seekRadius).length)));
      for (const s of F.playground) {
        const v = seekPoints(s, values(F.hides));
        expect(v >= 0 && v <= 100).toBe(true);
      }
    }
  });
});

describe('the reveal says both halves, each number once (G-24 5c, ruling 289)', () => {
  it('your hide: how many looked there; your look: how many hid there', () => {
    expect(hideSeekLines(100, 96, 16)).toEqual(['Your hide: 4 looked.', 'Your look: 16 hid.']);
    expect(hideSeekLines(100, 0, 100)).toEqual(['Your hide: 100 looked.', 'Your look: 100 hid.']);
  });
  it('with nobody in the field, it says nobody hid, not a flat 50', () => {
    expect(hideSeekLines(0, 50, 50)).toEqual(['Nobody hid today.']);
  });
});
