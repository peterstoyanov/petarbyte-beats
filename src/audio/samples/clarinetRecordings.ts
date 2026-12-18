import { ORCHESTRA_LEVEL, ORCHESTRA_RELEASE_SHARE, SUSTAIN_LOOP } from './orchestraLoop';
import type { InstrumentSamples } from './sampleTypes';
import as4 from '../../../assets/audio/orchestra/clarinet/As4.wav';
import as5 from '../../../assets/audio/orchestra/clarinet/As5.wav';
import d3 from '../../../assets/audio/orchestra/clarinet/D3.wav';
import d4 from '../../../assets/audio/orchestra/clarinet/D4.wav';
import d5 from '../../../assets/audio/orchestra/clarinet/D5.wav';
import d6 from '../../../assets/audio/orchestra/clarinet/D6.wav';
import f3 from '../../../assets/audio/orchestra/clarinet/F3.wav';
import f4 from '../../../assets/audio/orchestra/clarinet/F4.wav';
import f6 from '../../../assets/audio/orchestra/clarinet/F6.wav';

/**
 * A clarinet played sustained, 9 notes from D3 to F6. Recorded for the
 * VS Chamber Orchestra 2: Community Edition (CC0). See assets/audio/orchestra/LICENSE.md.
 */
export const CLARINET_SAMPLES: InstrumentSamples = {
  recordings: [
    { midi: 50, asset: d3, loop: SUSTAIN_LOOP },
    { midi: 53, asset: f3, loop: SUSTAIN_LOOP },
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
