import { describe, expect, it } from '@jest/globals';

import { LESSONS } from '@/domain/coach/lessons';
import { LOCALES } from '@/domain/i18n/locales';
import { TOUR_FEATURES, tourCounts, type TourAction } from '@/features/tour/tourFeatures';
import { TOUR_MESSAGES } from '@/features/tour/tourMessages';
import { findPreset } from '@/presets/catalog';

/** Whether an action leads somewhere that exists. */
const leadsSomewhere = (action: TourAction): boolean => {
  if (action.kind === 'listen') return findPreset(action.presetId) !== undefined;
  if (action.kind === 'lesson') return LESSONS[action.lesson] !== undefined;
  return true;
};

describe('the tour', () => {
  it('tells each feature once, with a way to try it that exists', () => {
    expect(new Set(TOUR_FEATURES.map((feature) => feature.id)).size).toBe(TOUR_FEATURES.length);
    for (const feature of TOUR_FEATURES) expect(leadsSomewhere(feature.action)).toBe(true);
  });

  it.each(LOCALES)('tells every feature in %s, in a sentence and a few steps', (locale) => {
    const features = TOUR_MESSAGES[locale].features(tourCounts(locale));
    for (const { id } of TOUR_FEATURES) {
      const words = features[id];
      expect(words.pitch).toMatch(/\.$/);
      expect(words.steps.length).toBeGreaterThanOrEqual(2);
      expect(words.steps.length).toBeLessThanOrEqual(3);
      expect(words.tryLabel.length).toBeGreaterThan(0);
    }
  });

  it('counts its numbers from what the app holds', () => {
    const { languages, lessons } = tourCounts('bg');
    expect(languages).toMatch(/ или C\+\+$/);
    expect(lessons).toBe(LESSONS.length);
  });
});
