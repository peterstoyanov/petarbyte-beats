import { describe, expect, it } from '@jest/globals';

import { chordAt } from '@/domain/composer/harmony';
import {
  composeMelody,
  MELODY_SHAPES,
  melodyNotes,
  nearestChordNote,
  type MelodyHit,
} from '@/domain/composer/melody';
import { stepsOf } from '@/domain/composer/rhythm';
import { seededRandom } from '@/domain/random/seededRandom';

const PROGRESSION = [0, 5, 3, 4] as const;
const chordOf = (step: number) => chordAt(PROGRESSION, step, 64);
const isChordNote = (degree: number, chord: number) =>
  [0, 2, 4].includes((((degree - chord) % 7) + 7) % 7);

const melodyOf = (
  shape: (typeof MELODY_SHAPES)[number],
  seed: number,
  rhythm = 'x..x..x.x.x.....',
) =>
  composeMelody({
    rhythm: stepsOf(rhythm),
    shape,
    bars: 4,
    chordAt: chordOf,
    centre: 4,
    random: seededRandom(seed),
  });

describe('composeMelody', () => {
  it('lands on a note of the chord on every beat, whatever its shape', () => {
    for (const shape of MELODY_SHAPES) {
      for (let seed = 1; seed <= 20; seed++) {
        for (const hit of melodyOf(shape, seed)) {
          if (hit.step % 4 === 0) expect(isChordNote(hit.degree, chordOf(hit.step))).toBe(true);
        }
      }
    }
  });

  it('ends on the root of the last chord, so the phrase comes to rest', () => {
    for (const shape of MELODY_SHAPES) {
      for (let seed = 1; seed <= 20; seed++) {
        const last = melodyOf(shape, seed).at(-1);
        expect(last && (((last.degree - 4) % 7) + 7) % 7).toBe(0);
      }
    }
  });

  it('plays a riff in the same rhythm every bar', () => {
    const steps = melodyOf('riff', 3).map((hit) => hit.step % 16);
    const firstBar = steps.slice(0, 5);

    expect(steps).toEqual([...firstBar, ...firstBar, ...firstBar, ...firstBar]);
  });

  it('closes a sentence with a long note in its last bar', () => {
    const last = melodyOf('sentence', 5).filter((hit) => hit.step >= 48);

    expect(last.at(-1)?.loudness).toBe(2);
    expect(last.at(-1)?.step).toBeGreaterThan(last.at(-2)?.step ?? 48);
  });

  it('stays near its centre until its last note', () => {
    for (let seed = 1; seed <= 20; seed++) {
      for (const hit of melodyOf('period', seed).slice(0, -1)) {
        expect(Math.abs(hit.degree - 4)).toBeLessThanOrEqual(6);
      }
    }
  });

  it('makes the same melody from the same seed, and another from another', () => {
    expect(melodyOf('sentence', 9)).toEqual(melodyOf('sentence', 9));
    expect(melodyOf('sentence', 9)).not.toEqual(melodyOf('sentence', 10));
  });

  it('has no notes when its rhythm has none', () => {
    expect(melodyOf('sentence', 1, '................')).toEqual([]);
  });

  it('breaks the idea into pieces even when the bar starts late', () => {
    const late = melodyOf('sentence', 2, '..........x.x.x.');

    expect(late.length).toBeGreaterThan(0);
  });
});

describe('nearestChordNote', () => {
  it('finds the note of the chord nearest a degree', () => {
    expect(nearestChordNote(3, 0, 3)).toBe(2);
    expect(nearestChordNote(6, 0, 3)).toBe(7);
  });

  it('takes the one nearer the centre when two are as near', () => {
    expect(nearestChordNote(3, 0, 6)).toBe(4);
    expect(nearestChordNote(3, 0, 0)).toBe(2);
  });

  it('looks only at the notes it is given', () => {
    expect(nearestChordNote(5, 0, 5, [0])).toBe(7);
  });
});

describe('melodyNotes', () => {
  const hits: MelodyHit[] = [
    { step: 0, degree: 0, loudness: 2 },
    { step: 6, degree: 2, loudness: 1 },
    { step: 20, degree: 4, loudness: 1 },
  ];

  it('writes each degree as a note of the key, in an octave inside the register', () => {
    const notes = melodyNotes({
      melody: hits,
      scale: 'major',
      keyRoot: 2,
      register: { low: 62, high: 86 },
      hold: 4,
      end: 64,
    });

    expect(notes.map((note) => note.midi)).toEqual([62, 66, 69]);
  });

  it('holds each note until the next and no longer than the part holds, the last twice as long', () => {
    const notes = melodyNotes({
      melody: hits,
      scale: 'major',
      keyRoot: 0,
      register: { low: 60, high: 84 },
      hold: 4,
      end: 64,
    });

    expect(notes.map((note) => note.length)).toEqual([4, 4, 8]);
  });

  it('plays the first note of a bar a little harder', () => {
    const notes = melodyNotes({
      melody: hits,
      scale: 'major',
      keyRoot: 0,
      register: { low: 60, high: 84 },
      hold: 4,
      end: 64,
    });

    expect(notes.map((note) => note.velocity)).toEqual([0.95, 0.72, 0.72]);
  });

  it('moves a note the melody cannot fit by octaves into a narrow register', () => {
    const wide: MelodyHit[] = [
      { step: 0, degree: -7, loudness: 1 },
      { step: 4, degree: 9, loudness: 1 },
    ];
    const notes = melodyNotes({
      melody: wide,
      scale: 'major',
      keyRoot: 0,
      register: { low: 60, high: 72 },
      hold: 4,
      end: 16,
    });

    for (const note of notes) {
      expect(note.midi).toBeGreaterThanOrEqual(60);
      expect(note.midi).toBeLessThanOrEqual(72);
    }
  });
});
