import { describe, expect, it } from '@jest/globals';

import { BASSOON_SAMPLES } from '@/audio/samples/bassoonRecordings';
import { CELLOS_SAMPLES } from '@/audio/samples/cellosRecordings';
import { CLARINET_SAMPLES } from '@/audio/samples/clarinetRecordings';
import { CONTRABASS_SAMPLES } from '@/audio/samples/contrabassRecordings';
import { FLUTE_SAMPLES } from '@/audio/samples/fluteRecordings';
import { HARP_SAMPLES } from '@/audio/samples/harpRecordings';
import { HORN_SAMPLES } from '@/audio/samples/hornRecordings';
import { MARIMBA_SAMPLES } from '@/audio/samples/marimbaRecordings';
import { OBOE_SAMPLES } from '@/audio/samples/oboeRecordings';
import { PIANO_RECORDINGS } from '@/audio/samples/pianoRecordings';
import type { InstrumentSamples } from '@/audio/samples/sampleTypes';
import { TROMBONE_SAMPLES } from '@/audio/samples/tromboneRecordings';
import { TRUMPET_SAMPLES } from '@/audio/samples/trumpetRecordings';
import { TUBA_SAMPLES } from '@/audio/samples/tubaRecordings';
import { UPRIGHT_SAMPLES } from '@/audio/samples/uprightRecordings';
import { VIBES_SAMPLES } from '@/audio/samples/vibesRecordings';
import { VIOLAS_SAMPLES } from '@/audio/samples/violasRecordings';
import { VIOLINS_SAMPLES } from '@/audio/samples/violinsRecordings';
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
  ['violins', VIOLINS_SAMPLES, 5],
  ['violas', VIOLAS_SAMPLES, 5],
  ['cellos', CELLOS_SAMPLES, 5],
  ['contrabass', CONTRABASS_SAMPLES, 5],
  ['flute', FLUTE_SAMPLES, 5],
  ['oboe', OBOE_SAMPLES, 5],
  ['clarinet', CLARINET_SAMPLES, 5],
  ['bassoon', BASSOON_SAMPLES, 5],
  // The library recorded no horn note between C4 and D5, so the notes in between stretch further.
  ['horn', HORN_SAMPLES, 7],
  ['trumpet', TRUMPET_SAMPLES, 5],
  ['trombone', TROMBONE_SAMPLES, 5],
  ['tuba', TUBA_SAMPLES, 5],
] as const)('the %s recordings', (id, samples, furthest) => {
  const notes = notesOf(samples);

  it('go up in order, each note once', () => {
    expect(notes).toEqual([...new Set(notes)].sort((a, b) => a - b));
  });

  it("cover the instrument's range, no note too far from a recording", () => {
    expect(widestGap(id, notes)).toBeLessThanOrEqual(furthest);
  });

  it('have a level that matches them to the other instruments', () => {
    expect(samples.level).toBeGreaterThan(0);
    expect(samples.level).toBeLessThanOrEqual(1);
  });
});

describe.each([
  VIOLINS_SAMPLES,
  VIOLAS_SAMPLES,
  CELLOS_SAMPLES,
  CONTRABASS_SAMPLES,
  FLUTE_SAMPLES,
  OBOE_SAMPLES,
  CLARINET_SAMPLES,
  BASSOON_SAMPLES,
  HORN_SAMPLES,
  TRUMPET_SAMPLES,
  TROMBONE_SAMPLES,
  TUBA_SAMPLES,
])('an orchestra instrument', (samples) => {
  it('holds every note for as long as the key is down, by looping its sustain', () => {
    for (const { loop } of samples.recordings) {
      expect(loop).toEqual({ start: 0.5, end: 1.3 });
    }
  });
});
