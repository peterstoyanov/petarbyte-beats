import { describe, expect, it } from '@jest/globals';

import {
  clearNotes,
  noteAt,
  recordNote,
  replaceNotes,
  setVelocityAt,
  transposeNotes,
} from '@/domain/editing/noteEdits';
import { requireChannelId, requirePatternName } from '@/domain/song/ids';
import type { Note, Song } from '@/domain/song/types';

import { songFrom } from './songFrom';

const SONG = songFrom(
  'var song = new Song();',
  'var bass = song.Instrument(Instruments.SubBass);',
  'bass.Play(0, 4, "C2");',
  'bass.Play(8, 2, "E2", velocity: 0.6);',
);
const TRACK = { pattern: SONG.patterns[0].name, channelId: requireChannelId('bass') };

const notesOf = (song: Song): readonly Note[] => song.patterns[0].notes[TRACK.channelId] ?? [];
const [LONG_C, SHORT_E] = notesOf(SONG);
if (LONG_C === undefined || SHORT_E === undefined) throw new Error('The song has two notes.');

const note = (step: number, length: number, midi: number, velocity = 0.8): Note => ({
  step,
  length,
  midi,
  velocity,
});

describe('noteAt', () => {
  it('finds the note sounding on a step at a pitch, held or starting there', () => {
    expect(noteAt(notesOf(SONG), 0, 36)).toBe(LONG_C);
    expect(noteAt(notesOf(SONG), 3, 36)).toBe(LONG_C);
    expect(noteAt(notesOf(SONG), 4, 36)).toBeUndefined();
    expect(noteAt(notesOf(SONG), 0, 37)).toBeUndefined();
  });
});

describe('replaceNotes', () => {
  it('draws notes', () => {
    const added = note(4, 2, 43);
    expect(notesOf(replaceNotes(SONG, { ...TRACK, remove: [], add: [added] }))).toEqual([
      LONG_C,
      SHORT_E,
      added,
    ]);
  });

  it('removes a note', () => {
    expect(notesOf(replaceNotes(SONG, { ...TRACK, remove: [LONG_C], add: [] }))).toEqual([SHORT_E]);
  });

  it('moves a note as one edit', () => {
    const moved = { ...SHORT_E, step: 12 };
    expect(notesOf(replaceNotes(SONG, { ...TRACK, remove: [SHORT_E], add: [moved] }))).toEqual([
      LONG_C,
      moved,
    ]);
  });

  it('replaces a note of the same pitch that a new one overlaps, and only that', () => {
    const over = note(2, 4, 36);
    const otherPitch = note(0, 4, 40);
    const result = notesOf(replaceNotes(SONG, { ...TRACK, remove: [], add: [over, otherPitch] }));
    expect(result).toEqual([SHORT_E, over, otherPitch]);
  });

  it('keeps a note of the same pitch that only touches the new one', () => {
    const after = note(4, 2, 36);
    expect(notesOf(replaceNotes(SONG, { ...TRACK, remove: [], add: [after] }))).toContain(LONG_C);
  });

  it('gives back the same song when a note is put back as it was', () => {
    expect(replaceNotes(SONG, { ...TRACK, remove: [SHORT_E], add: [SHORT_E] })).toBe(SONG);
    expect(replaceNotes(SONG, { ...TRACK, remove: [SHORT_E], add: [{ ...SHORT_E }] })).toBe(SONG);
  });

  it('moves only what changed when a chord is put back with one note moved', () => {
    const moved = { ...SHORT_E, step: 12 };
    const result = notesOf(
      replaceNotes(SONG, { ...TRACK, remove: [LONG_C, SHORT_E], add: [{ ...LONG_C }, moved] }),
    );
    expect(result).toEqual([LONG_C, moved]);
    expect(result[0]).toBe(LONG_C);
  });

  it('refuses an edit that removes a note the track no longer holds', () => {
    const stale = { ...SHORT_E, velocity: 0.1 };
    expect(replaceNotes(SONG, { ...TRACK, remove: [stale], add: [note(12, 1, 40)] })).toBe(SONG);
  });

  it('gives back the same song when nothing changes', () => {
    expect(replaceNotes(SONG, { ...TRACK, remove: [], add: [] })).toBe(SONG);
    expect(
      replaceNotes(SONG, { ...TRACK, channelId: requireChannelId('lead'), remove: [], add: [] }),
    ).toBe(SONG);
  });
});

describe('setVelocityAt', () => {
  it('sets the notes starting on a step, rounded to 5%', () => {
    const louder = notesOf(setVelocityAt(SONG, { ...TRACK, step: 8, velocity: 0.83 }));
    expect(louder[1]?.velocity).toBe(0.85);
    expect(louder[0]).toBe(LONG_C);
  });

  it('keeps the velocity within its range', () => {
    expect(notesOf(setVelocityAt(SONG, { ...TRACK, step: 0, velocity: 0 }))[0]?.velocity).toBe(
      0.05,
    );
    expect(notesOf(setVelocityAt(SONG, { ...TRACK, step: 0, velocity: 2 }))[0]?.velocity).toBe(1);
  });

  it('gives back the same song on a step with no note starting, or the same velocity', () => {
    expect(setVelocityAt(SONG, { ...TRACK, step: 2, velocity: 0.3 })).toBe(SONG);
    expect(setVelocityAt(SONG, { ...TRACK, step: 8, velocity: 0.6 })).toBe(SONG);
    expect(setVelocityAt(SONG, { ...TRACK, step: 8, velocity: Number.NaN })).toBe(SONG);
  });
});

describe('transposeNotes', () => {
  it('moves every note of the track', () => {
    const result = transposeNotes(SONG, { ...TRACK, semitones: 12 });
    if (result.status !== 'moved') throw new Error('The notes should have moved.');
    expect(notesOf(result.song).map((moved) => moved.midi)).toEqual([48, 52]);
  });

  it('moves nothing when a note would leave the instrument', () => {
    // The sub bass reaches down to C1 (24) only.
    expect(transposeNotes(SONG, { ...TRACK, semitones: -13 })).toEqual({
      status: 'out-of-range',
    });
  });
});

describe('transposeNotes with nothing to move', () => {
  it('gives back the same song for no semitones, an empty track, or no such track', () => {
    const empty = clearNotes(SONG, TRACK);
    expect(transposeNotes(SONG, { ...TRACK, semitones: 0 })).toEqual({
      status: 'moved',
      song: SONG,
    });
    expect(transposeNotes(empty, { ...TRACK, semitones: 5 })).toEqual({
      status: 'moved',
      song: empty,
    });
    expect(
      transposeNotes(SONG, { ...TRACK, channelId: requireChannelId('lead'), semitones: 5 }),
    ).toEqual({ status: 'moved', song: SONG });
  });
});

describe('clearNotes', () => {
  it('takes every note of the track out', () => {
    const cleared = clearNotes(SONG, TRACK);
    expect(notesOf(cleared)).toEqual([]);
    expect(clearNotes(cleared, TRACK)).toBe(cleared);
  });
});

describe('recordNote', () => {
  const place = { patternName: requirePatternName('main'), channelId: requireChannelId('lead') };

  it('records a note one step long, and keeps a note of its pitch already sounding there', () => {
    const song = songFrom(
      'var song = new Song();',
      'var lead = song.Instrument(Instruments.Pluck);',
      'lead.Play(0, 16, "C4");',
    );
    expect(recordNote(song, { ...place, step: 4, midi: 60 })).toBe(song);
    const notes = recordNote(song, { ...place, step: 4, midi: 64 }).patterns[0].notes[
      place.channelId
    ];
    expect(notes?.at(-1)).toEqual({ step: 4, length: 1, midi: 64, velocity: 0.8 });
    expect(recordNote(song, { ...place, step: 16, midi: 64 })).toBe(song);
  });
});
