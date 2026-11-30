import { describe, expect, it } from '@jest/globals';

import {
  laneTouchAt,
  VELOCITY_LANE_TOP,
  VELOCITY_STALK_HEIGHT,
} from '@/features/studio/roll/velocityLaneLayout';

const at = (x: number, y: number) => laneTouchAt({ x, y, stepWidth: 30, steps: 16 });

describe('laneTouchAt', () => {
  it('reads the step under the finger and the velocity its height means', () => {
    expect(at(95, VELOCITY_LANE_TOP)).toEqual({ step: 3, velocity: 1 });
    expect(at(95, VELOCITY_LANE_TOP + VELOCITY_STALK_HEIGHT / 2)).toEqual({
      step: 3,
      velocity: 0.5,
    });
  });

  it('rounds to 5%', () => {
    // 0.27 of the way down: 0.73, rounded to 0.75.
    expect(at(0, VELOCITY_LANE_TOP + VELOCITY_STALK_HEIGHT * 0.27).velocity).toBe(0.75);
  });

  it('keeps the velocity and the step within their ranges', () => {
    expect(at(-10, 500)).toEqual({ step: 0, velocity: 0.05 });
    expect(at(10_000, -50)).toEqual({ step: 15, velocity: 1 });
  });
});
