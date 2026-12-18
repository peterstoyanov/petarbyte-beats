import { describe, expect, it } from '@jest/globals';

import { memorySource } from '@/domain/sounds/soundFont/byteSource';
import { readSoundFont, SoundFontError } from '@/domain/sounds/soundFont/readSoundFont';

import { PIANO, pianoBytes } from './piano';
import { riff, soundFontBytes } from '../../../support/soundFontBytes';

describe('readSoundFont', () => {
  it('reads the name, the presets in bank order, the instruments and the recordings', async () => {
    const font = await readSoundFont(memorySource(pianoBytes()));
    expect(font.name).toBe('Little piano');
    expect(font.presets.map(({ name, bank }) => [name, bank])).toEqual([
      ['Grand piano', 0],
      ['Snap kit', 128],
    ]);
    expect(font.instruments.map(({ name, zones }) => [name, zones.length])).toEqual([
      ['Piano', 3],
      ['Drum', 1],
    ]);
    expect(font.samples.map(({ name }) => name)).toEqual(['Low', 'High', 'Snap']);
    expect(font.samples[0]).toMatchObject({
      start: 0,
      end: 64,
      loopStart: 16,
      loopEnd: 48,
      originalPitch: 48,
      pitchCorrection: -5,
    });
  });

  it('reads a key range as its two bytes, and an amount as a signed number', async () => {
    const font = await readSoundFont(memorySource(pianoBytes()));
    const [, low, high] = font.instruments[0]?.zones ?? [];
    expect(low?.[0]).toMatchObject({ operator: 43, low: 0, high: 59 });
    expect(high?.[2]).toMatchObject({ operator: 17, amount: -250 });
  });

  it('reads only the description, never the recordings', async () => {
    const bytes = pianoBytes();
    const reads: [number, number][] = [];
    const source = memorySource(bytes);
    const font = await readSoundFont({
      size: source.size,
      read: (offset, length) => {
        reads.push([offset, length]);
        return source.read(offset, length);
      },
    });
    const { offset, size } = font.sampleData;
    const touchesRecordings = reads.some(
      ([from, length]) => from < offset + size && from + length > offset && length > 8,
    );
    expect(touchesRecordings).toBe(false);
  });

  it('turns down a file that is not a SoundFont', async () => {
    const wave = riff('WAVE', []);
    await expect(readSoundFont(memorySource(wave))).rejects.toThrow(
      new SoundFontError('This file is not a SoundFont.'),
    );
    await expect(readSoundFont(memorySource(new Uint8Array(4)))).rejects.toThrow(SoundFontError);
  });

  it('turns down a SoundFont cut short', async () => {
    const whole = pianoBytes();
    const cut = riff('sfbk', []);
    await expect(readSoundFont(memorySource(cut))).rejects.toThrow('This SoundFont is incomplete.');
    expect(whole.length).toBeGreaterThan(cut.length);
  });

  it('turns down a SoundFont whose recordings are compressed', async () => {
    const compressed = soundFontBytes({
      ...PIANO,
      samples: PIANO.samples.map((sample) => ({ ...sample, type: 0x11 })),
    });
    await expect(readSoundFont(memorySource(compressed))).rejects.toThrow(/SF3/);
  });
});
