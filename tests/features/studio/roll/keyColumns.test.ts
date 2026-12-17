import { describe, expect, it } from '@jest/globals';

import { parseKey } from '@/domain/music/scales';
import type { Note } from '@/domain/song/types';
import {
  cellKey,
  cellLooks,
  columnsFor,
  endNoteEdit,
  movedWindow,
  openingNote,
  playableNotes,
  shownNotes,
} from '@/features/studio/roll/keyColumns';

const A_MINOR = parseKey('A minor');
const RANGE = { lowest: 57, highest: 81 };
const note = (step: number, midi: number, length = 2): Note => ({
  step,
  midi,
  length,
  velocity: 0.8,
});

describe('playableNotes', () => {
  it('offers only the notes of the key, or all twelve when asked', () => {
    expect(playableNotes({ lowest: 57, highest: 64 }, A_MINOR, false)).toEqual([
      57, 59, 60, 62, 64,
    ]);
    expect(playableNotes({ lowest: 57, highest: 60 }, A_MINOR, true)).toEqual([57, 58, 59, 60]);
  });

  it('offers every note of a song with no key it can read', () => {
    expect(playableNotes({ lowest: 60, highest: 62 }, undefined, false)).toEqual([60, 61, 62]);
  });
});

describe('columnsFor', () => {
  it('fits an octave of the key, eight notes, on a phone', () => {
    // 402 - 32 of padding - 24 for the step numbers leaves 346: eight of 43.25.
    expect(columnsFor(402)).toEqual({ count: 8, width: 43.25 });
  });

  it('keeps at least five and at most twelve', () => {
    expect(columnsFor(200).count).toBe(5);
    expect(columnsFor(2000).count).toBe(12);
  });
});

describe('shownNotes', () => {
  const playable = playableNotes(RANGE, A_MINOR, false);

  it('shows as many as fit from the lowest asked for', () => {
    expect(shownNotes(playable, 60, 3)).toEqual([60, 62, 64]);
    // A note out of the key starts the window on the next one in it.
    expect(shownNotes(playable, 61, 3)).toEqual([62, 64, 65]);
  });

  it('shows the top of the range when the window would run past it', () => {
    expect(shownNotes(playable, 81, 3)).toEqual([77, 79, 81]);
  });
});

describe('openingNote', () => {
  it("opens on the channel's lowest note, or middle C, or C2 for a bass", () => {
    expect(openingNote([note(0, 67), note(4, 64)], false)).toBe(64);
    expect(openingNote([], false)).toBe(60);
    expect(openingNote([], true)).toBe(36);
  });
});

describe('movedWindow', () => {
  const playable = playableNotes(RANGE, A_MINOR, false);

  it('moves by all but one note, so the edge note stays in view', () => {
    const shown = shownNotes(playable, 57, 8);
    expect(shown).toEqual([57, 59, 60, 62, 64, 65, 67, 69]);
    // An octave of the key up: A3 to A4.
    expect(movedWindow(playable, shown, 1)).toBe(69);
    expect(movedWindow(playable, shownNotes(playable, 69, 8), -1)).toBe(57);
  });

  it('stops at the ends of the range', () => {
    expect(movedWindow(playable, shownNotes(playable, 57, 8), -1)).toBe(57);
    expect(movedWindow(playable, shownNotes(playable, 81, 8), 1)).toBe(69);
  });
});

describe('cellLooks', () => {
  it('marks where a note starts and the steps it still sounds on', () => {
    const looks = cellLooks([note(0, 60, 3)]);
    expect(looks.get(cellKey(0, 60))).toBe('start');
    expect(looks.get(cellKey(2, 60))).toBe('held');
    expect(looks.get(cellKey(3, 60))).toBeUndefined();
  });

  it('shows a start over a note still held from before', () => {
    const looks = cellLooks([note(0, 60, 4), note(2, 60, 1)]);
    expect(looks.get(cellKey(2, 60))).toBe('start');
    expect(looks.get(cellKey(3, 60))).toBe('held');
  });
});

describe('endNoteEdit', () => {
  it('stretches the note above to end on the step held, or cuts it short there', () => {
    const notes = [note(0, 60, 2), note(8, 60, 2)];
    expect(endNoteEdit(notes, 5, 60, 16)).toEqual({
      remove: [notes[0]],
      add: [note(0, 60, 6)],
    });
    expect(endNoteEdit(notes, 8, 60, 16)).toEqual({ remove: [notes[1]], add: [note(8, 60, 1)] });
  });

  it('does nothing with no note above in the column, or one ending there already', () => {
    expect(endNoteEdit([note(4, 60)], 2, 60, 16)).toBeUndefined();
    expect(endNoteEdit([note(4, 62)], 6, 60, 16)).toBeUndefined();
    expect(endNoteEdit([note(4, 60)], 5, 60, 16)).toBeUndefined();
  });
});
