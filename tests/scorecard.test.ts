// G-16: what the scorecard says. Worked examples by hand, and properties over 60 cards.
import { describe, expect, it } from 'vitest';
import { abandonedStep, dayRecord, stepResult, STEPS, type DayRecord, type StepId, type StepResult } from '../src/lib/rules/for-day';
import { ACTS, actOf, footlights, interval, NAME, personalityLine, railLamps, signSub, shareText, SHORT, signed } from '../src/lib/rules/for-scorecard';

const cards = Array.from({ length: 60 }, (_, i) => i + 1);
type Results = Partial<Record<StepId, StepResult>>;

/** The day App.svelte fills for ?at=scorecard: every step at 50 (G-23: Find is 0 to 100 too). */
const filled = (): Results => Object.fromEntries(STEPS.map((s) => [s, stepResult(s, 50, { play: { filled: true } })]));

/** A day with everything a footlight can show: a wrong double, right doubles, a left step, a zero. */
const varied = (): Results => ({
  stop: stepResult('stop', 64),
  count: stepResult('count', 70),
  repeat: stepResult('repeat', 80, { dares: { taken: 1, offered: 1, cameOff: 1 } }),
  jump: abandonedStep('jump'),
  hideseek: stepResult('hideseek', 120, { dares: { taken: 1, offered: 1, cameOff: 1 } }),
  pair: stepResult('pair', -60, { dares: { taken: 1, offered: 1, cameOff: 0 } }),
  ink: stepResult('ink', 0),
  // off the card since G-24 (ruling 260): an old stored result lights no lamp and is not counted
  find: stepResult('find', -13),
});

/** A record written by hand, so the share text is checked against nothing but its own inputs. */
const byHand = (over: Partial<DayRecord> = {}): DayRecord => ({
  card: 43,
  score: { points: 61, hands: 300, hunch: 188, paid: {}, dares: { taken: 3, offered: 3, cameOff: 2 } },
  personality: { word: 'Bold', you: { acts: 3, chances: 3, right: 2 }, most: { acts: 1, right: 1 } },
  simulated: true,
  ...over,
});

describe('the share text', () => {
  it('worked example (G-23 ruling 242): two lines, the day as the average of the seven (G-24 ruling 260); no word even when the day has one (G-18, his "161 no")', () => {
    expect(shareText(byHand(), 43)).toBe('Fieldcard 43\nDay 61 · the average of 7 games');
    expect(shareText(byHand({ personality: null }), 7)).toBe('Fieldcard 7\nDay 61 · the average of 7 games');
  });

  it('a minus keeps its sign (a lost double can take a day below 0)', () => {
    const low = byHand({ score: { points: -3, hands: -24, hunch: 0, paid: {}, dares: { taken: 1, offered: 3, cameOff: 0 } } });
    expect(shareText(low, 9)).toBe('Fieldcard 9\nDay −3 · the average of 7 games');
  });

  it('simulated or not, the text does not say so (G-24 ruling 252: the label went from every screen)', () => {
    const real = { ...byHand(), simulated: false } as unknown as DayRecord;
    expect(shareText(real, 43)).toBe(shareText(byHand(), 43));
    expect(shareText(byHand(), 43)).not.toMatch(/simulated/i);
  });

  it('the filled day: the numbers are the record’s', () => {
    const day = dayRecord(43, filled());
    // seven games since G-24, every one filled at 50: the average is 50
    expect(shareText(day, 43)).toBe('Fieldcard 43\nDay 50 · the average of 7 games');
  });

  it('over 60 cards: the same twice, two lines, words and numbers only, no link', () => {
    for (const card of cards) {
      for (const results of [filled(), varied()]) {
        const day = dayRecord(card, results);
        const text = shareText(day, card);
        expect(shareText(dayRecord(card, results), card)).toBe(text);
        const lines = text.split('\n');
        expect(lines.length).toBe(2);
        expect(lines[0]).toBe(`Fieldcard ${card}`);
        // letters, digits, spaces, a minus, a middle dot and a colon: no link, no picture, no mark-up
        for (const line of lines) expect(line).toMatch(/^[A-Za-z0-9 −·:]+$/);
        expect(text).not.toMatch(/https?|www|\//);
        // nothing about the card's contents: every number in it is one of the record's own
        const known = new Set([card, day.score.points, 7].map((n) => Math.abs(n)));
        for (const n of text.match(/\d+/g) ?? []) expect(known.has(Number(n))).toBe(true);
      }
    }
  });
});


describe('the small footlights on a game\'s stage edge (G-18 S1)', () => {
  it('by hand: played games lit with what they paid, this one marked, the rest to come', () => {
    const so: Results = { stop: stepResult('stop', 46), count: stepResult('count', 0), repeat: abandonedStep('repeat'), jump: stepResult('jump', 12) };
    const lamps = railLamps(so, 'hideseek');
    expect(lamps.map((l) => l.step)).toEqual([...STEPS]);
    expect(lamps.map((l) => [l.played, l.current, l.text, l.state])).toEqual([
      [true, false, '46', 'lit'],
      [true, false, '0', 'dark'],
      [true, false, '0', 'left'],
      [true, false, '12', 'lit'],
      [false, true, '', 'dark'],
      [false, false, '', 'dark'],
      [false, false, '', 'dark'],
    ]);
    // a lost double on the step with the lever is a loss
    expect(railLamps({ pair: stepResult('pair', -30, { dares: { taken: 1, offered: 1, cameOff: 0 } }) }, 'ink')[5].state).toBe('lost');
    // Sort is off the card since G-20: an old stored result of it lights no lamp
    expect(railLamps({ sort: stepResult('sort', -30, { dares: { taken: 1, offered: 1, cameOff: 0 } }) }, 'ink').map((l) => l.step)).not.toContain('sort');
    // nor does Find yourself, off the card since G-24 (ruling 260)
    expect(railLamps({ find: stepResult('find', 40) }, 'ink').map((l) => l.step)).not.toContain('find');
  });
});

describe('what a game\'s sign says (G-18 FL1)', () => {
  it('which game of the card, by hand (G-24 A1, ruling 263: GAME n OF 7, not the act)', () => {
    expect(signSub('stop')).toBe('GAME 1 OF 7');
    expect(signSub('hideseek')).toBe('GAME 5 OF 7');
    expect(signSub('ink')).toBe('GAME 7 OF 7');
    // off the card: nothing
    expect(signSub('find')).toBe('');
    expect(signSub('sort')).toBe('');
    expect(signSub('read')).toBe('');
  });

  it('one name a game, the same on its sign, its tag and in the breaks (G-24 A1)', () => {
    expect(STEPS.map((s) => NAME[s])).toEqual(['STOP', 'COUNT', 'REPEAT', 'LONG JUMP', 'HIDE AND SEEK', 'PAIR', 'INK']);
  });
});

describe('three acts and the interval between them (G-18 FL3)', () => {
  it('by hand: parts of 3, 3 and 1 in the card\'s order (G-24 ruling 260: the breaks stay where they were); the break is the average of what is played (G-23 ruling 242)', () => {
    expect(ACTS).toEqual([['stop', 'count', 'repeat'], ['jump', 'hideseek', 'pair'], ['ink']]);
    expect([actOf('stop'), actOf('repeat'), actOf('jump'), actOf('pair'), actOf('ink'), actOf('find'), actOf('sort'), actOf('read')]).toEqual([0, 0, 1, 1, 2, -1, -1, -1]);
    const so: Results = { stop: stepResult('stop', 46), count: stepResult('count', 94, { extraHunch: 2 }), repeat: abandonedStep('repeat') };
    const i = interval(so, 0);
    expect(i.lamps.map((l) => [l.step, l.text, l.state])).toEqual([['stop', '46', 'lit'], ['count', '96', 'lit'], ['repeat', '0', 'left']]);
    expect(i.points).toBe(Math.round((46 + 96 + 0) / 3)); // 47
    expect(i.next).toEqual(['LONG JUMP', 'HIDE AND SEEK', 'PAIR']);
    const ii = interval({ ...so, jump: stepResult('jump', 12), hideseek: stepResult('hideseek', 56), pair: stepResult('pair', -1) }, 1);
    expect(ii).toMatchObject({ points: Math.round((46 + 96 + 12 + 56 - 1) / 6), next: ['INK'] }); // 35
    expect(ii.lamps.map((l) => [l.step, l.text, l.state])).toEqual([['jump', '12', 'lit'], ['hideseek', '56', 'lit'], ['pair', '−1', 'dark']]);
  });
});

describe('the footlights', () => {
  it('worked example: the filled day is seven lit lamps at 50', () => {
    const lamps = footlights(dayRecord(43, filled()), filled());
    expect(lamps.map((l) => l.step)).toEqual(['stop', 'count', 'repeat', 'jump', 'hideseek', 'pair', 'ink']);
    expect(lamps.map((l) => l.text)).toEqual(['50', '50', '50', '50', '50', '50', '50']);
    expect(lamps.map((l) => l.state)).toEqual(['lit', 'lit', 'lit', 'lit', 'lit', 'lit', 'lit']);
  });

  it('worked example: a wrong double is a loss, a left step is left, a zero is dark, Find (off the card) has no lamp', () => {
    const lamps = footlights(dayRecord(43, varied()), varied());
    const by = Object.fromEntries(lamps.map((l) => [l.step, l]));
    // the lever is on Pair (G-20 ruling 178), so a lost double is Pair's
    expect(by.pair).toMatchObject({ paid: -60, text: '−60', state: 'lost' });
    expect(by.count).toMatchObject({ paid: 70, text: '70', state: 'lit' });
    expect(by.jump).toMatchObject({ paid: 0, text: '0', state: 'left' });
    expect(by.ink).toMatchObject({ paid: 0, text: '0', state: 'dark' });
    expect(by.find).toBeUndefined();
    expect(by.hideseek).toMatchObject({ paid: 120, text: '120', state: 'lit' });
    expect(by.stop).toMatchObject({ paid: 64, state: 'lit' });
  });

  it('a step below zero with no dare taken, or on a step with no double, is dark, not a loss', () => {
    const banked: Results = { ...filled(), ink: stepResult('ink', -5, { dares: { taken: 0, offered: 1, cameOff: 0 } }), repeat: stepResult('repeat', -5, { dares: { taken: 1, offered: 1, cameOff: 0 } }), count: stepResult('count', -5, { dares: { taken: 1, offered: 1, cameOff: 0 } }) };
    const by = Object.fromEntries(footlights(dayRecord(43, banked), banked).map((l) => [l.step, l.state]));
    expect(by.ink).toBe('dark');
    expect(by.repeat).toBe('dark');
    // an old stored lost double on Count, from before the lever moved to Sort: dark, not lost
    expect(by.count).toBe('dark');
  });

  it('a step with no result is a dark lamp at 0', () => {
    const some: Results = { stop: stepResult('stop', 30) };
    const lamps = footlights(dayRecord(43, some), some);
    expect(lamps.length).toBe(7);
    expect(lamps[1]).toMatchObject({ step: 'count', paid: 0, text: '0', state: 'dark' });
  });

  it('over 60 cards: seven lamps, the same twice, and the big number is the average of what they paid (ruling 242)', () => {
    for (const card of cards) {
      for (const results of [filled(), varied()]) {
        const day = dayRecord(card, results);
        const lamps = footlights(day, results);
        expect(footlights(day, results)).toEqual(lamps);
        expect(lamps.length).toBe(7);
        const played = lamps.filter((l) => results[l.step]);
        expect(Math.round(played.reduce((t, l) => t + l.paid, 0) / played.length)).toBe(day.score.points);
        for (const l of lamps) expect(l.state === 'lit').toBe(l.paid > 0);
      }
    }
  });

  it('every short name is six letters at most, capitals only', () => {
    for (const s of STEPS) expect(SHORT[s]).toMatch(/^[A-Z]{3,6}$/);
  });
});

describe('the personality line and the minus sign', () => {
  it('worked examples', () => {
    expect(personalityLine({ word: 'Bold', you: { acts: 3, chances: 3, right: 2 }, most: { acts: 1, right: 1 } })).toBe('You took 3 dares of 3. Most take 1.');
    expect(personalityLine({ word: 'Careful', you: { acts: 1, chances: 4, right: 0 }, most: { acts: 2, right: 1 } })).toBe('You took 1 dare of 4. Most take 2.');
    expect(signed(-10)).toBe('−10');
    expect(signed(0)).toBe('0');
    expect(signed(186)).toBe('186');
  });

  it('the varied day has a word, and its line is built from the record', () => {
    const day = dayRecord(43, varied());
    expect(day.personality).not.toBeNull();
    // by hand from varied(), a made-up record and not a day the card can give now (only Pair has
    // a lever): Repeat 1 of 1, Hide and Seek 1 of 1, Pair 1 of 1, Count none
    expect(personalityLine(day.personality!)).toBe(`You took 3 dares of 3. Most take ${day.personality!.most.acts}.`);
  });
});
