import { writeSongCode } from '@/domain/csharp/writeSongCode';
import type { Locale } from '@/domain/i18n/locales';
import { noteName, type MidiNote } from '@/domain/music/notes';
import { type Random } from '@/domain/random/seededRandom';

import { composerOf, type ClassicTheme } from './classics';
import { themeSong } from './themeSong';
import { nicknameIn, shortWorkIn } from './themeWords';

/** How many themes to choose from in each round of Name that symphony. */
export const QUIZ_CHOICES = 4;

/** One round of Name that symphony: the theme that plays, and the themes to choose from. */
export type NameRound = {
  readonly answer: ClassicTheme;
  readonly choices: readonly ClassicTheme[];
};

/** How many rounds a game of Name that symphony has. */
export const QUIZ_ROUNDS = 10;

/**
 * A game of Name that symphony: in each round a theme to hear, among others to choose from. Every
 * choice comes from a different symphony, so no two could both be right, and no symphony is the
 * answer twice.
 */
export const nameQuiz = (
  random: Random,
  themes: readonly ClassicTheme[],
  rounds: number = QUIZ_ROUNDS,
): NameRound[] =>
  oneOfEachWork(shuffled(random, themes))
    .slice(0, rounds)
    .map((answer) => roundFor(random, answer, themes));

const roundFor = (
  random: Random,
  answer: ClassicTheme,
  themes: readonly ClassicTheme[],
): NameRound => {
  const others = oneOfEachWork(shuffled(random, themes)).filter(
    (theme) => theme.work !== answer.work,
  );
  const choices = shuffled(random, [answer, ...others.slice(0, QUIZ_CHOICES - 1)]);
  return { answer, choices };
};

/** The first theme of each symphony, in the order given. */
const oneOfEachWork = (themes: readonly ClassicTheme[]): ClassicTheme[] =>
  themes.filter((theme, index) => themes.findIndex((other) => other.work === theme.work) === index);

/** How a choice of Name that symphony is shown: "Beethoven, Symphony No. 5". */
export const choiceLabel = (theme: ClassicTheme, locale: Locale): string =>
  `${composerOf(theme, locale)}, ${nicknameIn(theme, locale) ?? shortWorkIn(theme, locale)}`;

const shuffled = <Item>(random: Random, items: readonly Item[]): Item[] => {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1));
    const here = result[index];
    const there = result[other];
    if (here === undefined || there === undefined) continue;
    result[index] = there;
    result[other] = here;
  }
  return result;
};

/** How many notes of the code are left blank to fill in. */
export const CODE_BLANKS = 4;
/** How far, in semitones, a wrong choice for a blank lies from the right note. */
const NEAR_NOTES = [-2, -1, 1, 2, 3, -3] as const;

/** A line of the theme's code, and the note in it to fill in when it has a blank. */
export type CodeLine = {
  readonly text: string;
  readonly blank?: CodeBlank;
};

export type CodeBlank = {
  /** The line's code before the note and after it, to show around the blank. */
  readonly before: string;
  readonly after: string;
  /** The note that belongs in the blank, as the code writes it. */
  readonly answer: string;
  readonly choices: readonly string[];
  /** The sounding note of the theme it is, to light up on the staff. */
  readonly noteIndex: number;
};

const PLAY_LINE = /^(\s*\w+\.Play\(\w+, (\d+), \d+, ")([^"]+)(".*)$/;

/**
 * The first pattern of the theme as the studio writes it in C#, with a few of its notes left
 * blank: each is to be read off the staff and chosen from notes close to it. The blanks are
 * spread over the pattern, so they ask for different notes.
 */
export const codeQuiz = (theme: ClassicTheme, random: Random): CodeLine[] => {
  const { song, stepTicks } = themeSong(theme);
  const firstPattern = song.patterns[0].name;
  const lines = writeSongCode(song)
    .split('\n')
    .filter((line) => line.startsWith(`${firstPattern}.Play(`));
  const blanked = new Set(spreadIndexes(lines.length, CODE_BLANKS));
  return lines.map((text, index) => {
    const match = PLAY_LINE.exec(text);
    if (!blanked.has(index) || match === null) return { text };
    const [, before = '', step = '0', answer = '', after = ''] = match;
    const tick = Number(step) * stepTicks;
    const noteIndex = theme.sounding.findIndex((note) => note.start === tick);
    const midi = theme.sounding[noteIndex]?.midi;
    if (midi === undefined) return { text };
    return {
      text: `${before}${answer}${after}`,
      blank: { before, after, answer, choices: noteChoices(random, midi), noteIndex },
    };
  });
};

/** Count indexes spread evenly over a list of a length, never the same one twice. */
const spreadIndexes = (length: number, count: number): number[] => {
  const picked = Array.from({ length: Math.min(count, length) }, (_, index) =>
    Math.floor(((index + 0.5) * length) / Math.min(count, length)),
  );
  return [...new Set(picked)];
};

const noteChoices = (random: Random, midi: MidiNote): string[] => {
  const wrong = shuffled(random, NEAR_NOTES)
    .slice(0, QUIZ_CHOICES - 1)
    .map((offset) => noteName(midi + offset));
  return shuffled(random, [noteName(midi), ...wrong]);
};
