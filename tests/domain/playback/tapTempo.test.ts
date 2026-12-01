import { describe, expect, it } from '@jest/globals';

import { addTap, tempoOfTaps } from '@/domain/playback/tapTempo';

const tapsAt = (...times: number[]) => times.reduce(addTap, []);

describe('tap tempo', () => {
  it('beats a tempo from three taps on, averaging the intervals', () => {
    expect(tempoOfTaps(tapsAt(0, 500))).toBeUndefined();
    expect(tempoOfTaps(tapsAt(0, 500, 1000))).toBe(120);
    expect(tempoOfTaps(tapsAt(0, 400, 1000, 1500))).toBe(120);
  });

  it('forgets taps from more than two and a half seconds ago', () => {
    expect(tapsAt(0, 500, 3200, 3700)).toEqual([3200, 3700]);
  });
});
