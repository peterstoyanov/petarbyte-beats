import { ORCHESTRA_LEVEL, ORCHESTRA_RELEASE_SHARE, SUSTAIN_LOOP } from './orchestraLoop';
import type { InstrumentSamples } from './sampleTypes';
import as3 from '../../../assets/audio/orchestra/oboe/As3.wav';
import as4 from '../../../assets/audio/orchestra/oboe/As4.wav';
import as5 from '../../../assets/audio/orchestra/oboe/As5.wav';
import d4 from '../../../assets/audio/orchestra/oboe/D4.wav';
import d5 from '../../../assets/audio/orchestra/oboe/D5.wav';
import d6 from '../../../assets/audio/orchestra/oboe/D6.wav';
import f4 from '../../../assets/audio/orchestra/oboe/F4.wav';
import f6 from '../../../assets/audio/orchestra/oboe/F6.wav';

/**
 * An oboe played with vibrato, 8 notes from A#3 to F6. Recorded for the
 * VS Chamber Orchestra 2: Community Edition (CC0). See assets/audio/orchestra/LICENSE.md.
 */
export const OBOE_SAMPLES: InstrumentSamples = {
  recordings: [
    { midi: 58, asset: as3, loop: SUSTAIN_LOOP },
    { midi: 62, asset: d4, loop: SUSTAIN_LOOP },
    { midi: 65, asset: f4, loop: SUSTAIN_LOOP },
    { midi: 70, asset: as4, loop: SUSTAIN_LOOP },
    { midi: 74, asset: d5, loop: SUSTAIN_LOOP },
    { midi: 82, asset: as5, loop: SUSTAIN_LOOP },
    { midi: 86, asset: d6, loop: SUSTAIN_LOOP },
    { midi: 89, asset: f6, loop: SUSTAIN_LOOP },
  ],
  level: ORCHESTRA_LEVEL,
  releaseShare: ORCHESTRA_RELEASE_SHARE,
};
