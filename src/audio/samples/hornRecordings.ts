import { ORCHESTRA_LEVEL, ORCHESTRA_RELEASE_SHARE, SUSTAIN_LOOP } from './orchestraLoop';
import type { InstrumentSamples } from './sampleTypes';
import a1 from '../../../assets/audio/orchestra/horn/A1.wav';
import as2 from '../../../assets/audio/orchestra/horn/As2.wav';
import c2 from '../../../assets/audio/orchestra/horn/C2.wav';
import c4 from '../../../assets/audio/orchestra/horn/C4.wav';
import d3 from '../../../assets/audio/orchestra/horn/D3.wav';
import d5 from '../../../assets/audio/orchestra/horn/D5.wav';
import f3 from '../../../assets/audio/orchestra/horn/F3.wav';
import f5 from '../../../assets/audio/orchestra/horn/F5.wav';
import g2 from '../../../assets/audio/orchestra/horn/G2.wav';

/**
 * A French horn played sustained, 9 notes from A1 to F5. Recorded for the
 * VS Chamber Orchestra 2: Community Edition (CC0). See assets/audio/orchestra/LICENSE.md.
 */
export const HORN_SAMPLES: InstrumentSamples = {
  recordings: [
    { midi: 33, asset: a1, loop: SUSTAIN_LOOP },
    { midi: 36, asset: c2, loop: SUSTAIN_LOOP },
    { midi: 43, asset: g2, loop: SUSTAIN_LOOP },
    { midi: 46, asset: as2, loop: SUSTAIN_LOOP },
    { midi: 50, asset: d3, loop: SUSTAIN_LOOP },
    { midi: 53, asset: f3, loop: SUSTAIN_LOOP },
    { midi: 60, asset: c4, loop: SUSTAIN_LOOP },
    { midi: 74, asset: d5, loop: SUSTAIN_LOOP },
    { midi: 77, asset: f5, loop: SUSTAIN_LOOP },
  ],
  level: ORCHESTRA_LEVEL,
  releaseShare: ORCHESTRA_RELEASE_SHARE,
};
