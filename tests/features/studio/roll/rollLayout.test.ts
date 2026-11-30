import { describe, expect, it } from '@jest/globals';

import {
  isBlackKey,
  pitchesFromTop,
  ROLL_ROW_HEIGHT,
  rowTop,
  touchAt,
} from '@/features/studio/roll/rollLayout';

const RANGE = { lowest: 48, highest: 60 };

describe('the roll layout', () => {
  it('lists the pitches from the top row down', () => {
    expect(pitchesFromTop({ lowest: 58, highest: 60 })).toEqual([60, 59, 58]);
  });

  it('puts the highest pitch on the top row', () => {
    expect(rowTop(60, RANGE)).toBe(0);
    expect(rowTop(48, RANGE)).toBe(12 * ROLL_ROW_HEIGHT);
  });

  it('tells the black keys', () => {
    expect([60, 61, 62, 63, 64, 65, 66].map(isBlackKey)).toEqual([
      false,
      true,
      false,
      true,
      false,
      false,
      true,
    ]);
  });
});

describe('touchAt', () => {
  const at = (x: number, y: number) => touchAt({ x, y, stepWidth: 30, steps: 16, range: RANGE });

  it('finds the step and the pitch under a point', () => {
    expect(at(95, ROLL_ROW_HEIGHT * 2 + 1)).toEqual({ step: 3, midi: 58, x: 95 });
  });

  it('keeps a point past the edges inside the pattern and the range', () => {
    expect(at(-5, -5)).toMatchObject({ step: 0, midi: 60 });
    expect(at(10_000, 10_000)).toMatchObject({ step: 15, midi: 48 });
  });
});
