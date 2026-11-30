import { describe, expect, it } from '@jest/globals';

import {
  chordMates,
  drawnNotes,
  isOnRightEdge,
  moveNotes,
  stretchNotes,
  type DrawSettings,
} from '@/domain/editing/noteDrag';
import { parseKey } from '@/domain/music/scales';
import type { Note } from '@/domain/song/types';

const RANGE = { lowest: 36, highest: 72 };
const SINGLE: DrawSettings = { shape: 'note', snapsToKey: false, key: parseKey('C major') };

const note = (step: number, length: number, midi: number): Note => ({
  step,
  length,
  midi,
  velocity: 0.8,
});

describe('drawnNotes', () => {
  const draw = (
    settings: Partial<DrawSettings> & { step?: number; midi?: number; length?: number },
  ) =>
    drawnNotes({
      ...SINGLE,
      step: 0,
      midi: 60,
      length: 2,
      steps: 16,
      range: RANGE,
      ...settings,
    });

  it('draws a note of the length asked for, played at 80%', () => {
    expect(draw({})).toEqual([note(0, 2, 60)]);
  });

  it('stops a note at the end of the pattern', () => {
    expect(draw({ step: 15, length: 4 })).toEqual([note(15, 1, 60)]);
  });

  it('draws nothing past the end of the pattern, or with a length that is not a number', () => {
    expect(draw({ step: 16 })).toEqual([]);
    expect(draw({ length: Number.NaN })).toEqual([]);
  });

  it('snaps the root to the key only when snapping is on', () => {
    expect(draw({ midi: 61 })[0]?.midi).toBe(61);
    expect(draw({ midi: 61, snapsToKey: true })[0]?.midi).toBe(60);
  });

  it('draws a chord, leaving out notes the instrument cannot play', () => {
    expect(draw({ shape: 'scale' }).map((drawn) => drawn.midi)).toEqual([60, 64, 67]);
    expect(draw({ shape: 'octave', midi: 64 }).map((drawn) => drawn.midi)).toEqual([64]);
  });
});

describe('isOnRightEdge', () => {
  it('takes the last few points of a note as its edge', () => {
    const long = note(0, 2, 60);
    // Steps of 32: the edge is 14 points wide, from 50 to 64.
    expect(isOnRightEdge(long, 52, 32)).toBe(true);
    expect(isOnRightEdge(long, 48, 32)).toBe(false);
  });

  it('keeps the edge at least 8 points wide on narrow steps', () => {
    expect(isOnRightEdge(note(0, 1, 60), 9, 16)).toBe(true);
  });
});

describe('chordMates', () => {
  const root = note(0, 4, 60);
  const third = note(0, 4, 64);
  const notes = [root, third, note(0, 2, 67), note(4, 4, 60)];

  it('moves the notes that start and end with the grabbed one, when drawing chords', () => {
    expect(chordMates(notes, root, 'scale')).toEqual([third]);
  });

  it('moves a note alone when drawing single notes', () => {
    expect(chordMates(notes, root, 'note')).toEqual([]);
  });
});

describe('stretchNotes', () => {
  it('ends the notes on the step under the finger', () => {
    expect(stretchNotes({ group: [note(2, 1, 60), note(2, 1, 64)], step: 5, steps: 16 })).toEqual([
      note(2, 4, 60),
      note(2, 4, 64),
    ]);
  });

  it('keeps a note at least a step long and inside the pattern', () => {
    expect(stretchNotes({ group: [note(4, 2, 60)], step: 1, steps: 16 })).toEqual([note(4, 1, 60)]);
    expect(stretchNotes({ group: [note(4, 2, 60)], step: 40, steps: 16 })).toEqual([
      note(4, 12, 60),
    ]);
  });
});

describe('moveNotes', () => {
  const move = (group: Note[], step: number, midi: number, grabOffset = 0) =>
    moveNotes({ group, step, steps: 16, midi, grabOffset, range: RANGE });

  it('moves the notes with the finger, keeping where it took hold', () => {
    expect(move([note(2, 2, 60), note(2, 2, 64)], 7, 62, 1)).toEqual([
      note(6, 2, 62),
      note(6, 2, 66),
    ]);
  });

  it('keeps the notes inside the pattern', () => {
    expect(move([note(2, 4, 60)], 20, 60)).toEqual([note(12, 4, 60)]);
    expect(move([note(2, 4, 60)], 0, 60, 3)).toEqual([note(0, 4, 60)]);
  });

  it('gives nothing when a note would leave the instrument, so the caller keeps them put', () => {
    expect(move([note(2, 2, 70), note(2, 2, 60)], 5, 73)).toBeUndefined();
  });

  it('keeps the longest note of the group inside the pattern', () => {
    expect(move([note(0, 2, 60), note(0, 6, 64)], 15, 60)).toEqual([
      note(10, 2, 60),
      note(10, 6, 64),
    ]);
  });

  it('moves nothing for an empty group', () => {
    expect(move([], 3, 60)).toEqual([]);
    expect(stretchNotes({ group: [], step: 3, steps: 16 })).toEqual([]);
  });
});
