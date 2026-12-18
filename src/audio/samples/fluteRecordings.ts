import { ORCHESTRA_LEVEL, ORCHESTRA_RELEASE_SHARE, SUSTAIN_LOOP } from './orchestraLoop';
import type { InstrumentSamples } from './sampleTypes';
import a4 from '../../../assets/audio/orchestra/flute/A4.wav';
import a5 from '../../../assets/audio/orchestra/flute/A5.wav';
import a6 from '../../../assets/audio/orchestra/flute/A6.wav';
import c4 from '../../../assets/audio/orchestra/flute/C4.wav';
import c5 from '../../../assets/audio/orchestra/flute/C5.wav';
import c6 from '../../../assets/audio/orchestra/flute/C6.wav';
import c7 from '../../../assets/audio/orchestra/flute/C7.wav';
import e4 from '../../../assets/audio/orchestra/flute/E4.wav';
import e6 from '../../../assets/audio/orchestra/flute/E6.wav';

/**
 * A concert flute played sustained with vibrato, 9 notes from C4 to C7. Recorded for the
 * VS Chamber Orchestra 2: Community Edition (CC0). See assets/audio/orchestra/LICENSE.md.
 */
export const FLUTE_SAMPLES: InstrumentSamples = {
  recordings: [
    { midi: 60, asset: c4, loop: SUSTAIN_LOOP },
    { midi: 64, asset: e4, loop: SUSTAIN_LOOP },
    { midi: 69, asset: a4, loop: SUSTAIN_LOOP },
    { midi: 72, asset: c5, loop: SUSTAIN_LOOP },
    { midi: 81, asset: a5, loop: SUSTAIN_LOOP },
    { midi: 84, asset: c6, loop: SUSTAIN_LOOP },
    { midi: 88, asset: e6, loop: SUSTAIN_LOOP },
    { midi: 93, asset: a6, loop: SUSTAIN_LOOP },
    { midi: 96, asset: c7, loop: SUSTAIN_LOOP },
  ],
  level: ORCHESTRA_LEVEL,
  releaseShare: ORCHESTRA_RELEASE_SHARE,
};
