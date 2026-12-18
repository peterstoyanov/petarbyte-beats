import { THEMES } from '@/domain/classics/classics';
import { CODE_LESSON, FIRST_LESSON, LESSONS } from '@/domain/coach/lessons';
import { GENRE_IDS } from '@/domain/composer/genres';
import { LANGUAGE_NAMES } from '@/domain/languages/codeLanguages';
import { THEME_IDS } from '@/domain/look/themeIds';
import { DRUMS, INSTRUMENTS } from '@/domain/sounds/catalog';
import { PRESETS } from '@/presets/catalog';
import { COMPOSED_SONGS } from '@/presets/composedSongs';

/** Where a feature's Try it button takes the person: to the real thing, never to a demo of it. */
export type TourAction =
  | { readonly kind: 'record' }
  | { readonly kind: 'classics' }
  | { readonly kind: 'songs' }
  | { readonly kind: 'looks' }
  /** The tour itself, as Floppy offers it. */
  | { readonly kind: 'tour' }
  /** A built-in song in the studio, playing as it opens. */
  | { readonly kind: 'listen'; readonly presetId: string }
  /** A lesson of the coach, in a new song. */
  | { readonly kind: 'lesson'; readonly lesson: number };

export type TourFeature = {
  readonly id: string;
  readonly title: string;
  /** What it is, in one sentence that sells it. */
  readonly pitch: string;
  /** How to use it, step by step, with the names the screens use. */
  readonly steps: readonly string[];
  readonly tryLabel: string;
  readonly action: TourAction;
};

/** The song the orchestra plays in the tour: Beethoven's Ode to Joy, arranged for it. */
export const ORCHESTRA_PRESET_ID = 'ode-to-joy-orchestra';
/** A composed song that shows the whole studio at work: drums, bass, chords, a hook and a mix. */
export const STUDIO_PRESET_ID = 'neon-rooftop';
/** The empty song a lesson starts in. */
export const LESSON_PRESET_ID = 'empty';

/**
 * Everything the app does, one feature at a time, each told in a sentence, shown in a few steps
 * and one tap from being tried. The numbers are counted from what the app holds, so they never
 * go stale.
 */
export const TOUR_FEATURES: readonly TourFeature[] = [
  {
    id: 'your-sounds',
    title: 'Beats from your own sounds',
    pitch: `Knock on a table, clap, say “ts”: they become the kick, the snare and the hat of whole songs in ${GENRE_IDS.length} genres.`,
    steps: [
      'Open Your sounds on the start screen and record a few short sounds, in any order.',
      'Each is sorted into the low, the snap or the tick by how it sounds. Move one if it lands wrong.',
      'Press Make beats. Like a beat, turn it down, or open it in the studio.',
    ],
    tryLabel: 'Record my sounds',
    action: { kind: 'record' },
  },
  {
    id: 'your-tune',
    title: 'A tune you hum',
    pitch: 'Hum or whistle a few notes, and every beat plays them as its hook, moved to their key.',
    steps: [
      'Record your sounds, then press The hook.',
      'Hum or whistle a short tune. The app hears its notes and its key.',
      'Every song now carries your tune. Only the notes are kept, never the sound of your voice.',
    ],
    tryLabel: 'Hum a tune',
    action: { kind: 'record' },
  },
  {
    id: 'video',
    title: 'A video for reels',
    pitch:
      'An upright 9:16 video of the hook, its steps lighting up as it plays, in the genre’s own colors.',
    steps: [
      'Make a beat from your sounds.',
      'Press Make a video. It is made on this phone, with nothing uploaded.',
      'Share it from the share sheet, straight to your short-video apps.',
    ],
    tryLabel: 'Make a beat for a video',
    action: { kind: 'record' },
  },
  {
    id: 'code',
    title: 'Every beat is code',
    pitch: `The song is a real program, line for line the same in ${LANGUAGE_NAMES}. Change a line and hear it at once.`,
    steps: [
      'Open the Code tab in the studio, and pick a language over the code.',
      'Tap a step on the Beat tab and watch its line change; edit the line and watch the step.',
      'A typo shows the line it is on and leaves the music as it was.',
    ],
    tryLabel: 'Write a beat in code',
    action: { kind: 'lesson', lesson: CODE_LESSON },
  },
  {
    id: 'coach',
    title: `A coach and ${LESSONS.length} lessons`,
    pitch: 'From the first kick to a whole song, a step at a time, with no experience needed.',
    steps: [
      'Start a lesson: the coach says what to tap and waits for you.',
      'Press Help at any time to ask about a line of code or a part of the studio.',
      'Floppy, the little disk in headphones, offers a hand when the studio is quiet.',
    ],
    tryLabel: 'Start the first lesson',
    action: { kind: 'lesson', lesson: FIRST_LESSON },
  },
  {
    id: 'classics',
    title: 'Learn the classics',
    pitch: `${THEMES.length} themes from the great symphonies, learned four ways: hear, play, read and code.`,
    steps: [
      'Pick a theme in the first level, Adagio, and listen as its notes light up on the score.',
      'Play it with the keys glowing, then from the score alone, then fill in its code.',
      'Each way earns a star; twelve open the next level. Name that symphony tests your ear.',
    ],
    tryLabel: 'Learn the classics',
    action: { kind: 'classics' },
  },
  {
    id: 'orchestra',
    title: `${Object.keys(INSTRUMENTS).length} instruments and an orchestra`,
    pitch:
      'A grand piano, harp and mallets played from recordings, and a whole orchestra from violins to tuba.',
    steps: [
      'Press Add channel on the Beat tab, and pick an instrument.',
      'Draw its notes on the Notes tab, with scales and chords to keep them in key.',
      'Listen to Ode to Joy played by the orchestra, then make it yours.',
    ],
    tryLabel: 'Hear the orchestra',
    action: { kind: 'listen', presetId: ORCHESTRA_PRESET_ID },
  },
  {
    id: 'bring-in',
    title: 'Your own instruments',
    pitch:
      'Bring in any recording, or an instrument from a SoundFont (.sf2), and play it on every key.',
    steps: [
      'In a channel’s sound list, press Bring in a sound and pick a file.',
      'Keep a recording as A hit or as An instrument, in tune with the pitch the app hears.',
      'A SoundFont keeps every recording, key range and loop. It stays on this phone.',
    ],
    tryLabel: 'Open the studio',
    action: { kind: 'listen', presetId: STUDIO_PRESET_ID },
  },
  {
    id: 'songs',
    title: `${PRESETS.length} songs to start from`,
    pitch: `${COMPOSED_SONGS.length} whole songs by the app’s own composer, with intros, verses, hooks and outros, and the classics.`,
    steps: [
      'Open Songs, pick a shelf, and press Play on any song.',
      'Open it in the studio and change anything: it becomes your song.',
      'Playing a composed song? Make it with my sounds plays it on your knock, clap and tick.',
    ],
    tryLabel: 'Browse the songs',
    action: { kind: 'songs' },
  },
  {
    id: 'studio',
    title: 'A studio in your pocket',
    pitch: `A step sequencer with ${Object.keys(DRUMS).length} drums, a piano roll, a mixer with effects, and up to 16 patterns.`,
    steps: [
      'Beat: tap steps, with swing and accents. Notes: draw melodies and chords.',
      'Song: lay patterns out into a song. Mix: volume, pan, filter, reverb, delay and sidechain.',
      'Tap tempo, metronome, undo and redo are on the transport.',
    ],
    tryLabel: 'Open a song in the studio',
    action: { kind: 'listen', presetId: STUDIO_PRESET_ID },
  },
  {
    id: 'share',
    title: 'Take it anywhere',
    pitch:
      'Share the beat as WAV, as MIDI for any studio, or as a link that opens in the web studio.',
    steps: [
      'Open the Song tab in the studio and find Share.',
      'WAV plays anywhere. MIDI opens in any music program.',
      'Copy link opens the very same beat in the web studio.',
    ],
    tryLabel: 'Open a song to share',
    action: { kind: 'listen', presetId: STUDIO_PRESET_ID },
  },
  {
    id: 'looks',
    title: `${THEME_IDS.length} looks`,
    pitch: 'From a modern dark studio to an old green CRT with scanlines and curved glass.',
    steps: [
      'Press Look at the foot of the start screen.',
      'Pick a look. Every screen, the code and the notes follow it.',
    ],
    tryLabel: 'Change the look',
    action: { kind: 'looks' },
  },
];
