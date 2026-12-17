import { describe, expect, it } from '@jest/globals';

import { beatGrid, stepWidth } from '@/features/studio/rack/rackLayout';

describe('stepWidth', () => {
  it('shares the room beside the names between the steps', () => {
    // 800 - 140 for the names - 32 of padding leaves 628 for 16 steps: 39 each.
    expect(stepWidth(800, 16)).toBe(39);
  });

  it('keeps a step wide enough for a finger, and no wider than a square', () => {
    expect(stepWidth(390, 128)).toBe(32);
    expect(stepWidth(2000, 16)).toBe(44);
  });
});

describe('beatGrid', () => {
  it('puts half a bar in a row on a phone, every step about a finger wide', () => {
    // 402 - 32 of padding leaves 370 for 8 steps: 46 each.
    expect(beatGrid(402)).toEqual({ perRow: 8, stepWidth: 46 });
    expect(beatGrid(360)).toEqual({ perRow: 8, stepWidth: 41 });
  });

  it('puts a whole bar in a row once 16 steps fit at 44pt, and no step grows past 56', () => {
    // 16 steps of 44 and 32 of padding need 736.
    expect(beatGrid(735)).toEqual({ perRow: 8, stepWidth: 56 });
    expect(beatGrid(736)).toEqual({ perRow: 16, stepWidth: 44 });
    expect(beatGrid(1376)).toEqual({ perRow: 16, stepWidth: 56 });
  });
});
