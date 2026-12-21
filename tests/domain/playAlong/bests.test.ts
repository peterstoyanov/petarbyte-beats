import { describe, expect, it } from '@jest/globals';

import { bestsIn, NO_BESTS, withScore } from '@/domain/playAlong/bests';

const IDS = new Set(['a', 'b']);

describe('bestsIn', () => {
  it('keeps only the bests of themes that exist and that read as a best', () => {
    expect(
      bestsIn(
        {
          a: { stars: 2, accuracy: 0.9 },
          b: { stars: 4, accuracy: 0.9 },
          gone: { stars: 1, accuracy: 0.5 },
        },
        IDS,
      ),
    ).toEqual({ a: { stars: 2, accuracy: 0.9 } });
    expect(bestsIn({ a: { stars: 1.5, accuracy: 0.5 }, b: { stars: 1 } }, IDS)).toEqual({});
    expect(bestsIn({ a: { stars: 1, accuracy: 1.2 }, b: null }, IDS)).toEqual({});
  });

  it('reads anything that is no object as no bests', () => {
    expect(bestsIn(undefined, IDS)).toBe(NO_BESTS);
    expect(bestsIn('three stars', IDS)).toBe(NO_BESTS);
  });
});

describe('withScore', () => {
  it('takes a first score, and then only a better one', () => {
    const first = withScore(NO_BESTS, 'a', { stars: 1, accuracy: 0.6 });
    expect(first).toEqual({ a: { stars: 1, accuracy: 0.6 } });
    expect(withScore(first, 'a', { stars: 1, accuracy: 0.5 })).toBe(first);
    expect(withScore(first, 'a', { stars: 1, accuracy: 0.7 })).toEqual({
      a: { stars: 1, accuracy: 0.7 },
    });
    expect(withScore(first, 'a', { stars: 2, accuracy: 0.6 })).toEqual({
      a: { stars: 2, accuracy: 0.6 },
    });
  });

  it('takes no game without a note played', () => {
    expect(withScore(NO_BESTS, 'a', { stars: 0, accuracy: 0 })).toBe(NO_BESTS);
  });
});
