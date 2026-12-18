import { ORCHESTRA_LEVEL, ORCHESTRA_RELEASE_SHARE, SUSTAIN_LOOP } from './orchestraLoop';
import type { InstrumentSamples } from './sampleTypes';
import a3 from '../../../assets/audio/orchestra/cellos/A3.wav';
import b2 from '../../../assets/audio/orchestra/cellos/B2.wav';
import c2 from '../../../assets/audio/orchestra/cellos/C2.wav';
import d5 from '../../../assets/audio/orchestra/cellos/D5.wav';
import e4 from '../../../assets/audio/orchestra/cellos/E4.wav';
import f3 from '../../../assets/audio/orchestra/cellos/F3.wav';
import f5 from '../../../assets/audio/orchestra/cellos/F5.wav';
import g2 from '../../../assets/audio/orchestra/cellos/G2.wav';
import g4 from '../../../assets/audio/orchestra/cellos/G4.wav';

/**
 * A cello section played sustained with vibrato, 9 notes from C2 to F5. Recorded for the
 * VS Chamber Orchestra 2: Community Edition (CC0). See assets/audio/orchestra/LICENSE.md.
 */
export const CELLOS_SAMPLES: InstrumentSamples = {
  recordings: [
    { midi: 36, asset: c2, loop: SUSTAIN_LOOP },
    { midi: 43, asset: g2, loop: SUSTAIN_LOOP },
    { midi: 47, asset: b2, loop: SUSTAIN_LOOP },
    { midi: 53, asset: f3, loop: SUSTAIN_LOOP },
    { midi: 57, asset: a3, loop: SUSTAIN_LOOP },
    { midi: 64, asset: e4, loop: SUSTAIN_LOOP },
    { midi: 67, asset: g4, loop: SUSTAIN_LOOP },
    { midi: 74, asset: d5, loop: SUSTAIN_LOOP },
    { midi: 77, asset: f5, loop: SUSTAIN_LOOP },
  ],
  level: ORCHESTRA_LEVEL,
  releaseShare: ORCHESTRA_RELEASE_SHARE,
};
