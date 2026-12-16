import { takenNames } from '@/domain/csharp/names';
import { isCodeName, requirePatternName, type PatternName } from '@/domain/song/ids';
import { SONG_LIMITS, type BarCount } from '@/domain/song/limits';
import { createPattern } from '@/domain/song/patterns';
import type { Pattern, Song } from '@/domain/song/types';

/** What a new empty pattern is called, numbered after the first, as in the web studio. */
const NEW_PATTERN_BASE = 'part';
/** Numbering starts at 2, so the second part is part2. */
const FIRST_NUMBER = 2;

export type PatternAdded =
  | { readonly status: 'added'; readonly song: Song; readonly index: number }
  /** A song has at most SONG_LIMITS.maxPatterns patterns. */
  | { readonly status: 'full' };

/** Adds an empty pattern of the given length at the end, named part, part2 and so on. */
export const addPattern = (song: Song, bars: BarCount): PatternAdded => {
  if (song.patterns.length >= SONG_LIMITS.maxPatterns) return { status: 'full' };
  const name = freeName(song, NEW_PATTERN_BASE);
  return appended(song, createPattern({ name, bars, channels: song.channels }));
};

/** Adds a copy of a pattern at the end, named after it: a copy of verse is verse2. */
export const duplicatePattern = (song: Song, index: number): PatternAdded => {
  const original = song.patterns[index];
  if (original === undefined) return { status: 'full' };
  if (song.patterns.length >= SONG_LIMITS.maxPatterns) return { status: 'full' };
  return appended(song, { ...original, name: freeName(song, original.name) });
};

/**
 * Deletes a pattern, and takes it out of the arrangement. The last pattern cannot be deleted: a
 * song always has one. The same song comes back when nothing was deleted.
 */
export const deletePattern = (song: Song, index: number): Song => {
  const doomed = song.patterns[index];
  if (doomed === undefined) return song;
  const [first, ...rest] = song.patterns.filter((pattern) => pattern !== doomed);
  if (first === undefined) return song;
  return {
    ...song,
    patterns: [first, ...rest],
    arrangement: song.arrangement.filter((name) => name !== doomed.name),
  };
};

export type PatternRenamed =
  | { readonly status: 'renamed'; readonly song: Song }
  /** Not one word that can be a name in the code. */
  | { readonly status: 'invalid' }
  /** A pattern, a channel or the song itself already has the name. */
  | { readonly status: 'taken' };

/** Renames a pattern, in the arrangement too, as in the web studio. */
export const renamePattern = (song: Song, index: number, text: string): PatternRenamed => {
  const target = song.patterns[index];
  const name = text.trim();
  if (target === undefined || !isCodeName(name)) return { status: 'invalid' };
  if (name === target.name) return { status: 'renamed', song };
  if (namesIn(song).has(name)) return { status: 'taken' };
  const renamed = requirePatternName(name);
  const [first, ...rest] = song.patterns.map((pattern) =>
    pattern === target ? { ...pattern, name: renamed } : pattern,
  );
  if (first === undefined) return { status: 'invalid' };
  return {
    status: 'renamed',
    song: {
      ...song,
      patterns: [first, ...rest],
      arrangement: song.arrangement.map((entry) => (entry === target.name ? renamed : entry)),
    },
  };
};

const appended = (song: Song, pattern: Pattern): PatternAdded => ({
  status: 'added',
  song: { ...song, patterns: [...song.patterns, pattern] },
  index: song.patterns.length,
});

const freeName = (song: Song, base: string): PatternName => {
  const taken = namesIn(song);
  let name = base;
  for (let number = FIRST_NUMBER; taken.has(name); number++) name = `${base}${number}`;
  return requirePatternName(name);
};

const namesIn = (song: Song): ReadonlySet<string> =>
  takenNames({
    channelIds: song.channels.map((channel) => channel.id),
    patternNames: song.patterns.map((pattern) => pattern.name),
  });
