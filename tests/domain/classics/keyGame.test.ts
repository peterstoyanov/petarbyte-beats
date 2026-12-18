import { describe, expect, it } from '@jest/globals';

import { findTheme, THEMES } from '@/domain/classics/classics';
import {
  isReadWell,
  isWhiteKey,
  keyRangeOf,
  MAX_READ_MISTAKES,
  NEW_KEY_GAME,
  nextMidi,
  pressKey,
  writtenOf,
  type KeyGame,
} from '@/domain/classics/keyGame';

const theme = findTheme('beethoven-9-joy');
if (theme === undefined) throw new Error('No Ode to Joy.');

/** Plays every note of the theme right, after the wrong keys given. */
const playThrough = (wrongKeys: number): KeyGame => {
  let game = NEW_KEY_GAME;
  for (let wrong = 0; wrong < wrongKeys; wrong++) game = pressKey(game, theme, 0).game;
  for (const note of theme.sounding) game = pressKey(game, theme, note.midi).game;
  return game;
};

describe('the key game', () => {
  it('moves on with the right key and counts any other as a mistake', () => {
    const first = theme.sounding[0]?.midi ?? 0;
    expect(nextMidi(NEW_KEY_GAME, theme)).toBe(first);
    const wrong = pressKey(NEW_KEY_GAME, theme, first + 1);
    expect(wrong).toEqual({ game: { next: 0, mistakes: 1, isDone: false }, isRight: false });
    const right = pressKey(wrong.game, theme, first);
    expect(right).toEqual({ game: { next: 1, mistakes: 1, isDone: false }, isRight: true });
  });

  it('ends after the last note and takes no more keys', () => {
    const done = playThrough(0);
    expect(done).toEqual({ next: theme.sounding.length, mistakes: 0, isDone: true });
    expect(nextMidi(done, theme)).toBeUndefined();
    expect(pressKey(done, theme, 60)).toEqual({ game: done, isRight: false });
  });

  it('earns the Read star with a few wrong keys, not with more', () => {
    expect(isReadWell(playThrough(MAX_READ_MISTAKES))).toBe(true);
    expect(isReadWell(playThrough(MAX_READ_MISTAKES + 1))).toBe(false);
    expect(isReadWell(NEW_KEY_GAME)).toBe(false);
  });

  it('lights the written notes a sounding note is made of', () => {
    const tied = THEMES.flatMap((each) =>
      each.sounding.map((note, index) => ({ each, note, index })),
    ).find(({ note }) => note.written.length > 1);
    if (tied === undefined) throw new Error('No theme ties a note.');
    expect([...writtenOf(tied.each, tied.index)]).toEqual(tied.note.written);
    expect(writtenOf(theme, undefined).size).toBe(0);
    expect(writtenOf(theme, 10_000).size).toBe(0);
  });

  it('shows the keys of every theme, from a white key to a white key', () => {
    expect([60, 62, 64, 65, 67, 69, 71].every(isWhiteKey)).toBe(true);
    expect([61, 63, 66, 68, 70].some(isWhiteKey)).toBe(false);
    for (const each of THEMES) {
      const { low, high } = keyRangeOf(each);
      const midis = each.sounding.map((note) => note.midi);
      expect(isWhiteKey(low) && isWhiteKey(high)).toBe(true);
      expect(low).toBeLessThan(Math.min(...midis));
      expect(high).toBeGreaterThan(Math.max(...midis));
    }
  });
});
