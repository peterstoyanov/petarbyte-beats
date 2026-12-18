import type { Range } from '@/domain/song/limits';
import type { DrumId, InstrumentId } from '@/domain/sounds/catalog';

import type { Form } from './form';
import type { Progressions, SevenNoteScale } from './harmony';
import type { MelodyShape } from './melody';
import type { Bars } from './rhythm';

/** The shelves the genres sit on in the song list. */
export const GENRE_FAMILIES = ['hipHop', 'latin', 'electronic', 'band'] as const;

export type GenreFamily = (typeof GENRE_FAMILIES)[number];

/** The drums a genre can play. The snare is the backbeat, whatever sound plays it. */
export const DRUM_ROLES = [
  'kick',
  'snare',
  'clap',
  'hat',
  'openHat',
  'perc',
  'crash',
  'riser',
] as const;

export type DrumRole = (typeof DRUM_ROLES)[number];

/** Sounds to pick from, one for each song, so songs of one genre do not all sound alike. */
export type Sounds = readonly [InstrumentId, ...InstrumentId[]];

/** One drum: its sound, the bars it plays, and how often it adds a quiet hit on a rest. */
export type DrumPart = {
  readonly sound: DrumId;
  /** What it plays under a verse: one of these is picked for each song. */
  readonly verse: Bars;
  /** What it plays under a chorus, the verse's bars when there are none. */
  readonly chorus?: Bars;
  /** From 0 to 1. */
  readonly ghosts?: number;
};

export type GenreDrums = {
  readonly kick: DrumPart;
  readonly snare: DrumPart;
  readonly hat: DrumPart;
  /** A clap over the snare in the chorus. */
  readonly clap?: DrumPart;
  readonly openHat?: DrumPart;
  /** A percussion part: in every section for the genres it belongs to, else in the chorus. */
  readonly perc?: DrumPart & { readonly isAlwaysOn?: boolean };
  /** Struck on the first beat of a chorus. */
  readonly crash?: DrumId;
  /** Rises through the last bar before a chorus. */
  readonly riser?: DrumId;
  /** The last beat of a phrase, played by the snare to lead into the next. */
  readonly fills: Bars;
};

/** How the bass picks its notes from the chords. */
export type BassLine = 'root' | 'octave' | 'fifth' | 'walk';

export type BassPart = {
  readonly sounds: Sounds;
  /** On the kick, or on bars of its own. */
  readonly rhythm: 'kick' | Bars;
  readonly line: BassLine;
  /** The longest a note lasts, in steps. */
  readonly hold: number;
  /** How often the bass jumps an octave on the last note before the chord changes, as 808s do. */
  readonly leaps?: number;
};

/** How many notes of the key a chord stacks: three, four, five, or the root and fifth alone. */
export type ChordColor = 'triad' | 'seventh' | 'ninth' | 'power';

export type ChordPart = {
  readonly sounds: Sounds;
  readonly verse: Bars;
  readonly chorus?: Bars;
  readonly color: ChordColor;
  readonly hold: number;
};

export type LeadPart = {
  readonly sounds: Sounds;
  /** The rhythms a verse melody is built from: one is picked for each song. */
  readonly verse: Bars;
  /** The rhythms of the hook, the chorus melody, which the ear should catch. */
  readonly hook: Bars;
  /** How the hook is built from its first bar. */
  readonly hookShapes: readonly [MelodyShape, ...MelodyShape[]];
  readonly hold: number;
};

export type ArpPart = {
  readonly sounds: Sounds;
  /** Steps from one note to the next: 1 for sixteenths, 2 for eighths. */
  readonly rate: 1 | 2 | 4;
  readonly order: 'up' | 'down' | 'upDown';
};

/**
 * Everything the composer knows about a style of music: how fast and in what keys it goes, the
 * shapes its songs take, what its drums play, and the sounds and rhythms of its bass, chords,
 * lead, pad and arpeggio. Songs of a genre are drawn from these with a seed.
 */
export type Genre = {
  /** As the song list names it. */
  readonly name: string;
  readonly family: GenreFamily;
  readonly bpm: Range;
  /** In percent, as the song's swing. */
  readonly swing: Range;
  readonly scales: readonly [SevenNoteScale, ...SevenNoteScale[]];
  /** Whether a song opens on its drums, as dance music does, or on its chords. */
  readonly intro: 'drums' | 'keys';
  readonly forms: readonly [Form, ...Form[]];
  readonly progressions: Progressions;
  readonly drums: GenreDrums;
  readonly bass: BassPart;
  readonly chords: ChordPart;
  readonly lead: LeadPart;
  readonly pad?: { readonly sounds: Sounds };
  readonly arp?: ArpPart;
  /** How much the chords, pad, arpeggio and bass duck under the kick, for the pump of a club. */
  readonly pump?: number;
};
