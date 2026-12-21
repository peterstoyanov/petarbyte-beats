import type { MidiNote } from '@/domain/music/notes';

import type { Chart, ChartNote } from './chart';

/** How a note was played: right on time, near it, or not at all. */
export type Judgement = 'perfect' | 'good' | 'miss';

/**
 * How far from a note's time a key still plays it, in seconds. Played along, a finger within 90 ms
 * is on time, as the ear hears it; within 180 ms it is near enough to count.
 */
export const WINDOWS = { perfect: 0.09, good: 0.18 } as const;

/**
 * Two ways to play along: the music waits at each note until its key is played, to learn the
 * theme, or it goes on in time and every note is judged, to perform it.
 */
export type GameMode = 'wait' | 'in-time';

/** A game in progress: where the music is and what became of each note. */
export type Game = {
  readonly mode: GameMode;
  /** Seconds from the first beat. */
  readonly time: number;
  /** Each note's judgement, by its place in the chart; undefined until it is played or passed. */
  readonly judged: readonly (Judgement | undefined)[];
  /** Keys pressed that played no note. */
  readonly wrongKeys: number;
  readonly streak: number;
  readonly bestStreak: number;
};

export const startGame = (chart: Chart, mode: GameMode): Game => ({
  mode,
  time: 0,
  judged: chart.notes.map(() => undefined),
  wrongKeys: 0,
  streak: 0,
  bestStreak: 0,
});

/** The first note not yet played or passed, which the waiting music stops at. */
const nextNote = (game: Game, chart: Chart): ChartNote | undefined =>
  chart.notes.find((note) => game.judged[note.index] === undefined);

const withJudgement = (game: Game, index: number, judgement: Judgement): Game => {
  const judged = game.judged.with(index, judgement);
  const streak = judgement === 'miss' ? 0 : game.streak + 1;
  return { ...game, judged, streak, bestStreak: Math.max(game.bestStreak, streak) };
};

/**
 * The music moves on to a time. Waiting, it stops at the next note to play. In time, every note it
 * leaves behind unplayed is missed.
 */
export const advanceGame = (game: Game, chart: Chart, to: number): Game => {
  if (game.mode === 'wait') {
    const next = nextNote(game, chart);
    return { ...game, time: next === undefined ? to : Math.min(to, next.start) };
  }
  return chart.notes
    .filter((note) => game.judged[note.index] === undefined && note.start + WINDOWS.good < to)
    .reduce((passed, note) => withJudgement(passed, note.index, 'miss'), { ...game, time: to });
};

/** What a key pressed did: played a note, judged, or played none. */
export type Press =
  | { readonly kind: 'note'; readonly index: number; readonly judgement: Judgement }
  | { readonly kind: 'wrong' };

/**
 * A key is pressed at the game's time. It plays the nearest note of its pitch still to be played
 * within reach of its time; any other key is a wrong one and ends the streak. Waiting, the reach
 * is the next note alone, and a note played while the music waits for it is on time.
 */
export const pressKey = (
  game: Game,
  chart: Chart,
  midi: MidiNote,
): { readonly game: Game; readonly press: Press } => {
  const candidates =
    game.mode === 'wait'
      ? chart.notes.filter(
          (note) =>
            game.judged[note.index] === undefined &&
            note.start === nextNote(game, chart)?.start &&
            note.start - game.time <= WINDOWS.good,
        )
      : chart.notes.filter(
          (note) =>
            game.judged[note.index] === undefined &&
            Math.abs(note.start - game.time) <= WINDOWS.good,
        );
  const played = candidates
    .filter((note) => note.midi === midi)
    .toSorted((a, b) => Math.abs(a.start - game.time) - Math.abs(b.start - game.time))[0];
  if (played === undefined) {
    return {
      game: { ...game, wrongKeys: game.wrongKeys + 1, streak: 0 },
      press: { kind: 'wrong' },
    };
  }
  const isOnTime = game.mode === 'wait' || Math.abs(played.start - game.time) <= WINDOWS.perfect;
  const judgement: Judgement = isOnTime ? 'perfect' : 'good';
  return {
    game: withJudgement(game, played.index, judgement),
    press: { kind: 'note', index: played.index, judgement },
  };
};

/** Whether every note has been played or passed. */
export const isGameOver = (game: Game): boolean =>
  game.judged.every((judgement) => judgement !== undefined);

/** How a game went, for the end of it. */
export type GameScore = {
  readonly perfect: number;
  readonly good: number;
  readonly miss: number;
  readonly wrongKeys: number;
  readonly bestStreak: number;
  /** From 0 to 1: a note on time counts whole, a near one counts most of one. */
  readonly accuracy: number;
  /** From 0 to 3, earned in time only: the music waiting gives none. */
  readonly stars: number;
};

/** A near note counts this much of one on time. */
const GOOD_WEIGHT = 0.7;
/** A wrong key takes this much of a note off. */
const WRONG_KEY_WEIGHT = 0.25;
/** The accuracy each star asks for. */
const STAR_ACCURACY = [0.5, 0.8, 0.95] as const;

export const scoreOf = (game: Game): GameScore => {
  const count = (judgement: Judgement) => game.judged.filter((each) => each === judgement).length;
  const perfect = count('perfect');
  const good = count('good');
  const miss = count('miss');
  const total = Math.max(1, game.judged.length);
  const earned = perfect + good * GOOD_WEIGHT - game.wrongKeys * WRONG_KEY_WEIGHT;
  const accuracy = Math.min(1, Math.max(0, earned / total));
  const stars =
    game.mode === 'wait' ? 0 : STAR_ACCURACY.filter((needed) => accuracy >= needed).length;
  return {
    perfect,
    good,
    miss,
    wrongKeys: game.wrongKeys,
    bestStreak: game.bestStreak,
    accuracy,
    stars,
  };
};
