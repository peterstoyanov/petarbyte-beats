import type { PatternName } from '@/domain/song/ids';
import { SONG_LIMITS } from '@/domain/song/limits';
import type { Song } from '@/domain/song/types';

/** Adds a pattern at the end of the arrangement; the same song when it is full or has no such pattern. */
export const appendToArrangement = (song: Song, name: PatternName): Song => {
  const isFull = song.arrangement.length >= SONG_LIMITS.maxArrangementLength;
  const exists = song.patterns.some((pattern) => pattern.name === name);
  return isFull || !exists ? song : { ...song, arrangement: [...song.arrangement, name] };
};

/** Takes one entry out of the arrangement; the same song when there is no such entry. */
export const removeFromArrangement = (song: Song, position: number): Song =>
  position in song.arrangement
    ? { ...song, arrangement: song.arrangement.filter((_, index) => index !== position) }
    : song;

/** Moves an entry of the arrangement to another place; the same song when it cannot move there. */
export const moveInArrangement = (song: Song, from: number, to: number): Song => {
  const moved = song.arrangement[from];
  if (moved === undefined || from === to || !(to in song.arrangement)) return song;
  const arrangement = song.arrangement.filter((_, index) => index !== from);
  arrangement.splice(to, 0, moved);
  return { ...song, arrangement };
};

/**
 * An arrangement to play in song mode: the song's own, or, when it has none, every pattern once,
 * in order, as the web studio fills it when Song is chosen.
 */
export const arrangementForSongMode = (song: Song): Song =>
  song.arrangement.length > 0
    ? song
    : { ...song, arrangement: song.patterns.map((pattern) => pattern.name) };
