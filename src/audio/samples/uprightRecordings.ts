import type { InstrumentSamples } from './sampleTypes';
import a2 from '../../../assets/audio/upright/A2.wav';
import as1 from '../../../assets/audio/upright/As1.wav';
import c2 from '../../../assets/audio/upright/C2.wav';
import d2 from '../../../assets/audio/upright/D2.wav';
import e1 from '../../../assets/audio/upright/E1.wav';
import e2 from '../../../assets/audio/upright/E2.wav';
import e3 from '../../../assets/audio/upright/E3.wav';
import fs2 from '../../../assets/audio/upright/Fs2.wav';
import gs2 from '../../../assets/audio/upright/Gs2.wav';
import gs3 from '../../../assets/audio/upright/Gs3.wav';

/**
 * A double bass played pizzicato, from E1 to G#3, only the recordings in tune within a
 * quarter of a semitone. From the VS Chamber Orchestra 2: Community Edition (CC0), by Versilian
 * Studios. See assets/audio/upright/LICENSE.md.
 */
export const UPRIGHT_SAMPLES: InstrumentSamples = {
  recordings: [
    { midi: 28, asset: e1 },
    { midi: 34, asset: as1 },
    { midi: 36, asset: c2 },
    { midi: 38, asset: d2 },
    { midi: 40, asset: e2 },
    { midi: 42, asset: fs2 },
    { midi: 44, asset: gs2 },
    { midi: 45, asset: a2 },
    { midi: 52, asset: e3 },
    { midi: 56, asset: gs3 },
  ],
  skipSeconds: 0,
  level: 0.45,
  releaseShare: 1,
};
