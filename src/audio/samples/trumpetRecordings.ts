import { ORCHESTRA_LEVEL, ORCHESTRA_RELEASE_SHARE, SUSTAIN_LOOP } from './orchestraLoop';
import type { InstrumentSamples } from './sampleTypes';
import a3 from '../../../assets/audio/orchestra/trumpet/A3.wav';
import a5 from '../../../assets/audio/orchestra/trumpet/A5.wav';
import as4 from '../../../assets/audio/orchestra/trumpet/As4.wav';
import c4 from '../../../assets/audio/orchestra/trumpet/C4.wav';
import c6 from '../../../assets/audio/orchestra/trumpet/C6.wav';
import d5 from '../../../assets/audio/orchestra/trumpet/D5.wav';
import ds4 from '../../../assets/audio/orchestra/trumpet/Ds4.wav';
import f3 from '../../../assets/audio/orchestra/trumpet/F3.wav';
import f5 from '../../../assets/audio/orchestra/trumpet/F5.wav';

/**
 * A trumpet played sustained, 9 notes from F3 to C6. Recorded for the
 * VS Chamber Orchestra 2: Community Edition (CC0). See assets/audio/orchestra/LICENSE.md.
 */
export const TRUMPET_SAMPLES: InstrumentSamples = {
  recordings: [
    { midi: 53, asset: f3, loop: SUSTAIN_LOOP },
    { midi: 57, asset: a3, loop: SUSTAIN_LOOP },
    { midi: 60, asset: c4, loop: SUSTAIN_LOOP },
    { midi: 63, asset: ds4, loop: SUSTAIN_LOOP },
    { midi: 70, asset: as4, loop: SUSTAIN_LOOP },
    { midi: 74, asset: d5, loop: SUSTAIN_LOOP },
    { midi: 77, asset: f5, loop: SUSTAIN_LOOP },
    { midi: 81, asset: a5, loop: SUSTAIN_LOOP },
    { midi: 84, asset: c6, loop: SUSTAIN_LOOP },
  ],
  level: ORCHESTRA_LEVEL,
  releaseShare: ORCHESTRA_RELEASE_SHARE,
};
