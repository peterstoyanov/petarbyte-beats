import { describe, expect, it } from '@jest/globals';

import {
  composerOf,
  findTheme,
  LEVEL_NAMES,
  LEVELS,
  levelOf,
  THEMES,
  workTitle,
} from '@/domain/classics/classics';

const theme = (id: string) => {
  const found = findTheme(id);
  if (found === undefined) throw new Error(`No theme ${id}.`);
  return found;
};

describe('the classics', () => {
  it('put every theme in one of five levels, ten or more each, easiest first', () => {
    expect(LEVELS.map((level) => level.name)).toEqual(LEVEL_NAMES);
    expect(LEVELS.flatMap((level) => level.themes)).toHaveLength(THEMES.length);
    for (const level of LEVELS) expect(level.themes.length).toBeGreaterThanOrEqual(10);
    const hardest = (index: number) =>
      Math.max(...(LEVELS[index]?.themes.map((each) => each.difficulty) ?? []));
    const easiest = (index: number) =>
      Math.min(...(LEVELS[index]?.themes.map((each) => each.difficulty) ?? []));
    for (let index = 1; index < LEVELS.length; index++) {
      expect(easiest(index)).toBeGreaterThanOrEqual(hardest(index - 1));
    }
  });

  it('find the fate motif easy and a fast finale hard', () => {
    expect(levelOf(theme('beethoven-5-fate'))?.index).toBe(0);
    expect(levelOf(theme('beethoven-7-finale'))?.index).toBeGreaterThanOrEqual(3);
  });

  it('know how long each theme plays', () => {
    // Five bars of 2/4 at 216 quarter notes a minute.
    expect(theme('beethoven-5-fate').seconds).toBeCloseTo((10 * 60) / 216);
    expect(theme('beethoven-5-fate').pickupTicks).toBe(0);
    expect(theme('mozart-40').pickupTicks).toBe(48);
  });

  it('name the composer and the work', () => {
    expect(composerOf(theme('dvorak-9-largo'), 'en')).toBe('Dvořák');
    expect(workTitle(theme('beethoven-3-eroica'), 'en')).toBe(
      'Symphony No. 3 in E-flat major, Eroica',
    );
    expect(workTitle(theme('mozart-40'), 'en')).toBe('Symphony No. 40 in G minor');
    expect(findTheme('no-such-theme')).toBeUndefined();
  });
});
