import type { ChannelId, PatternName } from '@/domain/song/ids';
import { STEPS_PER_BAR } from '@/domain/song/limits';
import type { DrumStep, Note, Pattern, Song } from '@/domain/song/types';

import { withPattern } from './patternEdits';

/**
 * Copies a channel's first bar into every bar of a pattern, as the web studio's "Bar 1 to all":
 * a drum's steps repeat bar 1, and an instrument keeps the notes that fit in bar 1, once in every
 * bar. The same song for a pattern of one bar, or one that leaves the channel as it was.
 */
export const copyFirstBar = (song: Song, patternName: PatternName, channelId: ChannelId): Song =>
  withPattern(song, patternName, (pattern) => {
    if (pattern.bars === 1) return pattern;
    const hits = pattern.hits[channelId];
    if (hits !== undefined) {
      const repeated = repeatFirstBarSteps(hits);
      return isSameList(repeated, hits) ? pattern : withHits(pattern, channelId, repeated);
    }
    const notes = pattern.notes[channelId];
    if (notes === undefined) return pattern;
    const repeated = repeatFirstBar(notes, pattern.bars);
    return isSameNoteList(repeated, notes) ? pattern : withNotes(pattern, channelId, repeated);
  });

/** A drum's steps with bar 1 in every bar. */
const repeatFirstBarSteps = (hits: readonly DrumStep[]): DrumStep[] =>
  hits.map((step, index) => hits[index % STEPS_PER_BAR] ?? step);

/**
 * The notes that start and end in bar 1, once in every bar. A note running over into bar 2 is
 * dropped, as in the web studio.
 */
const repeatFirstBar = (notes: readonly Note[], bars: number): Note[] => {
  const firstBar = notes.filter((note) => note.step + note.length <= STEPS_PER_BAR);
  return Array.from({ length: bars }, (_, bar) =>
    firstBar.map((note) => ({ ...note, step: note.step + bar * STEPS_PER_BAR })),
  ).flat();
};

const withHits = (pattern: Pattern, channelId: ChannelId, hits: readonly DrumStep[]): Pattern => ({
  ...pattern,
  hits: { ...pattern.hits, [channelId]: hits },
});

const withNotes = (pattern: Pattern, channelId: ChannelId, notes: readonly Note[]): Pattern => ({
  ...pattern,
  notes: { ...pattern.notes, [channelId]: notes },
});

/** Copying bar 1 again changes nothing, so it records no undo step that changes nothing. */
const isSameList = <Item>(list: readonly Item[], other: readonly Item[]): boolean =>
  list.length === other.length && list.every((item, index) => item === other[index]);

const isSameNoteList = (notes: readonly Note[], other: readonly Note[]): boolean =>
  notes.length === other.length &&
  notes.every((note, index) => {
    const same = other[index];
    return (
      same !== undefined &&
      note.step === same.step &&
      note.length === same.length &&
      note.midi === same.midi &&
      note.velocity === same.velocity
    );
  });
