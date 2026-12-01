import type { ChannelId, PatternName } from '../song/ids';
import { STEPS_PER_BAR } from '../song/limits';
import type { DrumStep, Note, Pattern, Song } from '../song/types';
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
    if (hits !== undefined) return withHits(pattern, channelId, repeatFirstBarSteps(hits));
    const notes = pattern.notes[channelId];
    if (notes === undefined) return pattern;
    return withNotes(pattern, channelId, repeatFirstBar(notes, pattern.bars));
  });

/** A drum's steps with bar 1 in every bar. */
const repeatFirstBarSteps = (hits: readonly DrumStep[]): DrumStep[] =>
  hits.map((step, index) => hits[index % STEPS_PER_BAR] ?? step);

/** The notes that start and end in bar 1, once in every bar. */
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
