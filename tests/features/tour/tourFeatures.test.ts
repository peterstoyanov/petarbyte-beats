import { describe, expect, it } from '@jest/globals';

import { LESSONS } from '@/domain/coach/lessons';
import { TOUR_FEATURES, type TourAction } from '@/features/tour/tourFeatures';
import { findPreset } from '@/presets/catalog';

/** Whether an action leads somewhere that exists. */
const leadsSomewhere = (action: TourAction): boolean => {
  if (action.kind === 'listen') return findPreset(action.presetId) !== undefined;
  if (action.kind === 'lesson') return LESSONS[action.lesson] !== undefined;
  return true;
};

describe('the tour', () => {
  it('tells each feature once, in a sentence and a few steps, with a way to try it', () => {
    expect(new Set(TOUR_FEATURES.map((feature) => feature.id)).size).toBe(TOUR_FEATURES.length);
    for (const feature of TOUR_FEATURES) {
      expect(feature.pitch).toMatch(/\.$/);
      expect(feature.steps.length).toBeGreaterThanOrEqual(2);
      expect(feature.steps.length).toBeLessThanOrEqual(3);
      expect(leadsSomewhere(feature.action)).toBe(true);
    }
  });
});
