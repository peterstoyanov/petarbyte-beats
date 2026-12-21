import { describe, expect, it } from '@jest/globals';

import { findTheme } from '@/domain/classics/classics';
import { isWhiteKey } from '@/domain/classics/keyGame';
import { bestsIn, NO_BESTS, withScore } from '@/domain/playAlong/bests';
import { chartOf, keysOfChart, type Chart } from '@/domain/playAlong/chart';
import {
  advanceGame,
  isGameOver,
  pressKey,
  scoreOf,
  startGame,
  WINDOWS,
  type Game,
} from '@/domain/playAlong/game';

const ode = (() => {
  const found = findTheme('beethoven-9-joy');
  if (found === undefined) throw new Error('No Ode to Joy.');
  return found;
})();

/** Three notes a second apart, the middle one an E. */
const THREE: Chart = {
  notes: [
    { index: 0, midi: 60, start: 0, seconds: 0.5 },
    { index: 1, midi: 64, start: 1, seconds: 0.5 },
    { index: 2, midi: 67, start: 2, seconds: 0.5 },
  ],
  seconds: 2.5,
  beatSeconds: 0.5,
  countInBeats: 4,
  lowest: 60,
  highest: 67,
};

const at = (game: Game, time: number): Game => advanceGame(game, THREE, time);

describe('a theme laid out for playing along', () => {
  it('times each note at the theme’s tempo, slower at a slower speed', () => {
    const full = chartOf(ode, 1);
    const half = chartOf(ode, 0.5);
    expect(full.notes).toHaveLength(ode.sounding.length);
    expect(full.notes[0]?.start).toBe(0);
    expect(half.notes[3]?.start).toBeCloseTo((full.notes[3]?.start ?? 0) * 2);
    expect(full.seconds).toBeCloseTo(ode.seconds, 1);
    expect(full.beatSeconds).toBeCloseTo(60 / ode.bpm);
    expect(full.countInBeats).toBe(ode.time[0]);
  });

  it('gives it keys from a white one below its lowest note to one above its highest', () => {
    const { lowest, whiteCount } = keysOfChart(THREE, 0);
    expect(lowest).toBe(59);
    expect(whiteCount).toBe(7);
    expect(isWhiteKey(lowest)).toBe(true);
  });

  it('shares out room to spare on both sides', () => {
    expect(keysOfChart(THREE, 9)).toEqual({ lowest: 57, whiteCount: 9 });
  });
});

describe('playing along in time', () => {
  it('judges a key on time perfect, and one near it good', () => {
    const first = pressKey(at(startGame(THREE, 'in-time'), 0.05), THREE, 60);
    expect(first.press).toEqual({ kind: 'note', index: 0, judgement: 'perfect' });
    const second = pressKey(at(first.game, 1 - WINDOWS.good + 0.01), THREE, 64);
    expect(second.press).toEqual({ kind: 'note', index: 1, judgement: 'good' });
    expect(second.game.streak).toBe(2);
  });

  it('counts a key no note asks for as wrong, which ends the streak', () => {
    const played = pressKey(at(startGame(THREE, 'in-time'), 0), THREE, 60).game;
    const { game, press } = pressKey(at(played, 0.5), THREE, 62);
    expect(press).toEqual({ kind: 'wrong' });
    expect(game.wrongKeys).toBe(1);
    expect(game.streak).toBe(0);
    expect(game.bestStreak).toBe(1);
  });

  it('misses each note the music leaves behind unplayed', () => {
    const game = at(startGame(THREE, 'in-time'), 1 + WINDOWS.good + 0.01);
    expect(game.judged).toEqual(['miss', 'miss', undefined]);
    expect(isGameOver(at(game, 3))).toBe(true);
  });

  it('scores the game, with stars for how accurate it was', () => {
    let game = startGame(THREE, 'in-time');
    for (const [time, midi] of [
      [0, 60],
      [1, 64],
      [2, 67],
    ] as const) {
      game = pressKey(at(game, time), THREE, midi).game;
    }
    expect(scoreOf(game)).toEqual({
      perfect: 3,
      good: 0,
      miss: 0,
      wrongKeys: 0,
      bestStreak: 3,
      accuracy: 1,
      stars: 3,
    });
    const missed = at(startGame(THREE, 'in-time'), 3);
    expect(scoreOf(missed)).toMatchObject({ miss: 3, accuracy: 0, stars: 0 });
  });
});

describe('playing along with the music waiting', () => {
  it('stops the music at the next note until its key is played', () => {
    const waiting = at(startGame(THREE, 'wait'), 5);
    expect(waiting.time).toBe(0);
    const { game, press } = pressKey(waiting, THREE, 60);
    expect(press).toEqual({ kind: 'note', index: 0, judgement: 'perfect' });
    expect(at(game, 5).time).toBe(1);
  });

  it('plays only the next note, never one further on', () => {
    const { press } = pressKey(at(startGame(THREE, 'wait'), 0), THREE, 64);
    expect(press).toEqual({ kind: 'wrong' });
  });

  it('gives no stars, as the music waited', () => {
    let game = startGame(THREE, 'wait');
    for (const midi of [60, 64, 67]) game = pressKey(at(game, 9), THREE, midi).game;
    expect(isGameOver(game)).toBe(true);
    expect(scoreOf(game)).toMatchObject({ perfect: 3, stars: 0, accuracy: 1 });
  });
});

describe('the best of each theme', () => {
  const ids = new Set(['a', 'b']);

  it('keeps only bests of themes that exist and that read as one', () => {
    expect(
      bestsIn(
        {
          a: { stars: 2, accuracy: 0.9 },
          b: { stars: 7, accuracy: 1 },
          gone: { stars: 1, accuracy: 0.5 },
        },
        ids,
      ),
    ).toEqual({ a: { stars: 2, accuracy: 0.9 } });
    expect(bestsIn('nonsense', ids)).toBe(NO_BESTS);
    expect(bestsIn({ a: { stars: 1 } }, ids)).toEqual({});
  });

  it('takes a score in only when it beats the best', () => {
    const bests = withScore(NO_BESTS, 'a', { stars: 2, accuracy: 0.85 });
    expect(withScore(bests, 'a', { stars: 2, accuracy: 0.8 })).toBe(bests);
    expect(withScore(bests, 'a', { stars: 2, accuracy: 0.9 }).a).toEqual({
      stars: 2,
      accuracy: 0.9,
    });
    expect(withScore(bests, 'a', { stars: 3, accuracy: 0.95 }).a?.stars).toBe(3);
    expect(withScore(NO_BESTS, 'a', { stars: 0, accuracy: 0 })).toBe(NO_BESTS);
  });
});
