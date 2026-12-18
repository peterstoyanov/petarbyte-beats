import { ORCHESTRA_LEVEL, ORCHESTRA_RELEASE_SHARE, SUSTAIN_LOOP } from './orchestraLoop';
import type { InstrumentSamples } from './sampleTypes';
import a3 from '../../../assets/audio/orchestra/violins/A3.wav';
import a4 from '../../../assets/audio/orchestra/violins/A4.wav';
import b5 from '../../../assets/audio/orchestra/violins/B5.wav';
import c5 from '../../../assets/audio/orchestra/violins/C5.wav';
import d4 from '../../../assets/audio/orchestra/violins/D4.wav';
import d6 from '../../../assets/audio/orchestra/violins/D6.wav';
import fs4 from '../../../assets/audio/orchestra/violins/Fs4.wav';
import g3 from '../../../assets/audio/orchestra/violins/G3.wav';
import g5 from '../../../assets/audio/orchestra/violins/G5.wav';

/**
 * A violin section played sustained with vibrato, 9 notes from G3 to D6. Recorded for the
 * VS Chamber Orchestra 2: Community Edition (CC0). See assets/audio/orchestra/LICENSE.md.
 */
export const VIOLINS_SAMPLES: InstrumentSamples = {
  recordings: [
    { midi: 55, asset: g3, loop: SUSTAIN_LOOP },
    { midi: 57, asset: a3, loop: SUSTAIN_LOOP },
    { midi: 62, asset: d4, loop: SUSTAIN_LOOP },
    { midi: 66, asset: fs4, loop: SUSTAIN_LOOP },
    { midi: 69, asset: a4, loop: SUSTAIN_LOOP },
    { midi: 72, asset: c5, loop: SUSTAIN_LOOP },
    { midi: 79, asset: g5, loop: SUSTAIN_LOOP },
    { midi: 83, asset: b5, loop: SUSTAIN_LOOP },
    { midi: 86, asset: d6, loop: SUSTAIN_LOOP },
  ],
  level: ORCHESTRA_LEVEL,
  releaseShare: ORCHESTRA_RELEASE_SHARE,
};
