import { describe, expect, it } from '@jest/globals';

import { arpNotes, chordNotes, padNotes, voicings } from '@/domain/composer/accompaniment';
import { repeatBar, stepsOf } from '@/domain/composer/rhythm';

const C_MAJOR = { scale: 'major', keyRoot: 0 } as const;
const REGISTER = { low: 55, high: 79 } as const;
const C_AND_G = [
  [60, 64, 67],
  [59, 62, 67],
] as const;

describe('voicings', () => {
  it('voices each chord of a progression, each led smoothly from the one before', () => {
    expect(
      voicings({ ...C_MAJOR, progression: [0, 3, 4, 0], color: 'triad', register: REGISTER }),
    ).toEqual([
      [64, 67, 72],
      [65, 69, 72],
      [62, 67, 71],
      [64, 67, 72],
    ]);
  });
});

describe('chordNotes', () => {
  it('strikes every note of the chord on each hit of the rhythm', () => {
    const notes = chordNotes({
      voiced: C_AND_G,
      rhythm: repeatBar(stepsOf('X.......'), 2),
      hold: 16,
    });

    expect(notes.filter((note) => note.step === 0).map((note) => note.midi)).toEqual([60, 64, 67]);
    expect(notes.filter((note) => note.step === 16).map((note) => note.midi)).toEqual([59, 62, 67]);
  });

  it('holds a chord until the next hit, no longer than it is held, and not into the next chord', () => {
    const notes = chordNotes({
      voiced: C_AND_G,
      rhythm: repeatBar(stepsOf('X.....x.........'), 2),
      hold: 8,
    });

    expect([...new Set(notes.map((note) => `${note.step}:${note.length}`))]).toEqual([
      '0:6',
      '6:8',
      '16:6',
      '22:8',
    ]);
  });

  it('plays a chord the rhythm leaves out, softly, at its start', () => {
    const rhythm = [
      ...stepsOf('X...............'),
      ...Array.from({ length: 16 }, () => 0 as const),
    ];
    const notes = chordNotes({ voiced: C_AND_G, rhythm, hold: 16 });
    const second = notes.filter((note) => note.step === 16);

    expect(second.map((note) => note.velocity)).toEqual([0.6, 0.6, 0.6]);
    expect(notes.find((note) => note.step === 0)?.velocity).toBe(0.78);
  });
});

describe('padNotes', () => {
  it('holds each chord for as long as it lasts', () => {
    const notes = padNotes(C_AND_G, 32);

    expect(notes.map((note) => [note.step, note.length])).toEqual([
      [0, 16],
      [0, 16],
      [0, 16],
      [16, 16],
      [16, 16],
      [16, 16],
    ]);
  });
});

describe('arpNotes', () => {
  const first = (order: 'up' | 'down' | 'upDown') =>
    arpNotes([[60, 64, 67]], { rate: 2, order }, [0], 16).map((note) => note.midi);

  it('plays the chord a note at a time going up, with the root an octave up on top', () => {
    expect(first('up')).toEqual([60, 64, 67, 72, 60, 64, 67, 72]);
  });

  it('can go down, or up and down without playing the ends twice', () => {
    expect(first('down')).toEqual([72, 67, 64, 60, 72, 67, 64, 60]);
    expect(first('upDown')).toEqual([60, 64, 67, 72, 67, 64, 60, 64]);
  });

  it('plays a note every so many steps, harder on the beat', () => {
    const notes = arpNotes([[60, 64, 67]], { rate: 2, order: 'up' }, [0], 8);

    expect(notes.map((note) => [note.step, note.length, note.velocity])).toEqual([
      [0, 2, 0.72],
      [2, 2, 0.6],
      [4, 2, 0.72],
      [6, 2, 0.6],
    ]);
  });
});
