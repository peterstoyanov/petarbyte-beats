import { describe, expect, it } from '@jest/globals';

import { CODE_LANGUAGES } from '@/domain/languages/codeLanguages';
import { MAKER_PATHS } from '@/domain/start/makerPath';
import { findPreset } from '@/presets/catalog';

import { CLIPS, type Region } from '../../../../store/art/src/video/clips';

const isOnScreen = ({ left, top, width, height }: Region) =>
  left >= 0 && top >= 0 && width > 0 && height > 0 && left + width <= 1 && top + height <= 1;

describe('CLIPS', () => {
  it.each(Object.entries(CLIPS))('watches parts of the screen inside it, for %s', (_, clip) => {
    expect(isOnScreen(clip.playhead)).toBe(true);
    if (clip.firstStep.kind === 'lights') expect(isOnScreen(clip.firstStep.region)).toBe(true);
  });

  it.each(Object.entries(CLIPS))('saves answers the app could have saved, for %s', (_, clip) => {
    const { onboarding } = clip;

    expect(CODE_LANGUAGES).toContain(onboarding.language);
    if ('path' in onboarding) expect(MAKER_PATHS).toContain(onboarding.path);
  });

  it.each(Object.entries(CLIPS))('opens the song it says it plays, for %s', (_, clip) => {
    if (clip.address === '/') {
      expect(clip.song).toBe('overture');
      return;
    }
    expect(clip.address).toBe(`/studio/${clip.song}?start=listen`);
    expect(findPreset(clip.song)).toBeDefined();
  });
});
