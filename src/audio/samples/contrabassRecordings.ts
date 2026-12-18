import { ORCHESTRA_LEVEL, ORCHESTRA_RELEASE_SHARE, SUSTAIN_LOOP } from './orchestraLoop';
import type { InstrumentSamples } from './sampleTypes';
import a2 from '../../../assets/audio/orchestra/contrabass/A2.wav';
import as1 from '../../../assets/audio/orchestra/contrabass/As1.wav';
import b3 from '../../../assets/audio/orchestra/contrabass/B3.wav';
import c2 from '../../../assets/audio/orchestra/contrabass/C2.wav';
import cs3 from '../../../assets/audio/orchestra/contrabass/Cs3.wav';
import e2 from '../../../assets/audio/orchestra/contrabass/E2.wav';
import fs1 from '../../../assets/audio/orchestra/contrabass/Fs1.wav';
import fs2 from '../../../assets/audio/orchestra/contrabass/Fs2.wav';
import gs3 from '../../../assets/audio/orchestra/contrabass/Gs3.wav';

/**
 * A double bass played sustained with vibrato, 9 notes from F#1 to B3. Recorded for the
 * VS Chamber Orchestra 2: Community Edition (CC0). See assets/audio/orchestra/LICENSE.md.
 */
export const CONTRABASS_SAMPLES: InstrumentSamples = {
  recordings: [
    { midi: 30, asset: fs1, loop: SUSTAIN_LOOP },
    { midi: 34, asset: as1, loop: SUSTAIN_LOOP },
    { midi: 36, asset: c2, loop: SUSTAIN_LOOP },
    { midi: 40, asset: e2, loop: SUSTAIN_LOOP },
    { midi: 42, asset: fs2, loop: SUSTAIN_LOOP },
    { midi: 45, asset: a2, loop: SUSTAIN_LOOP },
    { midi: 49, asset: cs3, loop: SUSTAIN_LOOP },
    { midi: 56, asset: gs3, loop: SUSTAIN_LOOP },
    { midi: 59, asset: b3, loop: SUSTAIN_LOOP },
  ],
  level: ORCHESTRA_LEVEL,
  releaseShare: ORCHESTRA_RELEASE_SHARE,
};
