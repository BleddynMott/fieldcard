// G-16: what the scorecard says. Worked examples by hand, and properties over 60 cards.
import { describe, expect, it } from 'vitest';
import { abandonedStep, dayRecord, stepResult, STEPS, type DayRecord, type StepId, type StepResult } from '../src/lib/rules/for-day';
import { ACTS, actOf, footlights, interval, personalityLine, railLamps, saidLine, signSub, shareText, SHORT, signed } from '../src/lib/rules/for-scorecard';

const cards = Array.from({ length: 60 }, (_, i) => i + 1);
type Results = Partial<Record<StepId, StepResult>>;

/** The day App.svelte fills for ?at=scorecard: every step at 50, Find at -10. */
const filled = (): Results => Object.fromEntries(STEPS.map((s) => [s, stepResult(s, s === 'find' ? -10 : 50, { play: { filled: true } })]));

/** A day with everything a footlight can show: a wrong double, right doubles, a left step, a zero. */
const varied = (): Results => ({
  stop: stepResult('stop', 64),
  count: stepResult('count', 70),
  repeat: stepResult('repeat', 80, { dares: { taken: 1, offered: 1, cameOff: 1 } }),
  jump: abandonedStep('jump'),
  hideseek: stepResult('hideseek', 120, { dares: { taken: 1, offered: 1, cameOff: 1 } }),
  pair: stepResult('pair', -60, { dares: { taken: 1, offered: 1, cameOff: 0 } }),
  ink: stepResult('ink', 0),
  find: stepResult('find', -13),
});

/** A record written by hand, so the share text is checked against nothing but its own inputs. */
const byHand = (over: Partial<DayRecord> = {}): DayRecord => ({
  card: 43,
  score: { points: 186, hands: 122, hunch: 64, paid: {}, dares: { taken: 3, offered: 3, cameOff: 2 } },
  better: 64,
  personality: { word: 'Bold', you: { acts: 3, chances: 3, right: 2 }, most: { acts: 1, right: 1 } },
  simulated: true,
  ...over,
});

describe('the share text', () => {
  it('worked example: three lines, and no word even when the day has one (G-18, his "161 no")', () => {
    expect(shareText(byHand(), 43)).toBe('Fieldcard 43\n186 points · better than 64 in 100 · simulated crowd\nHands 122 · Hunch 64');
  });

  it('three lines without a word; one point and one dare are singular; a minus keeps its sign', () => {
    expect(shareText(byHand({ personality: null }), 7)).toBe('Fieldcard 7\n186 points · better than 64 in 100 · simulated crowd\nHands 122 · Hunch 64');
    const one = byHand({
      score: { points: 1, hands: 11, hunch: -10, paid: {}, dares: { taken: 1, offered: 3, cameOff: 0 } },
      better: 2,
      personality: { word: 'Careful', you: { acts: 1, chances: 3, right: 0 }, most: { acts: 1, right: 1 } },
    });
    expect(shareText(one, 9)).toBe('Fieldcard 9\n1 point · better than 2 in 100 · simulated crowd\nHands 11 · Hunch −10');
  });

  it('a field that is not simulated is not called one', () => {
    const real = { ...byHand(), simulated: false } as unknown as DayRecord;
    expect(shareText(real, 43).split('\n')[1]).toBe('186 points · better than 64 in 100');
  });

  it('the filled day: the numbers are the record’s', () => {
    const day = dayRecord(43, filled());
    // eight games since G-20: seven at 50 and Find at -10. Hands: Count, Repeat, Long jump, Pair
    // and INK; Hunch: Stop, Hide and Seek and Find
    expect(shareText(day, 43)).toBe(`Fieldcard 43\n340 points · better than ${day.better} in 100 · simulated crowd\nHands 250 · Hunch 90`);
  });

  it('over 60 cards: the same twice, three lines, words and numbers only, no link', () => {
    for (const card of cards) {
      for (const results of [filled(), varied()]) {
        const day = dayRecord(card, results);
        const text = shareText(day, card);
        expect(shareText(dayRecord(card, results), card)).toBe(text);
        const lines = text.split('\n');
        expect(lines.length).toBe(3);
        expect(lines[0]).toBe(`Fieldcard ${card}`);
        // letters, digits, spaces, a minus, a middle dot and a colon: no link, no picture, no mark-up
        for (const line of lines) expect(line).toMatch(/^[A-Za-z0-9 −·:]+$/);
        expect(text).not.toMatch(/https?|www|\//);
        // nothing about the card's contents: every number in it is one of the record's own
        const known = new Set([card, day.score.points, day.score.hands, day.score.hunch, day.better, 100, day.personality?.you.acts, day.personality?.you.chances].map((n) => Math.abs(n ?? 0)));
        for (const n of text.match(/\d+/g) ?? []) expect(known.has(Number(n))).toBe(true);
      }
    }
  });
});

describe('what you said on Find yourself, under the number (G-18 F2)', () => {
  it('says the guess and how far off, by hand', () => {
    expect(saidLine(stepResult('find', -42, { play: { guess: 70, truth: 28, gap: 42 } }), 28)).toBe('YOU SAID 70 · 42 TOO PROUD');
    expect(saidLine(stepResult('find', -5, { play: { guess: 20, truth: 25, gap: -5 } }), 25)).toBe('YOU SAID 20 · 5 TOO MODEST');
    expect(saidLine(stepResult('find', 0, { play: { guess: 28, truth: 28, gap: 0 } }), 28)).toBe('YOU SAID 28 · SPOT ON');
    expect(saidLine(abandonedStep('find'), 28)).toBeNull();
    expect(saidLine(undefined, 28)).toBeNull();
    expect(saidLine(stepResult('find', -13), 28)).toBeNull(); // no play kept: nothing to say
    // a card finished before F2: its truth was the old one, so the line would not add up under the number
    expect(saidLine(stepResult('find', -43, { play: { guess: 81, truth: 38, gap: 43 } }), 40)).toBeNull();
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
      [false, false, '', 'dark'],
    ]);
    // a lost double on the step with the lever is a loss
    expect(railLamps({ pair: stepResult('pair', -30, { dares: { taken: 1, offered: 1, cameOff: 0 } }) }, 'ink')[5].state).toBe('lost');
    // Sort is off the card since G-20: an old stored result of it lights no lamp
    expect(railLamps({ sort: stepResult('sort', -30, { dares: { taken: 1, offered: 1, cameOff: 0 } }) }, 'ink').map((l) => l.step)).not.toContain('sort');
  });
});

describe('what a game\'s sign says (G-18 FL1)', () => {
  it('which act and which of its games, by hand (FL3; acts of 3, 3 and 2 since G-20, ruling 184)', () => {
    expect(signSub('stop')).toBe('ACT I · 1 OF 3');
    expect(signSub('hideseek')).toBe('ACT II · 2 OF 3');
    expect(signSub('ink')).toBe('ACT III · 1 OF 2');
    expect(signSub('find')).toBe('ACT III · 2 OF 2');
    // off the card: no act
    expect(signSub('sort')).toBe('');
    expect(signSub('read')).toBe('');
  });
});

describe('three acts and the interval between them (G-18 FL3)', () => {
  it('by hand: acts of 3, 3 and 2 in the card\'s order (ruling 184); the interval adds up what is played', () => {
    expect(ACTS).toEqual([['stop', 'count', 'repeat'], ['jump', 'hideseek', 'pair'], ['ink', 'find']]);
    expect([actOf('stop'), actOf('repeat'), actOf('jump'), actOf('pair'), actOf('ink'), actOf('find'), actOf('sort'), actOf('read')]).toEqual([0, 0, 1, 1, 2, 2, -1, -1]);
    const so: Results = { stop: stepResult('stop', 46), count: stepResult('count', 94, { extraHunch: 2 }), repeat: abandonedStep('repeat') };
    const i = interval(so, 0);
    expect(i.lamps.map((l) => [l.step, l.text, l.state])).toEqual([['stop', '46', 'lit'], ['count', '96', 'lit'], ['repeat', '0', 'left']]);
    expect(i.points).toBe(46 + 96 + 0);
    expect(i.next).toEqual(['JUMP', 'HIDE', 'PAIR']);
    const ii = interval({ ...so, jump: stepResult('jump', 12), hideseek: stepResult('hideseek', 56), pair: stepResult('pair', -1) }, 1);
    expect(ii).toMatchObject({ points: 46 + 96 + 12 + 56 - 1, next: ['INK', 'FIND'] });
    expect(ii.lamps.map((l) => [l.step, l.text, l.state])).toEqual([['jump', '12', 'lit'], ['hideseek', '56', 'lit'], ['pair', '−1', 'dark']]);
  });
});

describe('the footlights', () => {
  it('worked example: the filled day is seven lit lamps at 50 and Find dark at −10', () => {
    const lamps = footlights(dayRecord(43, filled()), filled());
    expect(lamps.map((l) => l.step)).toEqual(['stop', 'count', 'repeat', 'jump', 'hideseek', 'pair', 'ink', 'find']);
    expect(lamps.map((l) => l.text)).toEqual(['50', '50', '50', '50', '50', '50', '50', '−10']);
    expect(lamps.map((l) => l.state)).toEqual(['lit', 'lit', 'lit', 'lit', 'lit', 'lit', 'lit', 'dark']);
  });

  it('worked example: a wrong double is a loss, a left step is left, a zero is dark, Find below zero is not a loss', () => {
    const lamps = footlights(dayRecord(43, varied()), varied());
    const by = Object.fromEntries(lamps.map((l) => [l.step, l]));
    // the lever is on Pair (G-20 ruling 178), so a lost double is Pair's
    expect(by.pair).toMatchObject({ paid: -60, text: '−60', state: 'lost' });
    expect(by.count).toMatchObject({ paid: 70, text: '70', state: 'lit' });
    expect(by.jump).toMatchObject({ paid: 0, text: '0', state: 'left' });
    expect(by.ink).toMatchObject({ paid: 0, text: '0', state: 'dark' });
    expect(by.find).toMatchObject({ paid: -13, text: '−13', state: 'dark' });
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
    expect(lamps.length).toBe(8);
    expect(lamps[1]).toMatchObject({ step: 'count', paid: 0, text: '0', state: 'dark' });
  });

  it('over 60 cards: eight lamps, the same twice, and what they paid adds up to the big number', () => {
    for (const card of cards) {
      for (const results of [filled(), varied()]) {
        const day = dayRecord(card, results);
        const lamps = footlights(day, results);
        expect(footlights(day, results)).toEqual(lamps);
        expect(lamps.length).toBe(8);
        expect(lamps.reduce((t, l) => t + l.paid, 0)).toBe(day.score.points);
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
