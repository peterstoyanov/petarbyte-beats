import { ORCHESTRA_LEVEL, ORCHESTRA_RELEASE_SHARE, SUSTAIN_LOOP } from './orchestraLoop';
import type { InstrumentSamples } from './sampleTypes';
import as1 from '../../../assets/audio/orchestra/trombone/As1.wav';
import as2 from '../../../assets/audio/orchestra/trombone/As2.wav';
import cs2 from '../../../assets/audio/orchestra/trombone/Cs2.wav';
import cs4 from '../../../assets/audio/orchestra/trombone/Cs4.wav';
import d3 from '../../../assets/audio/orchestra/trombone/D3.wav';
import ds4 from '../../../assets/audio/orchestra/trombone/Ds4.wav';
import f2 from '../../../assets/audio/orchestra/trombone/F2.wav';
import f3 from '../../../assets/audio/orchestra/trombone/F3.wav';
import f4 from '../../../assets/audio/orchestra/trombone/F4.wav';

/**
 * A trombone played sustained, 9 notes from A#1 to F4. Recorded for the
 * VS Chamber Orchestra 2: Community Edition (CC0). See assets/audio/orchestra/LICENSE.md.
 */
export const TROMBONE_SAMPLES: InstrumentSamples = {
  recordings: [
    { midi: 34, asset: as1, loop: SUSTAIN_LOOP },
    { midi: 37, asset: cs2, loop: SUSTAIN_LOOP },
    { midi: 41, asset: f2, loop: SUSTAIN_LOOP },
    { midi: 46, asset: as2, loop: SUSTAIN_LOOP },
    { midi: 50, asset: d3, loop: SUSTAIN_LOOP },
    { midi: 53, asset: f3, loop: SUSTAIN_LOOP },
    { midi: 61, asset: cs4, loop: SUSTAIN_LOOP },
    { midi: 63, asset: ds4, loop: SUSTAIN_LOOP },
    { midi: 65, asset: f4, loop: SUSTAIN_LOOP },
  ],
  level: ORCHESTRA_LEVEL,
  releaseShare: ORCHESTRA_RELEASE_SHARE,
};
