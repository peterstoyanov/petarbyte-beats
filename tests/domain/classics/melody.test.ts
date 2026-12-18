import { describe, expect, it } from '@jest/globals';

import {
  barTicks,
  MelodyError,
  melodyTicks,
  pickupTicksOf,
  readMelody,
  readPitch,
  soundingNotes,
  ticksOf,
} from '@/domain/classics/melody';

const FOUR_FOUR = [4, 4] as const;

describe('readPitch', () => {
  it('reads a letter, its accidental and its octave, and the MIDI note they sound', () => {
    expect(readPitch('C4')).toEqual({ letter: 'C', alter: 0, octave: 4, midi: 60 });
    expect(readPitch('Eb4').midi).toBe(63);
    expect(readPitch('F##4')).toMatchObject({ letter: 'F', alter: 2, midi: 67 });
    expect(readPitch('Bbb3')).toMatchObject({ alter: -2, midi: 57 });
    expect(readPitch('C#-1').midi).toBe(1);
  });

  it('refuses what is not a note', () => {
    expect(() => readPitch('H4')).toThrow(MelodyError);
    expect(() => readPitch('C')).toThrow('"C" is not a note.');
  });
});

describe('lengths', () => {
  it('counts a whole note as 192 ticks, and a dot as half again', () => {
    expect(ticksOf(4, 0)).toBe(48);
    expect(ticksOf(4, 1)).toBe(72);
    expect(ticksOf(8, 2)).toBe(42);
    expect(ticksOf(32, 0)).toBe(6);
    expect(barTicks([3, 4])).toBe(144);
    expect(barTicks([6, 8])).toBe(144);
    expect(pickupTicksOf('4.')).toBe(72);
    expect(pickupTicksOf(undefined)).toBe(0);
  });
});

describe('readMelody', () => {
  it('places each note and rest one after the other', () => {
    const melody = readMelody({ notes: 'C4/4 r/8 D4/8 E4/2', time: FOUR_FOUR });
    expect(melody.map((note) => [note.pitch?.midi, note.start, note.ticks])).toEqual([
      [60, 0, 48],
      [undefined, 48, 24],
      [62, 72, 24],
      [64, 96, 96],
    ]);
    expect(melodyTicks(melody)).toBe(192);
    expect(melodyTicks([])).toBe(0);
  });

  it('checks that every bar line closes a bar, counting the pickup', () => {
    expect(() => readMelody({ notes: 'C4/2 | C4/2', time: FOUR_FOUR })).toThrow(
      'The bar line after tick 96 is not at the end of a bar.',
    );
    expect(readMelody({ notes: 'G4/4 | C5/1', time: FOUR_FOUR, pickup: '4' })).toHaveLength(2);
  });

  it('asks for a whole last bar, or one short by just the pickup', () => {
    expect(() => readMelody({ notes: 'C4/2', time: FOUR_FOUR })).toThrow(
      'The last bar is not whole.',
    );
    expect(() => readMelody({ notes: '', time: FOUR_FOUR })).toThrow('The last bar is not whole.');
    expect(readMelody({ notes: 'G4/4 | C5/2.', time: FOUR_FOUR, pickup: '4' })).toHaveLength(2);
  });

  it('ties only notes of the same pitch, and never a rest or the last note', () => {
    expect(() => readMelody({ notes: 'C4/2~ D4/2', time: FOUR_FOUR })).toThrow(
      'The tie before "D4/2" joins two different notes.',
    );
    expect(() => readMelody({ notes: 'r/2~ r/2', time: FOUR_FOUR })).toThrow(
      'A rest cannot be tied',
    );
    expect(() => readMelody({ notes: 'C4/1~', time: FOUR_FOUR })).toThrow('tied to nothing');
    expect(() => readMelody({ notes: 'C4/3 C4/1', time: FOUR_FOUR })).toThrow(
      'is not a note length',
    );
  });
});

describe('soundingNotes', () => {
  it('joins tied notes into one and leaves the rests out', () => {
    const melody = readMelody({ notes: 'C4/2~ C4/4 r/4 | D4/1', time: FOUR_FOUR });
    expect(soundingNotes(melody)).toEqual([
      { midi: 60, start: 0, ticks: 144, written: [0, 1] },
      { midi: 62, start: 192, ticks: 192, written: [3] },
    ]);
  });
});
