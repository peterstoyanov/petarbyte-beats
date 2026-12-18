import { describe, expect, it } from '@jest/globals';

import { findTheme, THEMES } from '@/domain/classics/classics';
import { soundingIndexAt, THEME_CHANNEL, themeSong } from '@/domain/classics/themeSong';
import { parseSongCode } from '@/domain/csharp/parseSongCode';
import { writeSongCode } from '@/domain/csharp/writeSongCode';
import { SONG_LIMITS, STEPS_PER_BAR } from '@/domain/song/limits';

const theme = (id: string) => {
  const found = findTheme(id);
  if (found === undefined) throw new Error(`No theme ${id}.`);
  return found;
};

describe('themeSong', () => {
  it('writes the fate motif on one channel, a step a sixteenth, with a silent bar after it', () => {
    const fate = theme('beethoven-5-fate');
    const { song, stepTicks, endStep } = themeSong(fate);
    expect(stepTicks).toBe(12);
    expect(song.bpm).toBe(216);
    expect(song.key).toBe('C minor');
    expect(song.channels).toEqual([expect.objectContaining({ id: 'theme', sound: 'violins' })]);
    expect(endStep).toBe(40);
    expect(song.patterns.map((pattern) => pattern.bars)).toEqual([4]);
    expect(song.patterns[0].notes[THEME_CHANNEL]?.slice(0, 2)).toEqual([
      { step: 2, length: 2, midi: 67, velocity: 0.8 },
      { step: 4, length: 2, midi: 67, velocity: 0.8 },
    ]);
  });

  it('plays a theme with thirty-seconds a step each, at twice the tempo the studio allows', () => {
    const { song, stepTicks } = themeSong(theme('beethoven-3-funeral-march'));
    expect(stepTicks).toBe(6);
    expect(song.bpm).toBe(80);
    expect(themeSong(theme('mozart-28')).song.bpm).toBe(SONG_LIMITS.bpm.max);
  });

  it('cuts a long theme into patterns of eight bars, splitting a note that runs over', () => {
    const { song, patternStarts } = themeSong(theme('berlioz-dies-irae'));
    // 21 bars of 3/4 fill 16 bars of the studio, and the silent bar makes a third pattern.
    expect(song.patterns.map((pattern) => pattern.bars)).toEqual([8, 8, 1]);
    expect(patternStarts).toEqual([0, 8 * STEPS_PER_BAR, 16 * STEPS_PER_BAR]);
    expect(song.arrangement).toEqual(['part1', 'part2', 'part3']);
    const crossing = song.patterns[1]?.notes[THEME_CHANNEL]?.[0];
    expect(crossing?.step).toBe(0);
  });

  it('gives every theme a song the studio reads back as written', () => {
    for (const each of THEMES) {
      const { song } = themeSong(each);
      expect(song.patterns.length).toBeLessThanOrEqual(SONG_LIMITS.maxPatterns);
      const read = parseSongCode(writeSongCode(song));
      expect(read.status).toBe('parsed');
    }
  });

  it('finds the note playing at a step, and none in a rest', () => {
    const fate = theme('beethoven-5-fate');
    const playing = themeSong(fate);
    expect(soundingIndexAt(playing, fate, 0, 0)).toBeUndefined();
    expect(soundingIndexAt(playing, fate, 0, 2)).toBe(0);
    expect(soundingIndexAt(playing, fate, 0, 9)).toBe(3);
    expect(soundingIndexAt(playing, fate, 5, 0)).toBeUndefined();
  });
});
