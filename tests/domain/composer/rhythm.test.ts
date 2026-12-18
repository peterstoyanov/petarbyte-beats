import { describe, expect, it } from '@jest/globals';

import {
  euclid,
  euclidBar,
  hitsOf,
  mod,
  repeatBar,
  stepsOf,
  withHitInEverySpan,
} from '@/domain/composer/rhythm';

describe('euclid', () => {
  it('spreads three hits over eight steps as the tresillo', () => {
    expect(euclidBar(3, 8)).toBe('x..x..x.');
  });

  it('spreads four hits over sixteen steps as four on the floor', () => {
    expect(euclidBar(4, 16)).toBe('x...x...x...x...');
  });

  it('spreads five hits over sixteen steps as evenly as they go', () => {
    expect(euclidBar(5, 16)).toBe('x...x..x..x..x..');
  });

  it('starts later by the rotation, wrapping round', () => {
    expect(euclidBar(3, 8, 2)).toBe('x.x..x..');
    expect(euclid(3, 8, 8)).toEqual(euclid(3, 8));
  });

  it('plays every step when there are as many hits as steps, and none with no hits', () => {
    expect(euclidBar(4, 4)).toBe('xxxx');
    expect(euclidBar(0, 4)).toBe('....');
  });
});

describe('stepsOf', () => {
  it('reads a bar as sixteen steps, repeating a shorter one that fits', () => {
    expect(stepsOf('X.x.')).toEqual([2, 0, 1, 0, 2, 0, 1, 0, 2, 0, 1, 0, 2, 0, 1, 0]);
  });
});

describe('repeatBar', () => {
  it('plays a bar some number of times in a row', () => {
    expect(repeatBar([1, 0], 3)).toEqual([1, 0, 1, 0, 1, 0]);
  });
});

describe('hitsOf', () => {
  it('lists the hits and their loudness, leaving out the rests', () => {
    expect(hitsOf([2, 0, 1, 0])).toEqual([
      { step: 0, loudness: 2 },
      { step: 2, loudness: 1 },
    ]);
  });
});

describe('withHitInEverySpan', () => {
  it('adds a hit at the start of a span that has none', () => {
    const hits = withHitInEverySpan([{ step: 2, loudness: 1 }], 4, 8, 2);

    expect(hits).toEqual([
      { step: 2, loudness: 1 },
      { step: 4, loudness: 2 },
    ]);
  });

  it('leaves a span alone when a hit falls anywhere in it', () => {
    const hits = [
      { step: 3, loudness: 1 },
      { step: 6, loudness: 1 },
    ] as const;

    expect(withHitInEverySpan(hits, 4, 8, 2)).toEqual(hits);
  });
});

describe('mod', () => {
  it('wraps negative numbers round to the positive side', () => {
    expect(mod(-1, 7)).toBe(6);
    expect(mod(9, 7)).toBe(2);
  });
});
