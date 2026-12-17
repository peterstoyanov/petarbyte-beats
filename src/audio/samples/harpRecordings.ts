import type { InstrumentSamples } from './sampleTypes';
import a2 from '../../../assets/audio/harp/A2.wav';
import a4 from '../../../assets/audio/harp/A4.wav';
import a6 from '../../../assets/audio/harp/A6.wav';
import b1 from '../../../assets/audio/harp/B1.wav';
import b3 from '../../../assets/audio/harp/B3.wav';
import b5 from '../../../assets/audio/harp/B5.wav';
import c3 from '../../../assets/audio/harp/C3.wav';
import c5 from '../../../assets/audio/harp/C5.wav';
import d2 from '../../../assets/audio/harp/D2.wav';
import d4 from '../../../assets/audio/harp/D4.wav';
import d6 from '../../../assets/audio/harp/D6.wav';
import e3 from '../../../assets/audio/harp/E3.wav';
import e5 from '../../../assets/audio/harp/E5.wav';
import f2 from '../../../assets/audio/harp/F2.wav';
import f4 from '../../../assets/audio/harp/F4.wav';
import f6 from '../../../assets/audio/harp/F6.wav';
import g3 from '../../../assets/audio/harp/G3.wav';
import g5 from '../../../assets/audio/harp/G5.wav';

/**
 * A concert harp plucked at mezzo forte, one note about every third from B1 to A6. Recorded
 * for the Versilian Community Sample Library (CC0). See assets/audio/harp/LICENSE.md.
 */
export const HARP_SAMPLES: InstrumentSamples = {
  recordings: [
    { midi: 35, asset: b1 },
    { midi: 38, asset: d2 },
    { midi: 41, asset: f2 },
    { midi: 45, asset: a2 },
    { midi: 48, asset: c3 },
    { midi: 52, asset: e3 },
    { midi: 55, asset: g3 },
    { midi: 59, asset: b3 },
    { midi: 62, asset: d4 },
    { midi: 65, asset: f4 },
    { midi: 69, asset: a4 },
    { midi: 72, asset: c5 },
    { midi: 76, asset: e5 },
    { midi: 79, asset: g5 },
    { midi: 83, asset: b5 },
    { midi: 86, asset: d6 },
    { midi: 89, asset: f6 },
    { midi: 93, asset: a6 },
  ],
  skipSeconds: 0,
  level: 0.4,
  releaseShare: 1,
};
