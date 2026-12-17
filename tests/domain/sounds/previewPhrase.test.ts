import { describe, expect, it } from '@jest/globals';

import { INSTRUMENTS, isInstrumentId, SOUND_IDS, type InstrumentId } from '@/domain/sounds/catalog';
import { previewPhrase } from '@/domain/sounds/previewPhrase';

const midiOf = (sound: InstrumentId, key: string) =>
  previewPhrase(sound, key).map((note) => note.midi);

describe('previewPhrase', () => {
  it("climbs the song's key: root, third, fifth and the octave", () => {
    expect(midiOf('pluck', 'C major')).toEqual([60, 64, 67, 72]);
    expect(midiOf('pluck', 'A minor')).toEqual([69, 72, 76, 81]);
    expect(midiOf('pluck', 'D dorian')).toEqual([62, 65, 69, 74]);
  });

  it('plays a bass low', () => {
    expect(midiOf('sub', 'E minor')).toEqual([40, 43, 47, 52]);
  });

  it('climbs C major when the key does not read', () => {
    expect(midiOf('epiano', 'nowhere')).toEqual([60, 64, 67, 72]);
  });

  it('plays one note after another, quickly', () => {
    const delays = previewPhrase('bell', 'C major').map((note) => note.delaySeconds);
    expect(delays[0]).toBe(0);
    for (const [index, delay] of delays.entries()) {
      if (index > 0) expect(delay).toBeGreaterThan(delays[index - 1] ?? 0);
    }
    expect(delays.at(-1)).toBeLessThan(1);
  });

  it("stays within every instrument's range in every key", () => {
    const keys = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'].flatMap(
      (root) => [`${root} major`, `${root} minor`],
    );
    for (const sound of SOUND_IDS.filter(isInstrumentId)) {
      const { lowest, highest } = INSTRUMENTS[sound];
      for (const key of keys) {
        for (const midi of midiOf(sound, key)) {
          expect(midi).toBeGreaterThanOrEqual(lowest);
          expect(midi).toBeLessThanOrEqual(highest);
        }
      }
    }
  });
});
