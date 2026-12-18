import { describe, expect, it } from '@jest/globals';

import { memorySource } from '@/domain/sounds/soundFont/byteSource';
import { instrumentFromPreset, presetBytes } from '@/domain/sounds/soundFont/instrumentFromPreset';
import { presetZones } from '@/domain/sounds/soundFont/presetZones';
import { readSoundFont } from '@/domain/sounds/soundFont/readSoundFont';
import { recordingSamples } from '@/domain/sounds/soundFont/recordingSamples';

import { pianoBytes } from './piano';

const grandPiano = async () => {
  const source = memorySource(pianoBytes());
  const font = await readSoundFont(source);
  const preset = font.presets[0];
  if (preset === undefined) throw new Error('The font has presets.');
  return { source, font, zones: presetZones(font, preset) };
};

describe('instrumentFromPreset', () => {
  it('keeps each zone, with its loop in seconds from the start of its own recording', async () => {
    const { zones } = await grandPiano();
    const made = instrumentFromPreset(zones);
    expect(made?.instrument.zones).toHaveLength(2);
    expect(made?.instrument.zones[0]).toMatchObject({
      file: '0.wav',
      lowKey: 21,
      highKey: 59,
      rootKey: 48,
      loop: { start: 16 / 22_050, end: 48 / 22_050 },
    });
    expect(made?.instrument.zones[1]).toMatchObject({ file: '1.wav' });
    expect(made?.instrument.zones[1]).not.toHaveProperty('loop');
    expect(made?.instrument.releaseSeconds).toBe(1);
  });

  it('copies a recording two zones share only once', async () => {
    const { zones } = await grandPiano();
    const [low] = zones;
    if (low === undefined) throw new Error('The piano has zones.');
    const made = instrumentFromPreset([low, { ...low, lowKey: 0, highKey: 20 }]);
    expect(made?.recordings).toEqual([{ file: '0.wav', start: 0, end: 64, sampleRate: 22_050 }]);
    expect(made && presetBytes(made)).toBe(128);
  });

  it('makes nothing of a preset with nothing to play', () => {
    expect(instrumentFromPreset([])).toBeUndefined();
  });
});

describe('recordingSamples', () => {
  it('reads a recording out of the file as samples from -1 to 1', async () => {
    const { source, font, zones } = await grandPiano();
    const made = instrumentFromPreset(zones);
    const high = made?.recordings[1];
    if (high === undefined) throw new Error('The piano has a high recording.');
    const samples = await recordingSamples(source, font, high);
    expect(samples).toHaveLength(32);
    expect(samples[0]).toBeCloseTo(10 / 32768);
    expect(samples[1]).toBeCloseTo(110 / 32768);
  });
});
