import { describe, expect, it } from '@jest/globals';

import {
  addPattern,
  deletePattern,
  duplicatePattern,
  renamePattern,
} from '@/domain/editing/patternListEdits';
import { requireChannelId } from '@/domain/song/ids';
import { SONG_LIMITS } from '@/domain/song/limits';
import type { Song } from '@/domain/song/types';

import { songFrom } from './songFrom';

const SONG = songFrom(
  'var song = new Song();',
  'var kick = song.Drum(Drums.Kick808);',
  'var intro = song.Pattern(bars: 1);',
  'intro.Hits(kick, "x...............");',
  'var verse = song.Pattern(bars: 2);',
  'verse.Hits(kick, "x...x...x...x...|x...x...x...x...");',
  'song.Arrange(intro, verse, intro);',
);

const names = (song: Song) => song.patterns.map((pattern) => pattern.name);

const added = (result: ReturnType<typeof addPattern>) => {
  if (result.status !== 'added') throw new Error('A pattern should have been added.');
  return result;
};

describe('addPattern', () => {
  it('adds an empty pattern, named part, then part2', () => {
    const first = added(addPattern(SONG, 4));
    expect(first.index).toBe(2);
    expect(first.song.patterns[2]).toMatchObject({ name: 'part', bars: 4 });
    expect(first.song.patterns[2]?.hits[requireChannelId('kick')]).toEqual(
      Array.from({ length: 64 }, () => 0),
    );
    expect(names(added(addPattern(first.song, 1)).song)).toEqual([
      'intro',
      'verse',
      'part',
      'part2',
    ]);
  });

  it(`refuses past ${SONG_LIMITS.maxPatterns} patterns`, () => {
    let song = SONG;
    while (song.patterns.length < SONG_LIMITS.maxPatterns) song = added(addPattern(song, 1)).song;
    expect(addPattern(song, 1)).toEqual({ status: 'full' });
  });
});

describe('duplicatePattern', () => {
  it('copies a pattern, named after it', () => {
    const copy = added(duplicatePattern(SONG, 1));
    expect(copy.song.patterns[2]).toEqual({ ...SONG.patterns[1], name: 'verse2' });
  });
});

describe('deletePattern', () => {
  it('deletes a pattern and takes it out of the arrangement', () => {
    const song = deletePattern(SONG, 0);
    expect(names(song)).toEqual(['verse']);
    expect(song.arrangement).toEqual(['verse']);
  });

  it('keeps the last pattern', () => {
    const one = deletePattern(SONG, 0);
    expect(deletePattern(one, 0)).toBe(one);
  });
});

describe('renamePattern', () => {
  it('renames a pattern, in the arrangement too', () => {
    const result = renamePattern(SONG, 0, ' start ');
    if (result.status !== 'renamed') throw new Error('The pattern should have been renamed.');
    expect(names(result.song)).toEqual(['start', 'verse']);
    expect(result.song.arrangement).toEqual(['start', 'verse', 'start']);
  });

  it('refuses a name that is not one word, or one already taken', () => {
    expect(renamePattern(SONG, 0, 'two words')).toEqual({ status: 'invalid' });
    expect(renamePattern(SONG, 0, 'verse')).toEqual({ status: 'taken' });
    expect(renamePattern(SONG, 0, 'kick')).toEqual({ status: 'taken' });
    expect(renamePattern(SONG, 0, 'song')).toEqual({ status: 'taken' });
  });

  it('gives back the same song for the same name', () => {
    expect(renamePattern(SONG, 0, 'intro')).toEqual({ status: 'renamed', song: SONG });
  });
});
