import { ORCHESTRA_LEVEL, ORCHESTRA_RELEASE_SHARE, SUSTAIN_LOOP } from './orchestraLoop';
import type { InstrumentSamples } from './sampleTypes';
import b5 from '../../../assets/audio/orchestra/violas/B5.wav';
import c3 from '../../../assets/audio/orchestra/violas/C3.wav';
import c5 from '../../../assets/audio/orchestra/violas/C5.wav';
import d4 from '../../../assets/audio/orchestra/violas/D4.wav';
import d6 from '../../../assets/audio/orchestra/violas/D6.wav';
import e3 from '../../../assets/audio/orchestra/violas/E3.wav';
import e5 from '../../../assets/audio/orchestra/violas/E5.wav';
import f4 from '../../../assets/audio/orchestra/violas/F4.wav';
import g3 from '../../../assets/audio/orchestra/violas/G3.wav';

/**
 * A viola section played sustained with vibrato, 9 notes from C3 to D6. Recorded for the
 * VS Chamber Orchestra 2: Community Edition (CC0). See assets/audio/orchestra/LICENSE.md.
 */
export const VIOLAS_SAMPLES: InstrumentSamples = {
  recordings: [
    { midi: 48, asset: c3, loop: SUSTAIN_LOOP },
    { midi: 52, asset: e3, loop: SUSTAIN_LOOP },
    { midi: 55, asset: g3, loop: SUSTAIN_LOOP },
    { midi: 62, asset: d4, loop: SUSTAIN_LOOP },
    { midi: 65, asset: f4, loop: SUSTAIN_LOOP },
    { midi: 72, asset: c5, loop: SUSTAIN_LOOP },
    { midi: 76, asset: e5, loop: SUSTAIN_LOOP },
    { midi: 83, asset: b5, loop: SUSTAIN_LOOP },
    { midi: 86, asset: d6, loop: SUSTAIN_LOOP },
  ],
  level: ORCHESTRA_LEVEL,
  releaseShare: ORCHESTRA_RELEASE_SHARE,
};
