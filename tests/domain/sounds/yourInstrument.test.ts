import { describe, expect, it } from '@jest/globals';

import {
  oneRecordingInstrument,
  parseYourInstrument,
  releaseWithin,
  zonesFor,
  type KeyZone,
  type YourInstrument,
} from '@/domain/sounds/yourInstrument';

const zone = (overrides: Partial<KeyZone>): KeyZone => ({
  file: '0.wav',
  lowKey: 0,
  highKey: 127,
  lowVelocity: 0,
  highVelocity: 127,
  rootKey: 60,
  centsPerKey: 100,
  cents: 0,
  gain: 1,
  pan: 0,
  attackSeconds: 0,
  decaySeconds: 0,
  sustainLevel: 1,
  ...overrides,
});

/** A piano in two halves, its upper half with a soft and a loud layer. */
const PIANO: YourInstrument = {
  zones: [
    zone({ file: '0.wav', lowKey: 21, highKey: 59, rootKey: 48 }),
    zone({ file: '1.wav', lowKey: 60, highKey: 108, highVelocity: 63, rootKey: 72 }),
    zone({ file: '2.wav', lowKey: 60, highKey: 108, lowVelocity: 64, rootKey: 72 }),
  ],
  releaseSeconds: 0.5,
};

const filesFor = (midi: number, velocity: number) =>
  zonesFor(PIANO, midi, velocity).map(({ zone: played }) => played.file);

describe('zonesFor', () => {
  it('plays the zone of the key, at the rate that puts it in tune', () => {
    const [played] = zonesFor(PIANO, 60, 0.3);
    expect(played?.zone.file).toBe('1.wav');
    // An octave below the root plays at half speed.
    expect(played?.rate).toBeCloseTo(0.5);
  });

  it('picks the layer the loudness falls in', () => {
    expect(filesFor(72, 0.2)).toEqual(['1.wav']);
    expect(filesFor(72, 0.9)).toEqual(['2.wav']);
  });

  it('plays the nearest zone for a key outside them all', () => {
    expect(filesFor(10, 1)).toEqual(['0.wav']);
    expect(filesFor(120, 0.1)).toEqual(['1.wav', '2.wav']);
  });

  it('plays every layer of the key when none answers the loudness', () => {
    const gapped: YourInstrument = {
      zones: [zone({ file: 'a.wav', highVelocity: 10 }), zone({ file: 'b.wav', lowVelocity: 120 })],
      releaseSeconds: 0.2,
    };
    expect(zonesFor(gapped, 60, 0.5).map(({ zone: played }) => played.file)).toEqual([
      'a.wav',
      'b.wav',
    ]);
  });

  it('keeps a drum at one pitch on every key, with its tuning', () => {
    const drum: YourInstrument = {
      zones: [zone({ centsPerKey: 0, cents: 1200 })],
      releaseSeconds: 0.2,
    };
    expect(zonesFor(drum, 30, 1)[0]?.rate).toBeCloseTo(2);
    expect(zonesFor(drum, 90, 1)[0]?.rate).toBeCloseTo(2);
  });
});

describe('oneRecordingInstrument', () => {
  it('plays one recording on every key, taking back the cents it is off', () => {
    const instrument = oneRecordingInstrument({
      file: '0.wav',
      rootKey: 57,
      centsOff: 12,
      releaseSeconds: 9,
    });
    expect(instrument.zones).toEqual([zone({ rootKey: 57, cents: -12 })]);
    expect(instrument.releaseSeconds).toBe(4);
  });
});

describe('releaseWithin', () => {
  it('keeps a release to what the channel setting offers', () => {
    expect(releaseWithin(0)).toBe(0.02);
    expect(releaseWithin(1.2)).toBe(1.2);
    expect(releaseWithin(60)).toBe(4);
  });
});

describe('parseYourInstrument', () => {
  it('reads back an instrument as it was kept', () => {
    const kept = JSON.parse(
      JSON.stringify({
        ...PIANO,
        zones: [...PIANO.zones, zone({ file: '3.wav', loop: { start: 0.1, end: 0.4 } })],
      }),
    );
    expect(parseYourInstrument(kept)).toEqual(kept);
  });

  it.each([
    ['nothing', undefined],
    ['a list', []],
    ['no zones', { zones: [], releaseSeconds: 1 }],
    ['no release', { zones: [zone({})] }],
    ['a file outside its folder', { zones: [zone({ file: '../secret.wav' })], releaseSeconds: 1 }],
    ['a file that is not a WAV', { zones: [zone({ file: 'run.sh' })], releaseSeconds: 1 }],
    ['a key that is no number', { zones: [{ ...zone({}), rootKey: 'C4' }], releaseSeconds: 1 }],
    [
      'a loop that ends before it starts',
      { zones: [zone({ loop: { start: 0.4, end: 0.1 } })], releaseSeconds: 1 },
    ],
  ])('turns down %s', (_, value) => {
    expect(parseYourInstrument(value)).toBeUndefined();
  });
});
