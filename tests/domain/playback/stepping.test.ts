import { describe, expect, it } from '@jest/globals';

import { nearestStep, steppedTo } from '@/domain/playback/stepping';
import { requirePatternName } from '@/domain/song/ids';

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
  const main = requirePatternName('main');
  const verse = requirePatternName('verse');
  const sounding = { patternName: main, step: 7, time: 10 };
  const next = { patternName: main, step: 8, time: 10.2 };

  it('records on the step sounding or the next, whichever is nearer', () => {
    expect(nearestStep(sounding, next, 10.05)).toEqual({ patternName: main, step: 7 });
    expect(nearestStep(sounding, next, 10.15)).toEqual({ patternName: main, step: 8 });
  });

  it('goes on to the next pattern of the song, and to a step late by its swing', () => {
    const last = { patternName: main, step: 31, time: 10 };
    expect(nearestStep(last, { patternName: verse, step: 0, time: 10.2 }, 10.15)).toEqual({
      patternName: verse,
      step: 0,
    });
    // A swung step that comes late is nearer later than half a step.
    expect(nearestStep(sounding, { ...next, time: 10.3 }, 10.14)).toEqual({
      patternName: main,
      step: 7,
    });
  });

  it('records on the first step when nothing sounds yet', () => {
    expect(nearestStep(undefined, next, 9.9)).toEqual({ patternName: main, step: 8 });
  });
});
