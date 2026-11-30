import { describe, expect, it } from '@jest/globals';

import {
  appendToArrangement,
  arrangementForSongMode,
  moveInArrangement,
  removeFromArrangement,
} from '@/domain/editing/arrangementEdits';
import { requirePatternName } from '@/domain/song/ids';
import { SONG_LIMITS } from '@/domain/song/limits';

import { songFrom } from './songFrom';

const SONG = songFrom(
  'var song = new Song();',
  'var kick = song.Drum(Drums.Kick808);',
  'var intro = song.Pattern(bars: 1);',
  'intro.Hits(kick, "x...............");',
  'var verse = song.Pattern(bars: 1);',
  'verse.Hits(kick, "x...x...x...x...");',
  'song.Arrange(intro, verse);',
);
const INTRO = requirePatternName('intro');

describe('the arrangement', () => {
  it('adds a pattern at the end, if the song has it and room', () => {
    expect(appendToArrangement(SONG, INTRO).arrangement).toEqual(['intro', 'verse', 'intro']);
    expect(appendToArrangement(SONG, requirePatternName('chorus'))).toBe(SONG);
    const full = {
      ...SONG,
      arrangement: Array.from({ length: SONG_LIMITS.maxArrangementLength }, () => INTRO),
    };
    expect(appendToArrangement(full, INTRO)).toBe(full);
  });

  it('takes an entry out', () => {
    expect(removeFromArrangement(SONG, 0).arrangement).toEqual(['verse']);
    expect(removeFromArrangement(SONG, 5)).toBe(SONG);
  });

  it('moves an entry to another place', () => {
    expect(moveInArrangement(SONG, 0, 1).arrangement).toEqual(['verse', 'intro']);
    expect(moveInArrangement(SONG, 0, 0)).toBe(SONG);
    expect(moveInArrangement(SONG, 0, 2)).toBe(SONG);
  });

  it('plays every pattern once in song mode when the song has no arrangement', () => {
    const loop = { ...SONG, arrangement: [] };
    expect(arrangementForSongMode(loop).arrangement).toEqual(['intro', 'verse']);
    expect(arrangementForSongMode(SONG)).toBe(SONG);
  });
});
