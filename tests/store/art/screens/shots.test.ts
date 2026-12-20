import { describe, expect, it } from '@jest/globals';

import { LOCALES } from '@/domain/i18n/locales';

import { FRAME_SIZES, isFrameSize } from '../../../../store/art/src/frames/sizes';
import { SHOTS } from '../../../../store/art/src/screens/shots';

const shots = Object.values(SHOTS);

describe('the store screenshots', () => {
  it('are enough for both stores, which ask for at least two and four', () => {
    expect(shots.length).toBeGreaterThanOrEqual(4);
    expect(shots.length).toBeLessThanOrEqual(8);
  });

  it('say something different on each picture, in every language', () => {
    LOCALES.forEach((locale) => {
      const headlines = shots.map((shot) => shot.headline[locale].trim());
      headlines.forEach((headline) => expect(headline).not.toBe(''));
      expect(new Set(headlines).size).toBe(headlines.length);
    });
  });

  it('keep each headline short enough to stay at two lines above the phone', () => {
    shots.forEach((shot) => {
      LOCALES.forEach((locale) => {
        expect(shot.headline[locale].length).toBeLessThanOrEqual(32);
      });
    });
  });

  it('open screens inside the app', () => {
    shots.forEach((shot) => expect(shot.address.startsWith('/')).toBe(true));
  });
});

describe('the store screenshot sizes', () => {
  it("are Apple's 6.9-inch iPhone size", () => {
    expect(FRAME_SIZES.apple).toMatchObject({ width: 1320, height: 2868 });
  });

  it('keep Google Play within twice the shorter side and at least 1080 px', () => {
    const { width, height } = FRAME_SIZES.play;
    expect(Math.max(width, height)).toBeLessThanOrEqual(2 * Math.min(width, height));
    expect(Math.min(width, height)).toBeGreaterThanOrEqual(1080);
  });

  it('names only the sizes there are', () => {
    expect(isFrameSize('apple')).toBe(true);
    expect(isFrameSize('play')).toBe(true);
    expect(isFrameSize('ipad')).toBe(false);
  });
});
