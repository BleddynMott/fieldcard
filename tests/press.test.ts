// G-18: Next on a reveal that follows a button at once is deaf for a moment (heldNext).
import { afterEach, describe, expect, it, vi } from 'vitest';
import { heldNext } from '../src/lib/press';

afterEach(() => vi.restoreAllMocks());

describe('heldNext', () => {
  it('ignores Next before the reveal shows and for ms after, then passes it on', () => {
    let now = 1000;
    vi.spyOn(performance, 'now').mockImplementation(() => now);
    const fn = vi.fn();
    const h = heldNext(fn, () => 260);
    h.next(); // the reveal has not shown
    expect(fn).not.toHaveBeenCalled();
    h.open();
    now += 80; // the second tap of a double tap
    h.next();
    expect(fn).not.toHaveBeenCalled();
    now += 179; // 259 ms after: still deaf
    h.next();
    expect(fn).not.toHaveBeenCalled();
    now += 1; // 260 ms: Next works
    h.next();
    expect(fn).toHaveBeenCalledTimes(1);
  });
});
