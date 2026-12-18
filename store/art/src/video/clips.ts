import type { CodeLanguage } from '@/domain/languages/codeLanguages';
import type { MakerPath } from '@/domain/start/makerPath';

/** A part of the screen, as fractions of the recording's width and height. */
export type Region = {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
};

/** The songs the film plays: the beat the app opens on, and a song from its library. */
export type FilmSong = 'overture' | 'boom-bap';

/**
 * How a clip shows the moment its beat comes round to the first step, which the sound is lined up
 * on. Every step looks alike to the playhead, so only this tells the first from the others.
 */
export type FirstStepCue =
  /** The playhead jumps back from the end of its line to the first step, at the start of it. */
  | { readonly kind: 'wrap' }
  /** A part of the screen lights up when the first step plays, and at no other step. */
  | { readonly kind: 'lights'; readonly region: Region };

/** What the app has saved as the person's answers, in its own onboarding file's shape. */
export type SavedOnboarding = {
  /** What they came to make; a first launch has not been asked yet. */
  readonly path?: MakerPath;
  readonly helperAnswer?: 'no';
  readonly language: CodeLanguage;
};

/** One recording of the app, and how to read it. */
export type Clip = {
  readonly onboarding: SavedOnboarding;
  /** The screen it opens, as an address in the app; the studio plays a song when asked to. */
  readonly address: string;
  /** How long to record once the app is open: enough for the song to play through twice. */
  readonly seconds: number;
  readonly song: FilmSong;
  /** Where the playhead moves and, once the screen is in place, nothing else does. */
  readonly playhead: Region;
  readonly firstStep: FirstStepCue;
};

/** A song opened in the studio and played at once, as the start screen's "listen" does. */
const LISTENING_TO = '/studio/boom-bap?start=listen' satisfies `/studio/${FilmSong}?${string}`;
/** The studio's grid, below the bar buttons and above the line of code under it. */
const GRID: Region = { left: 0.03, top: 0.33, width: 0.94, height: 0.42 };
/** The grid's "Bar 1" button, lit while the first bar plays. */
const FIRST_BAR_BUTTON: Region = { left: 0.1, top: 0.22, width: 0.12, height: 0.03 };
/**
 * In the code, the drum lines' first steps: the lines run on past the screen's edge, so the
 * playhead shows on the first few steps and comes back to the first after the others.
 */
const DRUM_LINES: Region = { left: 0.7, top: 0.455, width: 0.29, height: 0.095 };
/** Long enough for the studio to open and the song to play through twice. */
const STUDIO_SECONDS = 14;

/** Opens the studio on the code, in a language, as it does for someone who came for the code. */
const codeIn = (language: CodeLanguage): Clip => ({
  onboarding: { path: 'code-to-music', helperAnswer: 'no', language },
  address: LISTENING_TO,
  seconds: STUDIO_SECONDS,
  song: 'boom-bap',
  playhead: DRUM_LINES,
  firstStep: { kind: 'wrap' },
});

/**
 * The app's screens the promo video shows, each recorded from the app itself: the first screen,
 * where the beat is written as code and lit as it plays, then the studio playing a song, on the
 * grid and as code in three of its languages.
 */
export const CLIPS = {
  firstLaunch: {
    onboarding: { language: 'csharp' },
    address: '/',
    seconds: 10,
    song: 'overture',
    playhead: { left: 0.17, top: 0.514, width: 0.76, height: 0.109 },
    firstStep: { kind: 'wrap' },
  },
  grid: {
    onboarding: { path: 'music-and-code', helperAnswer: 'no', language: 'csharp' },
    address: LISTENING_TO,
    seconds: STUDIO_SECONDS,
    song: 'boom-bap',
    playhead: GRID,
    firstStep: { kind: 'lights', region: FIRST_BAR_BUTTON },
  },
  codeCsharp: codeIn('csharp'),
  codePython: codeIn('python'),
  codeCpp: codeIn('cpp'),
} as const satisfies Readonly<Record<string, Clip>>;

export type ClipName = keyof typeof CLIPS;
