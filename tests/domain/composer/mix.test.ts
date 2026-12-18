import { describe, expect, it } from '@jest/globals';

import { mixerFor } from '@/domain/composer/mix';
import { DEFAULT_MIXER } from '@/domain/song/defaults';

describe('mixerFor', () => {
  it('sets each part at its level in the mix', () => {
    expect(mixerFor('kick')).toEqual({ ...DEFAULT_MIXER, volume: 0.85 });
    expect(mixerFor('lead')).toMatchObject({ volume: 0.55, reverb: 0.2, delay: 0.15 });
  });

  it('ducks the bass, chords, pad and arpeggio under the kick as much as the genre pumps', () => {
    expect(mixerFor('pad', 0.5).sidechain).toBe(0.5);
    expect(mixerFor('bass', 0.5).sidechain).toBe(0.5);
    expect(mixerFor('lead', 0.5).sidechain).toBe(0);
    expect(mixerFor('kick', 0.5).sidechain).toBe(0);
  });

  it('does not duck anything when the genre does not pump', () => {
    expect(mixerFor('chords').sidechain).toBe(0);
  });
});
