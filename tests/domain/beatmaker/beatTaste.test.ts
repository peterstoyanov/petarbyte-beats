import { describe, expect, it } from '@jest/globals';

import {
  heard,
  isLikedIn,
  nextRecipe,
  NO_TASTE,
  skipped,
  styleWeight,
  tasteFrom,
  withLike,
} from '@/domain/beatmaker/beatTaste';
import { beatFingerprint, planBeat, type BeatRecipe } from '@/domain/beatmaker/makeBeat';
import { GENRE_IDS } from '@/domain/composer/genres';
import { seededRandom } from '@/domain/random/seededRandom';

const TRAP: BeatRecipe = { style: 'trap', seed: 1 };
const plan = planBeat(TRAP);

/** A source that gives the numbers it is told to, in turn, then a seeded stream. */
const giving = (...numbers: number[]) => {
  const rest = seededRandom(9);
  return () => numbers.shift() ?? rest();
};

describe('nextRecipe', () => {
  it('makes a beat in any of the genres', () => {
    const random = seededRandom(1);
    const styles = new Set(Array.from({ length: 300 }, () => nextRecipe(NO_TASTE, random).style));
    expect(styles.size).toBe(GENRE_IDS.length);
  });

  it('never makes a beat the person turned down', () => {
    const taste = skipped(NO_TASTE, plan);
    // Boom bap weighs 1 and comes first, then trap, turned down once: 0.85 of the 25.85 the 26
    // genres weigh. So 0.05 of the weights falls on trap, and the first seed tried is the one of
    // the beat turned down.
    const recipe = nextRecipe(taste, giving(0.05, TRAP.seed / 2 ** 32));
    expect(recipe.style).toBe('trap');
    expect(recipe.seed).not.toBe(TRAP.seed);
    expect(beatFingerprint(planBeat(recipe))).not.toBe(beatFingerprint(plan));
  });

  it('does not make a beat just heard again', () => {
    const taste = heard(NO_TASTE, plan);
    const random = seededRandom(4);
    for (let beats = 0; beats < 50; beats++) {
      expect(beatFingerprint(planBeat(nextRecipe(taste, random)))).not.toBe(beatFingerprint(plan));
    }
  });
});

describe('styleWeight', () => {
  it('weighs every style the same at first', () => {
    const weights = GENRE_IDS.map((style) => styleWeight(NO_TASTE, style));
    expect(new Set(weights).size).toBe(1);
  });

  it('favours the styles liked, up to a point', () => {
    const likedOnce = withLike(NO_TASTE, TRAP, true);
    expect(styleWeight(likedOnce, 'trap')).toBeGreaterThan(styleWeight(likedOnce, 'house'));
    const likedOften = Array.from({ length: 30 }, (_, seed) => ({ style: 'trap', seed }) as const);
    expect(styleWeight({ ...NO_TASTE, liked: likedOften }, 'trap')).toBeLessThan(5);
  });

  it('leans a little toward the family of the styles liked', () => {
    const taste = [1, 2, 3, 4].reduce(
      (liked, seed) => withLike(liked, { style: 'trap', seed }, true),
      NO_TASTE,
    );
    const drill = styleWeight(taste, 'drill');
    expect(drill).toBeGreaterThan(styleWeight(taste, 'house'));
    expect(drill).toBeLessThan(styleWeight(taste, 'trap'));
    const likedOften = Array.from({ length: 30 }, (_, seed) => ({ style: 'trap', seed }) as const);
    expect(styleWeight({ ...NO_TASTE, liked: likedOften }, 'drill')).toBe(2);
  });

  it('turns away from the styles skipped, but never for good', () => {
    const taste = Array.from({ length: 40 }, (_, seed) =>
      planBeat({ style: 'drill', seed }),
    ).reduce(skipped, NO_TASTE);
    expect(styleWeight(taste, 'drill')).toBeLessThan(styleWeight(taste, 'house'));
    expect(styleWeight(taste, 'drill')).toBeGreaterThan(0);
  });

  it('makes the style just heard less likely next', () => {
    const taste = heard(NO_TASTE, plan);
    expect(styleWeight(taste, 'trap')).toBeLessThan(styleWeight(taste, 'house'));
  });
});

describe('the taste', () => {
  it('remembers the beats heard, newest first, and only the last few', () => {
    const plans = Array.from({ length: 60 }, (_, seed) => planBeat({ style: 'lofi', seed }));
    const taste = plans.reduce(heard, NO_TASTE);
    expect(taste.recent.length).toBeLessThan(plans.length);
    expect(taste.recent[0]?.fingerprint).toBe(beatFingerprint(plans.at(-1) ?? plan));
  });

  it('likes a beat, and takes the like back', () => {
    const liked = withLike(NO_TASTE, TRAP, true);
    expect(isLikedIn(liked, TRAP)).toBe(true);
    expect(isLikedIn(withLike(liked, TRAP, true), TRAP)).toBe(true);
    expect(withLike(liked, TRAP, true).liked).toHaveLength(1);
    expect(isLikedIn(withLike(liked, TRAP, false), TRAP)).toBe(false);
  });

  it('takes the like off a beat turned down', () => {
    const taste = skipped(withLike(NO_TASTE, TRAP, true), plan);
    expect(isLikedIn(taste, TRAP)).toBe(false);
    expect(taste.skipped).toEqual([{ style: 'trap', fingerprint: beatFingerprint(plan) }]);
  });
});

describe('tasteFrom', () => {
  it('reads back a taste that was saved', () => {
    const taste = heard(skipped(withLike(NO_TASTE, TRAP, true), plan), plan);
    expect(tasteFrom(JSON.parse(JSON.stringify(taste)))).toEqual(taste);
  });

  it('leaves out whatever in a file is not a taste', () => {
    expect(
      tasteFrom({
        liked: [
          TRAP,
          { style: 'polka', seed: 1 },
          { style: 'trap', seed: -1 },
          { style: 'trap' },
          4,
        ],
        skipped: [
          { style: 'house', fingerprint: 'x...' },
          { style: 'house', fingerprint: 3 },
        ],
        recent: 'none',
      }),
    ).toEqual({ liked: [TRAP], skipped: [{ style: 'house', fingerprint: 'x...' }], recent: [] });
  });

  it('reads the dembow of the first beats as reggaeton, the genre that took it over', () => {
    expect(
      tasteFrom({
        liked: [{ style: 'dembow', seed: 4 }],
        skipped: [{ style: 'dembow', fingerprint: 'x...' }],
        recent: [],
      }),
    ).toEqual({
      liked: [{ style: 'reggaeton', seed: 4 }],
      skipped: [{ style: 'reggaeton', fingerprint: 'x...' }],
      recent: [],
    });
  });

  it('counts a file that is not a taste for none', () => {
    expect(tasteFrom(undefined)).toEqual(NO_TASTE);
    expect(tasteFrom([1, 2])).toEqual(NO_TASTE);
    expect(tasteFrom(null)).toEqual(NO_TASTE);
  });
});
