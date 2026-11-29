// Every field the Dare and Read rules read, built from the simulated crowd (src/lib/crowd.ts)
// until G-03 brings real players. Every entry is flagged modelled, and the bundle says
// simulated: true, so every reveal can say "simulated crowd" (G-02 spec). R-6: the new rules'
// made-up numbers are in config rules.sim.
import { config } from '../config';
import { crowdFor } from '../crowd';
import { dgauss } from '../dmath';
import { generateCount } from '../events/count';
import { round } from '../events/stop';
import { stream, type Rng } from '../rng';
import { clamp } from '../stats';
import { dareStopCard, openStopScoresWithin, peekLine, ropeRecord, snapPoint, spotBusiness } from './dare';
import { fromHabits, rollingField, type FieldEntry } from './field';
import { generatePlayground, type Point, type Spot } from './hideseek';
import { rules } from './params';
import { normalise, pileOf } from './read';

export interface Fields {
  card: number;
  simulated: true;
  stop: { notchHalf: number; offs: FieldEntry<number>[] }; // R-9: each player's middle stop (the median of three), signed, % of track; notchHalf is Dare's (R-14)
  openStop: { places: FieldEntry<OpenStopEntry>[][] }; // R-15: per go, each player's place along the track, 0 to 1, and R-21 whether they peeked
  count: { truth: number; answers: FieldEntry<number>[] };
  repeat: { longest: FieldEntry<number>[] };
  rope: { records: FieldEntry<number>[] };
  longJump: { takeoffs: FieldEntry<number>[] };
  hideSeek: { playground: Spot[]; hides: FieldEntry<Point>[]; seeks: FieldEntry<Point>[] };
  find: { guesses: FieldEntry<number>[]; truths: FieldEntry<number>[] }; // where they thought / finished
}

const asField = <T>(xs: T[]): FieldEntry<T>[] => rollingField([], xs);
const middleOf = (xs: number[]) => xs.slice().sort((a, b) => a - b)[Math.floor((xs.length - 1) / 2)];
const cache = new Map<number, Fields>();

/** Builds the fields afresh, without the fields or open-track cache (the crowd is still
 *  crowdFor's); for the tests. */
export const simulateFields = (card: number): Fields => build(card, true);

export function fieldsFor(card: number): Fields {
  let f = cache.get(card);
  if (!f) {
    f = build(card);
    cache.set(card, f);
  }
  return f;
}

function build(card: number, fresh = false): Fields {
  const crowd = crowdFor(card);
  const S = rules().sim;
  const HS = rules().hideSeek;
  const rng = stream(config.seedName, card, 'fields');
  const n = crowd.players.length;

  const RP = rules().rope;
  const onLadder = (x: number) => round(1 + Math.round((x - 1) / RP.step) * RP.step, RP.decimals);
  const releases = Array.from({ length: n }, () => onLadder(Math.max(S.rope.min, S.rope.mean + S.rope.sd * dgauss(rng))));
  // R-16: the 'rarest' rope has no snap, so a record is the release itself
  const records: number[] = [];
  for (const r of releases) records.push(RP.snapRule === 'rarest' ? r : ropeRecord(r, snapPoint(records)));

  const playground = generatePlayground(card);
  const weights = playground.map((s) => HS.habit[s.kind]);
  const jitter = (p: Point): Point => ({
    x: clamp(p.x + S.seekJitter * dgauss(rng), 0, 1),
    y: clamp(p.y + S.seekJitter * dgauss(rng), 0, 1),
  });
  const hides = fromHabits(weights, n, rng).map((i) => ({ x: playground[i].x, y: playground[i].y }));
  const seeks = fromHabits(weights, n, rng).map((i) => jitter(playground[i]));

  const dare = dareStopCard(card);
  const open = openStopField(card, fresh);

  return {
    card,
    simulated: true,
    stop: { notchHalf: (dare.notchWidth * 100) / 2, offs: asField(crowd.players.map((p) => middleOf(p.results.stop.offs))) },
    openStop: { places: open.places.map((go) => asField(go.map((place, k) => ({ place, peeked: open.peeked[k] })))) },
    count: { truth: generateCount(card).target, answers: asField(crowd.players.map((p) => p.results.count.guess)) },
    repeat: { longest: asField(crowd.players.map((p) => p.results.repeat.longest)) },
    rope: { records: asField(records) },
    longJump: { takeoffs: asField(Array.from({ length: n }, () => round(S.longJump.mean + S.longJump.sd * dgauss(rng), S.longJump.decimals))) },
    hideSeek: { playground, hides: asField(hides), seeks: asField(seeks) },
    find: { guesses: asField(crowd.players.map((p) => p.flag)), truths: asField(crowd.players.map((p) => p.place)) },
  };
}

const reflect = (x: number) => clamp(x < 0 ? -x : x > 1 ? 2 - x : x, 0, 1);

export interface OpenStopEntry {
  place: number; // along the track, 0 to 1
  peeked: boolean; // R-21: on the entry itself, so it survives rollingField's trimming (K05 round 5, 5)
}

const openCache = new Map<number, { places: number[][]; peeked: boolean[] }>();

/**
 * R-15 and R-21: the simulated open track for a card, apart from the crowd, so that yesterday's can
 * be built without building yesterday's whole field. Habits are made up (config rules.sim.openStop).
 * A stop lands at the aim plus noise that grows with the marker's speed there on that go (fast
 * through the middle). Ends reflect, as in probe E, so there is no false pile at 0 or 1 (K05 round
 * 3, 24). Known simplification (23): the speed is shape's slope in time, read at the place, and
 * ignores the go's sweep time; it's a made-up field either way.
 *
 * R-21: from card 2, sim.peek.share of players peek. Of them, sim.peek.follow aim at one of the
 * sim.peek.thinnest emptiest spots of what the peek shows (peekField: yesterday, peekers and all;
 * K05 round 5, 1), chosen at random; the rest play their habit. A follower keeps that aim for all
 * goes (one since G-20). Each card needs the one before, so the cards are built forward from card 1 and
 * cached, as isTrap does: no recursion.
 */
export function openStopField(card: number, fresh = false): { places: readonly (readonly number[])[]; peeked: readonly boolean[] } {
  if (!(Number.isInteger(card) && card >= 1)) throw new Error('openStopField: card must be a whole number, 1 or more');
  // fresh: built from card 1 without the cache (simulateFields, for the "same twice" test)
  if (fresh) {
    let out = buildOpen(1, null);
    for (let c = 2; c <= card; c++) out = buildOpen(c, out.places.flat());
    return out;
  }
  // keyed by card only: rules() is the static config, so nothing else can change a card's field
  const hit = openCache.get(card);
  if (hit) return hit;
  let start = card;
  while (start > 1 && !openCache.has(start - 1)) start--;
  for (let c = start; c <= card; c++) openCache.set(c, freeze(buildOpen(c, c > 1 ? (openCache.get(c - 1) as OpenTrack).places.flat() : null)));
  return openCache.get(card) as OpenTrack;
}

type OpenTrack = { places: number[][]; peeked: boolean[] };

/** The cached tracks are shared by every later card's peek, so nobody may change them (K05 round 6, 8). */
function freeze(t: OpenTrack): OpenTrack {
  t.places.forEach((g) => Object.freeze(g));
  Object.freeze(t.places);
  Object.freeze(t.peeked);
  return Object.freeze(t);
}

function buildOpen(card: number, yesterday: number[] | null): { places: number[][]; peeked: boolean[] } {
  const P = rules().sim.peek;
  const habit = habitTrack(card);
  if (!yesterday) return { places: habit.places, peeked: habit.places[0].map(() => false) };
  const rng = stream(config.seedName, card, 'fields:peek');
  const thin = thinnestSpots(yesterday);
  const n = habit.places[0].length;
  const peeked: boolean[] = [];
  const follows: (number | null)[] = [];
  for (let k = 0; k < n; k++) {
    const peeks = rng() < P.share;
    peeked.push(peeks);
    let aim: number | null = null;
    if (peeks && rng() < P.follow) aim = thin[Math.floor(rng() * thin.length)];
    follows.push(aim);
  }
  const places = habit.places.map((go, g) =>
    go.map((x, k) => {
      const aim = follows[k];
      return aim === null ? x : landAt(aim, habit.ease[g], rng);
    }),
  );
  return { places, peeked };
}

/** R-21: the peek line on the simulated field: every simulated player's open-track points (each go
 *  scored against the rest of that go's field: openStopScoresWithin, the same as openStopScore),
 *  split by whether they peeked. */
export function simPeekLine(card: number) {
  const open = openStopField(card);
  const perGo = open.places.map((go) => openStopScoresWithin([...go]));
  const records = open.peeked.map((peeked, k) => ({ peeked, points: Math.round(perGo.reduce((s, go) => s + go[k], 0) / perGo.length) }));
  return peekLine(records);
}

/** R-21: what the peek shows on a card: yesterday's open track, its goes pooled (one since G-20), as the
 *  simulated field has it. null on card 1 (no yesterday, so no peek is offered). */
export function peekField(card: number): number[] | null {
  if (card < 2) return null;
  return openStopField(card - 1).places.flat();
}

/** The sim.peek.thinnest emptiest of sim.peek.spots even spots on a track, by R-19's business
 *  (scaled at the ends, R-19b); a tie goes to the spot nearer the middle, then the lower. */
export function thinnestSpots(track: number[]): number[] {
  const P = rules().sim.peek;
  const spots = Array.from({ length: P.spots }, (_, i) => i / (P.spots - 1));
  const busy = spots.map((s) => spotBusiness(s, track));
  // the tie-break is by index, so float noise in |spot - 0.5| can't reorder it (K05 round 6, 3)
  const fromMiddle = (i: number) => Math.abs(2 * i - (P.spots - 1));
  const order = spots.map((_, i) => i).sort((a, b) => busy[a] - busy[b] || fromMiddle(a) - fromMiddle(b) || a - b);
  return order.slice(0, P.thinnest).map((i) => spots[i]);
}

function landAt(aim: number, ease: number, rng: Rng): number {
  // d/df of shape(f, ease) = (1 - ease) + ease x 6f(1 - f), smoothstep's slope
  const speed = 1 - ease + 6 * ease * aim * (1 - aim);
  return round(reflect(aim + rules().sim.openStop.sd * speed * dgauss(rng)), 4);
}

/** Everyone's habit stops on a card's open track, per go, with no peekers. */
function habitTrack(card: number): { places: number[][]; ease: number[] } {
  const O = rules().sim.openStop;
  const rng = stream(config.seedName, card, 'fields:open');
  const habitAim = () => {
    let r = rng();
    for (const m of O.mix) {
      if (r < m.share) return reflect((m.mean + m.sd * dgauss(rng)) / 100);
      r -= m.share;
    }
    return O.mix[O.mix.length - 1].mean / 100; // only reached by rounding: badChoices checks the shares
  };
  const goes = dareStopCard(card).goes;
  return {
    // config.crowd.size is the crowd's own size (crowdFor builds that many), so this matches build's
    // n. It must stay at or under rules.field.size: rollingField would trim fieldsFor's copy and
    // not this one (K05 round 6, 18); the fields test checks it.
    places: goes.map((go) => Array.from({ length: config.crowd.size }, () => landAt(habitAim(), go.ease, rng))),
    ease: goes.map((go) => go.ease),
  };
}

/** Everyone's drawings for the draw read, simulated: each a blend of the real pile and an even
 *  spread, plus noise, seeded per card and axis. */
export function simulatedDrawings(card: number, axis: string, values: number[], from: number, to: number, count: number): number[][] {
  const S = rules().sim.drawing;
  const real = pileOf(values, from, to);
  if (!real) return [];
  const rng = stream(config.seedName, card, `drawings:${axis}`);
  const even = 100 / real.length;
  const out: number[][] = [];
  for (let k = 0; k < count; k++) {
    const w = S.weightFrom + (S.weightTo - S.weightFrom) * rng();
    const d = normalise(real.map((x) => Math.max(0, w * x + (1 - w) * even + S.noise * 100 * dgauss(rng))));
    if (d) out.push(d);
  }
  return out;
}
