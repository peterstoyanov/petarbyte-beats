import type { InstrumentSamples } from './sampleTypes';
import b3 from '../../../assets/audio/marimba/B3.wav';
import b5 from '../../../assets/audio/marimba/B5.wav';
import c3 from '../../../assets/audio/marimba/C3.wav';
import c5 from '../../../assets/audio/marimba/C5.wav';
import c7 from '../../../assets/audio/marimba/C7.wav';
import f2 from '../../../assets/audio/marimba/F2.wav';
import f4 from '../../../assets/audio/marimba/F4.wav';
import f6 from '../../../assets/audio/marimba/F6.wav';
import g3 from '../../../assets/audio/marimba/G3.wav';
import g5 from '../../../assets/audio/marimba/G5.wav';

/**
 * A marimba struck with medium mallets, one note about every fourth or fifth from F2 to C7.
 * Recorded by Versilian Studios for the Versilian Community Sample Library (CC0). See assets/audio/marimba/LICENSE.md.
 */
export const MARIMBA_SAMPLES: InstrumentSamples = {
  recordings: [
    { midi: 41, asset: f2 },
    { midi: 48, asset: c3 },
    { midi: 55, asset: g3 },
    { midi: 59, asset: b3 },
    { midi: 65, asset: f4 },
    { midi: 72, asset: c5 },
    { midi: 79, asset: g5 },
    { midi: 83, asset: b5 },
    { midi: 89, asset: f6 },
    { midi: 96, asset: c7 },
  ],
  skipSeconds: 0,
  level: 0.32,
  releaseShare: 1,
};
