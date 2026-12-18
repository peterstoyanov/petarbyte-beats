import { ORCHESTRA_LEVEL, ORCHESTRA_RELEASE_SHARE, SUSTAIN_LOOP } from './orchestraLoop';
import type { InstrumentSamples } from './sampleTypes';
import a2 from '../../../assets/audio/orchestra/bassoon/A2.wav';
import a4 from '../../../assets/audio/orchestra/bassoon/A4.wav';
import c3 from '../../../assets/audio/orchestra/bassoon/C3.wav';
import c4 from '../../../assets/audio/orchestra/bassoon/C4.wav';
import c5 from '../../../assets/audio/orchestra/bassoon/C5.wav';
import e4 from '../../../assets/audio/orchestra/bassoon/E4.wav';
import g2 from '../../../assets/audio/orchestra/bassoon/G2.wav';
import g3 from '../../../assets/audio/orchestra/bassoon/G3.wav';
import g4 from '../../../assets/audio/orchestra/bassoon/G4.wav';

/**
 * A bassoon played with vibrato, 9 notes from G2 to C5. Recorded for the
 * VS Chamber Orchestra 2: Community Edition (CC0). See assets/audio/orchestra/LICENSE.md.
 */
export const BASSOON_SAMPLES: InstrumentSamples = {
  recordings: [
    { midi: 43, asset: g2, loop: SUSTAIN_LOOP },
    { midi: 45, asset: a2, loop: SUSTAIN_LOOP },
    { midi: 48, asset: c3, loop: SUSTAIN_LOOP },
    { midi: 55, asset: g3, loop: SUSTAIN_LOOP },
    { midi: 60, asset: c4, loop: SUSTAIN_LOOP },
    { midi: 64, asset: e4, loop: SUSTAIN_LOOP },
    { midi: 67, asset: g4, loop: SUSTAIN_LOOP },
    { midi: 69, asset: a4, loop: SUSTAIN_LOOP },
    { midi: 72, asset: c5, loop: SUSTAIN_LOOP },
  ],
  level: ORCHESTRA_LEVEL,
  releaseShare: ORCHESTRA_RELEASE_SHARE,
};
