import { describe, expect, it } from '@jest/globals';

import { nearestStep, steppedTo } from '@/domain/playback/stepping';

describe('steppedTo', () => {
  it('starts at the first step going forward and at the last going back', () => {
    expect(steppedTo(undefined, 1, 16)).toBe(0);
    expect(steppedTo(undefined, -1, 16)).toBe(15);
  });

  it('moves one step, going round at either end', () => {
    expect(steppedTo(4, 1, 16)).toBe(5);
    expect(steppedTo(15, 1, 16)).toBe(0);
    expect(steppedTo(0, -1, 16)).toBe(15);
  });
});

describe('nearestStep', () => {
  const sounding = { step: 7, startedAt: 10, stepSeconds: 0.2, steps: 16 };

  it('records on the step sounding until it is half over, then on the next', () => {
    expect(nearestStep({ ...sounding, now: 10.05 })).toBe(7);
    expect(nearestStep({ ...sounding, now: 10.15 })).toBe(8);
  });

  it('rounds the last step to the first', () => {
    expect(nearestStep({ ...sounding, step: 15, now: 10.15 })).toBe(0);
  });
});
