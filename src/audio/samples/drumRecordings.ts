import type { DrumId } from '@/domain/sounds/catalog';

import type { DrumSample } from './sampleTypes';
import block from '../../../assets/audio/drums/block.wav';
import bongo from '../../../assets/audio/drums/bongo.wav';
import claves from '../../../assets/audio/drums/claves.wav';
import tamb from '../../../assets/audio/drums/tamb.wav';
import triangle from '../../../assets/audio/drums/triangle.wav';

/**
 * Hand percussion played from recordings: a tambourine, a triangle, claves, a wood block and a
 * bongo, from the Versilian Community Sample Library (CC0). See assets/audio/drums/LICENSE.md.
 */
export const DRUM_SAMPLES = {
  tamb: { asset: tamb, level: 0.75 },
  triangle: { asset: triangle, level: 0.5 },
  claves: { asset: claves, level: 1 },
  block: { asset: block, level: 1 },
  bongo: { asset: bongo, level: 0.7 },
} as const satisfies Partial<Record<DrumId, DrumSample>>;
