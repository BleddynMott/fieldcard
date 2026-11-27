// G-05 review 49 to 51: columns() decides what the player reads as the crowd, so it is tested.
import { describe, expect, it } from 'vitest';
import { columns, dialPoint } from '../src/lib/stage';

describe('columns: a field as cards in the house', () => {
  it('bins by place, both edges included, and scales the tallest column to the rows', () => {
    const c = columns([0, 0, 0, 0, 0.5, 1], 0, 1, 4, 8);
    expect(c).toEqual([8, 0, 2, 2]);
  });
  it('a column with anyone in it shows at least one card', () => {
    const c = columns([...Array(100).fill(0.1), 0.9], 0, 1, 4, 9);
    expect(c[0]).toBe(9);
    expect(c[3]).toBe(1);
  });
  it('skips what is off the range or not a number, and an empty field is an empty house', () => {
    expect(columns([-1, 2, Number.NaN], 0, 1, 3, 9)).toEqual([0, 0, 0]);
    expect(columns([], 0, 1, 3, 9)).toEqual([0, 0, 0]);
  });
  it('refuses a range with no width', () => {
    expect(() => columns([1], 1, 1)).toThrow();
  });
});

describe('dialPoint', () => {
  it('0 is left, 50 is the top, 100 is right', () => {
    expect(dialPoint(100, 100, 50, 0)[0]).toBeCloseTo(50);
    expect(dialPoint(100, 100, 50, 50)[1]).toBeCloseTo(50);
    expect(dialPoint(100, 100, 50, 100)[0]).toBeCloseTo(150);
  });
});
