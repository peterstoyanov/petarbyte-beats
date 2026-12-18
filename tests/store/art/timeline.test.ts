import { describe, expect, it } from '@jest/globals';

import { STEPS_PER_BEAT } from '@/domain/song/limits';
import { stepSeconds } from '@/domain/song/timing';

import {
  BEAT,
  glowAt,
  HERO_STEP,
  HERO_TIME,
  LOOP_SECONDS,
  pressAt,
  STEP_COUNT,
  STEP_SECONDS,
  stepAt,
} from '../../../store/art/src/timeline';

/** When a step starts, in the first loop. */
const startOf = (step: number) => step * STEP_SECONDS;

describe('the store art timeline', () => {
  it('plays the beat the app opens on, a bar to each loop', () => {
    expect(STEP_COUNT).toBe(4 * STEPS_PER_BEAT);
    expect(STEP_SECONDS).toBe(stepSeconds(BEAT.bpm));
    expect(LOOP_SECONDS).toBeCloseTo(STEP_COUNT * STEP_SECONDS);
  });

  it('finds the step playing at any time, the loop going round before the start as after it', () => {
    expect(stepAt(0)).toBe(0);
    expect(stepAt(startOf(3.5))).toBe(3);
    expect(stepAt(LOOP_SECONDS + startOf(2.1))).toBe(2);
    expect(stepAt(-startOf(0.5))).toBe(STEP_COUNT - 1);
  });

  it('takes the still as the loud kick on its step lands, the key down and lit', () => {
    const kick = BEAT.lanes.find((lane) => lane.name === 'kick');
    expect(kick?.steps[HERO_STEP]).toBe(2);
    expect(stepAt(HERO_TIME)).toBe(HERO_STEP);
    expect(pressAt(HERO_TIME, HERO_STEP)).toBeCloseTo(1);
    expect(glowAt(HERO_TIME, HERO_STEP)).toBeGreaterThan(0.9);
  });

  it('presses a struck key down fast and lets it spring back', () => {
    const step = 5;
    expect(pressAt(startOf(step), step)).toBe(0);
    expect(pressAt(startOf(step) + 0.0125, step)).toBeCloseTo(0.5);
    const down = pressAt(startOf(step) + 0.025, step);
    const rising = pressAt(startOf(step) + 0.1, step);
    expect(down).toBeCloseTo(1);
    expect(rising).toBeLessThan(down);
    expect(pressAt(startOf(step + 2), step)).toBeLessThan(0.05);
  });

  it("fades a struck key's light over the next steps", () => {
    const step = 4;
    const lit = [0, 1, 2, 4].map((after) => glowAt(startOf(step) + after * STEP_SECONDS, step));
    expect(lit[0]).toBe(1);
    lit.slice(1).forEach((glow, index) => expect(glow).toBeLessThan(lit[index] ?? 0));
    expect(glowAt(startOf(step) - 0.01, step)).toBeLessThan(0.001);
  });

  it('comes round to the same moment after a loop, so the animation has no seam', () => {
    [0.01, 0.4, 1.3, 2.2].forEach((seconds) => {
      const later = seconds + LOOP_SECONDS;
      expect(stepAt(later)).toBe(stepAt(seconds));
      expect(pressAt(later, 7)).toBeCloseTo(pressAt(seconds, 7));
      expect(glowAt(later, 7)).toBeCloseTo(glowAt(seconds, 7));
    });
  });
});
