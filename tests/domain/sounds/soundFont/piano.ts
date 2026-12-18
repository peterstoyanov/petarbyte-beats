import { OPERATOR, soundFontBytes, type TestSoundFont } from '../../../support/soundFontBytes';

/** A ramp of frames, so each recording read back is told apart. */
export const ramp = (length: number, from = 0): number[] =>
  Array.from({ length }, (_, index) => from + index * 100);

/**
 * A small piano and a drum: the piano's low recording for keys up to 59 and its high one above,
 * a global zone in each list, and a drum that plays at one pitch on every key.
 */
export const PIANO: TestSoundFont = {
  name: 'Little piano',
  samples: [
    { name: 'Low', frames: ramp(64), loop: [16, 48], originalPitch: 48, pitchCorrection: -5 },
    { name: 'High', frames: ramp(32, 10), originalPitch: 72 },
    { name: 'Snap', frames: ramp(20, 5), originalPitch: 60, sampleRate: 44_100 },
  ],
  instruments: [
    {
      name: 'Piano',
      zones: [
        // The global zone: every zone after it releases in a second.
        [[OPERATOR.release, 0]],
        [
          [OPERATOR.keyRange, 0, 59],
          [OPERATOR.sampleModes, 1],
          [OPERATOR.sampleId, 0],
        ],
        [
          [OPERATOR.keyRange, 60, 127],
          [OPERATOR.attenuation, 100],
          [OPERATOR.pan, -250],
          [OPERATOR.sampleId, 1],
        ],
      ],
    },
    {
      name: 'Drum',
      zones: [
        [
          [OPERATOR.scaleTuning, 0],
          [OPERATOR.rootKey, 60],
          [OPERATOR.sampleId, 2],
        ],
      ],
    },
  ],
  presets: [
    {
      name: 'Snap kit',
      bank: 128,
      program: 0,
      zones: [[[OPERATOR.instrument, 1]]],
    },
    {
      name: 'Grand piano',
      bank: 0,
      program: 0,
      zones: [
        // The preset's global zone tunes every zone up a semitone.
        [[OPERATOR.coarseTune, 1]],
        [
          [OPERATOR.keyRange, 21, 108],
          [OPERATOR.instrument, 0],
        ],
      ],
    },
  ],
};

export const pianoBytes = (): Uint8Array => soundFontBytes(PIANO);
