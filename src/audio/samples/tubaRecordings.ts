import { ORCHESTRA_LEVEL, ORCHESTRA_RELEASE_SHARE, SUSTAIN_LOOP } from './orchestraLoop';
import type { InstrumentSamples } from './sampleTypes';
import as1 from '../../../assets/audio/orchestra/tuba/As1.wav';
import as2 from '../../../assets/audio/orchestra/tuba/As2.wav';
import as3 from '../../../assets/audio/orchestra/tuba/As3.wav';
import d3 from '../../../assets/audio/orchestra/tuba/D3.wav';
import d4 from '../../../assets/audio/orchestra/tuba/D4.wav';
import ds2 from '../../../assets/audio/orchestra/tuba/Ds2.wav';
import f1 from '../../../assets/audio/orchestra/tuba/F1.wav';
import f2 from '../../../assets/audio/orchestra/tuba/F2.wav';
import f3 from '../../../assets/audio/orchestra/tuba/F3.wav';

/**
 * A tuba played sustained, 9 notes from F1 to D4. Recorded for the
 * VS Chamber Orchestra 2: Community Edition (CC0). See assets/audio/orchestra/LICENSE.md.
 */
export const TUBA_SAMPLES: InstrumentSamples = {
  recordings: [
    { midi: 29, asset: f1, loop: SUSTAIN_LOOP },
    { midi: 34, asset: as1, loop: SUSTAIN_LOOP },
    { midi: 39, asset: ds2, loop: SUSTAIN_LOOP },
    { midi: 41, asset: f2, loop: SUSTAIN_LOOP },
    { midi: 46, asset: as2, loop: SUSTAIN_LOOP },
    { midi: 50, asset: d3, loop: SUSTAIN_LOOP },
    { midi: 53, asset: f3, loop: SUSTAIN_LOOP },
    { midi: 58, asset: as3, loop: SUSTAIN_LOOP },
    { midi: 62, asset: d4, loop: SUSTAIN_LOOP },
  ],
  level: ORCHESTRA_LEVEL,
  releaseShare: ORCHESTRA_RELEASE_SHARE,
};
