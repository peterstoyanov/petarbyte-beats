import { describe, expect, it } from '@jest/globals';

import { HARP_SAMPLES } from '@/audio/samples/harpRecordings';
import { MARIMBA_SAMPLES } from '@/audio/samples/marimbaRecordings';
import { PIANO_RECORDINGS } from '@/audio/samples/pianoRecordings';
import type { InstrumentSamples } from '@/audio/samples/sampleTypes';
import { UPRIGHT_SAMPLES } from '@/audio/samples/uprightRecordings';
import { VIBES_SAMPLES } from '@/audio/samples/vibesRecordings';
import { INSTRUMENTS, type InstrumentId } from '@/domain/sounds/catalog';

const notesOf = (samples: Pick<InstrumentSamples, 'recordings'>) =>
  samples.recordings.map((recording) => recording.midi);

/** How far the furthest note of the instrument's range is from a recording. */
const widestGap = (id: InstrumentId, notes: readonly number[]) => {
  const { lowest, highest } = INSTRUMENTS[id];
  let widest = 0;
  for (let midi = lowest; midi <= highest; midi++) {
    widest = Math.max(widest, Math.min(...notes.map((note) => Math.abs(note - midi))));
  }
  return widest;
};

describe('the piano recordings', () => {
  const notes = notesOf({ recordings: PIANO_RECORDINGS });

  it('has one recording every three semitones, from C2 to C7', () => {
    expect(notes).toEqual(Array.from({ length: 21 }, (_, index) => 36 + index * 3));
  });

  it("covers the piano's whole range within a semitone", () => {
    expect(widestGap('piano', notes)).toBeLessThanOrEqual(1);
  });
});

// The furthest a note may be from a recording. The studio lets the vibraphone play up to C7, as
// the web studio does, above a real one's top F6, so its highest notes stretch E6 further.
describe.each([
  ['marimba', MARIMBA_SAMPLES, 5],
  ['vibes', VIBES_SAMPLES, 8],
  ['harp', HARP_SAMPLES, 5],
  ['upright', UPRIGHT_SAMPLES, 5],
] as const)('the %s recordings', (id, samples, furthest) => {
  const notes = notesOf(samples);

  it('go up in order, each note once', () => {
    expect(notes).toEqual([...new Set(notes)].sort((a, b) => a - b));
  });

  it("cover the instrument's range, no note too far from a recording", () => {
    expect(widestGap(id, notes)).toBeLessThanOrEqual(furthest);
  });

  it('start at their attack, quieter than the piano', () => {
    expect(samples.skipSeconds).toBe(0);
    expect(samples.level).toBeGreaterThan(0);
    expect(samples.level).toBeLessThanOrEqual(1);
  });
});
