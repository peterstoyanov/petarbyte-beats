import { LANGUAGE_NAMES } from '@/domain/languages/codeLanguages';
import type { MakerPath } from '@/domain/start/makerPath';

/** One of the answers to what the person came to make, as the first screen offers it. */
export type MakerPathChoice = {
  readonly title: string;
  readonly about: string;
};

/** The start screen's cards, besides the song in progress. */
export type StartCardKey = 'record' | 'new' | 'songs' | 'learn' | 'classics';

/** How the start screen greets a path, and the order its cards come in, the main one first. */
export type StartLayout = {
  readonly headline: string;
  readonly lead: string;
  readonly cards: readonly StartCardKey[];
  /** What the empty beat is called; those who came for code write one rather than tap it. */
  readonly newBeat: MakerPathChoice;
};

export const MAKER_PATH_CHOICES = {
  'code-to-music': {
    title: 'Code that makes music',
    about: `Write code in ${LANGUAGE_NAMES} and hear it play`,
  },
  'music-and-code': {
    title: 'Music, with the code beside it',
    about: 'Make beats by ear, and read them as code when you are curious',
  },
  'music-only': {
    title: 'Only music',
    about: 'Beats, songs and your own sounds. No code in sight',
  },
  'code-only': {
    title: 'Only code',
    about: `The studio opens on the code, in ${LANGUAGE_NAMES}`,
  },
  'own-sounds': {
    title: 'Beats from my sounds',
    about: 'For creators: record any sound, get a beat, post it as a video',
  },
} as const satisfies Record<MakerPath, MakerPathChoice>;

const TAP_A_BEAT: MakerPathChoice = {
  title: 'New beat',
  about: 'An empty grid. Tap the steps and hear them at once',
};
const WRITE_A_BEAT: MakerPathChoice = {
  title: 'New beat',
  about: 'An empty song as code. Type a line and hear it at once',
};

export const START_LAYOUTS = {
  'code-to-music': {
    headline: 'Write code.\nHear it play.',
    lead: 'Every beat here is a program. Change a line and the music answers.',
    cards: ['new', 'learn', 'classics', 'songs', 'record'],
    newBeat: WRITE_A_BEAT,
  },
  'music-and-code': {
    headline: 'Make a beat.\nRead it as code.',
    lead: `Every beat you make here is also a program in ${LANGUAGE_NAMES}.`,
    cards: ['new', 'classics', 'songs', 'record', 'learn'],
    newBeat: TAP_A_BEAT,
  },
  'music-only': {
    headline: 'Make a beat.\nJust the music.',
    lead: 'Tap the steps, play a song, record your own sounds.',
    cards: ['new', 'songs', 'classics', 'record', 'learn'],
    newBeat: TAP_A_BEAT,
  },
  'code-only': {
    headline: 'Music as code.\nRead every line.',
    lead: 'The studio opens on the code. Write a beat, or read how a song is built.',
    cards: ['new', 'songs', 'learn', 'classics'],
    newBeat: WRITE_A_BEAT,
  },
  'own-sounds': {
    headline: 'Your sounds.\nYour beat.',
    lead: 'Knock, clap, hum a tune. Get a beat made of it and post it as a video.',
    cards: ['record', 'new', 'songs', 'classics'],
    newBeat: TAP_A_BEAT,
  },
} as const satisfies Record<MakerPath, StartLayout>;
