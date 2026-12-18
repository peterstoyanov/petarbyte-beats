import { describe, expect, it } from '@jest/globals';

import { rootOfRecording } from '@/domain/sounds/rootOfRecording';

import { silence, tick, whistle } from '../../support/sounds';

describe('rootOfRecording', () => {
  it('finds the key a note was played at, and how far off it is', () => {
    // A4 is 440 Hz; 445 Hz is about 20 cents sharp of it.
    expect(rootOfRecording(whistle([{ hz: 440, seconds: 0.8 }]))).toEqual({ key: 69, cents: 0 });
    const sharp = rootOfRecording(whistle([{ hz: 445, seconds: 0.8 }]));
    expect(sharp?.key).toBe(69);
    expect(sharp?.cents).toBeGreaterThan(10);
    expect(sharp?.cents).toBeLessThan(30);
  });

  it('finds no key in a sound with no clear pitch', () => {
    expect(rootOfRecording(silence())).toBeUndefined();
    expect(rootOfRecording(tick())).toBeUndefined();
  });
});
