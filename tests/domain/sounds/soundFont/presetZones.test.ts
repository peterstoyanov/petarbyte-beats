import { describe, expect, it } from '@jest/globals';

import { memorySource } from '@/domain/sounds/soundFont/byteSource';
import { presetZones } from '@/domain/sounds/soundFont/presetZones';
import { readSoundFont, type SoundFont } from '@/domain/sounds/soundFont/readSoundFont';

import { PIANO, pianoBytes } from './piano';
import { OPERATOR, soundFontBytes } from '../../../support/soundFontBytes';

const zonesOf = async (presetName: string, bytes = pianoBytes()) => {
  const font: SoundFont = await readSoundFont(memorySource(bytes));
  const preset = font.presets.find(({ name }) => name === presetName);
  if (preset === undefined) throw new Error(`${presetName} is in the font.`);
  return presetZones(font, preset);
};

describe('presetZones', () => {
  it('lays the preset over its instrument: key ranges meet, tuning adds up', async () => {
    const [low, high] = await zonesOf('Grand piano');
    expect(low).toMatchObject({ lowKey: 21, highKey: 59, rootKey: 48, centsPerKey: 100 });
    // A semitone up from the preset, five cents down from the recording.
    expect(low?.cents).toBe(95);
    expect(high).toMatchObject({ lowKey: 60, highKey: 108, rootKey: 72 });
  });

  it('loops a zone that asks to, within its recording', async () => {
    const [low, high] = await zonesOf('Grand piano');
    expect(low?.loop).toEqual({ start: 16, end: 48 });
    expect(high?.loop).toBeUndefined();
  });

  it('turns attenuation, pan and the envelope into levels and seconds', async () => {
    const [low, high] = await zonesOf('Grand piano');
    // 10 dB of attenuation, played at 0.4 of it as players do: 4 dB down.
    expect(high?.gain).toBeCloseTo(10 ** (-4 / 20));
    expect(high?.pan).toBe(-0.5);
    expect(low?.gain).toBe(1);
    // Release 0 timecents is one second; the attack left out is as short as can be.
    expect(low?.releaseSeconds).toBe(1);
    expect(low?.attackSeconds).toBe(0.001);
  });

  it('plays a drum at one pitch on every key from its own root', async () => {
    const [snap] = await zonesOf('Snap kit');
    expect(snap).toMatchObject({ centsPerKey: 0, rootKey: 60, lowKey: 0, highKey: 127 });
  });

  it('leaves out zones whose keys or recordings are not there', async () => {
    const bytes = soundFontBytes({
      ...PIANO,
      presets: [
        {
          name: 'Broken',
          zones: [
            [
              [OPERATOR.keyRange, 100, 127],
              [OPERATOR.instrument, 1],
            ],
            [
              [OPERATOR.keyRange, 0, 10],
              [OPERATOR.instrument, 0],
            ],
            [[OPERATOR.instrument, 9]],
          ],
        },
      ],
    });
    const zones = await zonesOf('Broken', bytes);
    // The drum answers keys 100 to 127; the piano's low zone keys 0 to 10; its high one none.
    expect(zones.map(({ lowKey, highKey }) => [lowKey, highKey])).toEqual([
      [100, 127],
      [0, 10],
    ]);
  });
});
