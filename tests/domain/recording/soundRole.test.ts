import { describe, expect, it } from '@jest/globals';

import { roleOf, traitsOf } from '@/domain/recording/soundRole';

import { crack, silence, thump, tick } from '../../support/sounds';

describe('traitsOf', () => {
  it('finds a thump mostly low, and much of a tick high', () => {
    expect(traitsOf(thump()).lowShare).toBeGreaterThan(0.5);
    expect(traitsOf(thump()).highShare).toBeLessThan(0.05);
    expect(traitsOf(tick()).highShare).toBeGreaterThan(0.35);
  });

  it('hears how long a sound rings', () => {
    expect(traitsOf(tick()).ringSeconds).toBeLessThan(0.08);
    expect(traitsOf(thump()).ringSeconds).toBeGreaterThan(0.15);
  });

  it('finds nothing in silence', () => {
    expect(traitsOf(silence())).toEqual({
      lowShare: 0,
      highShare: 0,
      ringSeconds: expect.any(Number),
    });
  });
});

describe('roleOf', () => {
  it('sorts each kind of sound into its role', () => {
    expect(roleOf(traitsOf(thump()))).toBe('low');
    expect(roleOf(traitsOf(crack()))).toBe('snap');
    expect(roleOf(traitsOf(tick()))).toBe('tick');
  });

  it('takes a short, fairly high sound for a tick, and a long one for a crack', () => {
    expect(roleOf({ lowShare: 0.1, highShare: 0.4, ringSeconds: 0.05 })).toBe('tick');
    expect(roleOf({ lowShare: 0.1, highShare: 0.4, ringSeconds: 0.3 })).toBe('snap');
    expect(roleOf({ lowShare: 0.1, highShare: 0.7, ringSeconds: 0.3 })).toBe('tick');
  });

  it('takes anything low enough for a thump', () => {
    expect(roleOf({ lowShare: 0.5, highShare: 0.4, ringSeconds: 0.05 })).toBe('low');
  });
});
