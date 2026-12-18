import { describe, expect, it } from '@jest/globals';

import { bassNotes } from '@/domain/composer/bass';
import type { BassPart } from '@/domain/composer/genre';
import type { Progression } from '@/domain/composer/harmony';
import { repeatBar, stepsOf } from '@/domain/composer/rhythm';
import { seededRandom } from '@/domain/random/seededRandom';

/** A minor: the roots of A, F, D and E sit at A1, F1, D2 and E1 above the floor of E1. */
const A_MINOR = { scale: 'minor', keyRoot: 9, floor: 28 } as const;
const PROGRESSION: Progression = [0, 5, 3, 4];

const part = (line: BassPart['line'], extra: Partial<BassPart> = {}): BassPart => ({
  sounds: ['synthbass'],
  rhythm: 'kick',
  line,
  hold: 16,
  ...extra,
});

const bass = (line: BassPart['line'], bar: string, extra: Partial<BassPart> = {}) =>
  bassNotes({
    ...A_MINOR,
    part: part(line, extra),
    rhythm: repeatBar(stepsOf(bar), 4),
    progression: PROGRESSION,
    random: seededRandom(1),
  });

describe('bassNotes', () => {
  it('plays the root of each chord on the rhythm it is given', () => {
    const notes = bass('root', 'X.....x.........');

    expect(notes.map((note) => [note.step, note.midi])).toEqual([
      [0, 33],
      [6, 33],
      [16, 29],
      [22, 29],
      [32, 38],
      [38, 38],
      [48, 28],
      [54, 28],
    ]);
  });

  it('never rings into the next chord, nor past its hold', () => {
    const notes = bass('root', 'X...............', { hold: 6 });

    expect(notes.map((note) => note.length)).toEqual([6, 6, 6, 6]);
    expect(bass('root', '..........X.....').map((note) => note.length)).toEqual([6, 6, 6, 6]);
  });

  it('plays under a chord that its rhythm leaves out', () => {
    const notes = bassNotes({
      ...A_MINOR,
      part: part('root'),
      rhythm: [...stepsOf('X...............'), ...Array.from({ length: 48 }, () => 0 as const)],
      progression: PROGRESSION,
      random: seededRandom(1),
    });

    expect(notes.map((note) => note.step)).toEqual([0, 16, 32, 48]);
  });

  it('plays loud hits harder', () => {
    expect(
      bass('root', 'X.x.............')
        .map((note) => note.velocity)
        .slice(0, 2),
    ).toEqual([0.9, 0.75]);
  });

  it('jumps up an octave on the note before the chord changes, as an 808 does', () => {
    const notes = bass('root', 'X.......x.......', { leaps: 1 });

    expect(notes.slice(0, 2).map((note) => note.midi)).toEqual([33, 45]);
  });

  it('plays the root and its octave in turn', () => {
    expect(
      bass('octave', 'x.x.x.x.........')
        .slice(0, 4)
        .map((note) => note.midi),
    ).toEqual([33, 45, 33, 45]);
  });

  it('plays the root and the fifth in turn', () => {
    expect(
      bass('fifth', 'X.....x.X.....x.')
        .slice(0, 4)
        .map((note) => note.midi),
    ).toEqual([33, 40, 33, 40]);
  });

  it('walks through the chord and steps into the next from a semitone away', () => {
    const notes = bass('walk', 'x...x...x...x...');

    expect(notes.slice(0, 4).map((note) => note.midi)).toEqual([33, 36, 40, 28]);
    expect(notes.slice(8, 12).map((note) => note.midi)).toEqual([38, 41, 45, 29]);
  });
});
