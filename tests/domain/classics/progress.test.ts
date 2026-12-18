import { describe, expect, it } from '@jest/globals';

import { LEVELS, STARS_TO_OPEN_NEXT, THEMES } from '@/domain/classics/classics';
import {
  hasStar,
  isLevelOpen,
  NO_PROGRESS,
  progressIn,
  starsInLevel,
  starsOf,
  totalStars,
  withStar,
} from '@/domain/classics/progress';

const [first, second] = THEMES;
if (first === undefined || second === undefined) throw new Error('Two themes at least.');
const IDS = new Set(THEMES.map((theme) => theme.id));

describe('stars', () => {
  it('are earned once each, kept in their order', () => {
    const progress = withStar(withStar(NO_PROGRESS, first, 'read'), first, 'listen');
    expect(starsOf(progress, first)).toEqual(['listen', 'read']);
    expect(withStar(progress, first, 'read')).toBe(progress);
    expect(hasStar(progress, first, 'read')).toBe(true);
    expect(hasStar(progress, second, 'read')).toBe(false);
    expect(totalStars(withStar(progress, second, 'code'))).toBe(3);
  });

  it('open the next level once a level has enough of them', () => {
    const [level] = LEVELS;
    if (level === undefined) throw new Error('A level first.');
    expect(isLevelOpen(NO_PROGRESS, LEVELS, 0)).toBe(true);
    expect(isLevelOpen(NO_PROGRESS, LEVELS, 1)).toBe(false);
    expect(isLevelOpen(NO_PROGRESS, LEVELS, 99)).toBe(false);
    let progress = NO_PROGRESS;
    for (const theme of level.themes.slice(0, STARS_TO_OPEN_NEXT / 4)) {
      for (const star of ['listen', 'play', 'read', 'code'] as const) {
        progress = withStar(progress, theme, star);
      }
    }
    expect(starsInLevel(progress, level)).toBe(STARS_TO_OPEN_NEXT);
    expect(isLevelOpen(progress, LEVELS, 1)).toBe(true);
  });
});

describe('progressIn', () => {
  it('keeps the stars of themes the app has, and nothing else', () => {
    expect(
      progressIn(
        { [first.id]: ['code', 'listen', 'shine', 4], gone: ['listen'], [second.id]: 'listen' },
        IDS,
      ),
    ).toEqual({ [first.id]: ['listen', 'code'] });
    expect(progressIn({ [first.id]: [] }, IDS)).toEqual({});
  });

  it('reads anything that is not a list of stars as no progress', () => {
    expect(progressIn(undefined, IDS)).toBe(NO_PROGRESS);
    expect(progressIn(null, IDS)).toBe(NO_PROGRESS);
    expect(progressIn(['listen'], IDS)).toBe(NO_PROGRESS);
    expect(progressIn('stars', IDS)).toBe(NO_PROGRESS);
  });
});
