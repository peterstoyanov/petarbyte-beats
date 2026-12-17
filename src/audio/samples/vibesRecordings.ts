import type { InstrumentSamples } from './sampleTypes';
import a3 from '../../../assets/audio/vibes/A3.wav';
import a5 from '../../../assets/audio/vibes/A5.wav';
import b4 from '../../../assets/audio/vibes/B4.wav';
import c4 from '../../../assets/audio/vibes/C4.wav';
import c6 from '../../../assets/audio/vibes/C6.wav';
import d5 from '../../../assets/audio/vibes/D5.wav';
import e4 from '../../../assets/audio/vibes/E4.wav';
import e6 from '../../../assets/audio/vibes/E6.wav';
import f3 from '../../../assets/audio/vibes/F3.wav';
import f5 from '../../../assets/audio/vibes/F5.wav';
import g4 from '../../../assets/audio/vibes/G4.wav';

/**
 * A vibraphone struck with hard mallets, one note about every third from F3 to E6. Recorded
 * by Versilian Studios for the Versilian Community Sample Library (CC0). See assets/audio/vibes/LICENSE.md.
 */
export const VIBES_SAMPLES: InstrumentSamples = {
  recordings: [
    { midi: 53, asset: f3 },
    { midi: 57, asset: a3 },
    { midi: 60, asset: c4 },
    { midi: 64, asset: e4 },
    { midi: 67, asset: g4 },
    { midi: 71, asset: b4 },
    { midi: 74, asset: d5 },
    { midi: 77, asset: f5 },
    { midi: 81, asset: a5 },
    { midi: 84, asset: c6 },
    { midi: 88, asset: e6 },
  ],
  skipSeconds: 0,
  level: 0.54,
  releaseShare: 1,
};
