import { describe, expect, it } from '@jest/globals';

import {
  pickOne,
  pickWeighted,
  randomInteger,
  randomSeed,
  seededRandom,
} from '@/domain/beatmaker/seededRandom';

const draw = (seed: number, count: number) => {
  const random = seededRandom(seed);
  return Array.from({ length: count }, () => random());
};

/** A source that gives the numbers it is told to, in turn. */
const giving =
  (...numbers: number[]) =>
  () =>
    numbers.shift() ?? 0;

describe('seededRandom', () => {
  it('gives the same numbers for the same seed, and others for another', () => {
    expect(draw(42, 5)).toEqual(draw(42, 5));
    expect(draw(42, 5)).not.toEqual(draw(43, 5));
  });

  it('gives numbers from 0 up to 1', () => {
    for (const number of draw(7, 1000)) {
      expect(number).toBeGreaterThanOrEqual(0);
      expect(number).toBeLessThan(1);
    }
  });
});

describe('randomSeed', () => {
  it('is a whole number that fits in 32 bits', () => {
    expect(randomSeed(giving(0))).toBe(0);
    expect(randomSeed(giving(0.999_999_999_9))).toBe(2 ** 32 - 1);
  });
});

describe('randomInteger', () => {
  it('covers both ends of the range', () => {
    expect(randomInteger(giving(0), 3, 5)).toBe(3);
    expect(randomInteger(giving(0.999), 3, 5)).toBe(5);
    expect(randomInteger(giving(0.5), 4, 4)).toBe(4);
  });
});

describe('pickOne', () => {
  it('picks by where the number falls', () => {
    expect(pickOne(giving(0), ['a', 'b', 'c'])).toBe('a');
    expect(pickOne(giving(0.7), ['a', 'b', 'c'])).toBe('c');
  });
});

describe('pickWeighted', () => {
  const weights = { a: 1, b: 0, c: 3 } as const;
  const weightOf = (item: keyof typeof weights) => weights[item];

  it('picks by the share of the weights the number falls in', () => {
    expect(pickWeighted(giving(0.2), ['a', 'b', 'c'], weightOf)).toBe('a');
    expect(pickWeighted(giving(0.3), ['a', 'b', 'c'], weightOf)).toBe('c');
  });

  it('never picks an item that weighs nothing', () => {
    const random = seededRandom(1);
    for (let draws = 0; draws < 200; draws++) {
      expect(pickWeighted(random, ['a', 'b', 'c'], weightOf)).not.toBe('b');
    }
  });

  it('falls back to the first item when nothing weighs anything', () => {
    expect(pickWeighted(giving(0.5), ['a', 'b'], () => 0)).toBe('a');
  });
});
