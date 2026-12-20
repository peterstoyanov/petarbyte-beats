import { keyNameIn } from '@/domain/classics/themeWords';
import {
  keyName,
  outlineSong,
  type SongOutline,
  type SongRecipe,
} from '@/domain/composer/composeSong';
import type { GenreFamily } from '@/domain/composer/genre';
import { GENRES } from '@/domain/composer/genres';
import type { GenreId } from '@/domain/composer/genres';
import type { Locale } from '@/domain/i18n/locales';
import { soundLabel } from '@/domain/sounds/catalog';
import { soundLabelIn } from '@/domain/sounds/soundWords';

import { COMPOSED_SONGS } from './composedSongs';
import {
  genreNameIn,
  GROUP_WORDS,
  SOUNDS_LINE,
  WRITTEN_NOTES,
  writtenTitleIn,
  type PresetGroupWords,
  type WrittenPresetId,
} from './presetWords';
import acidRain from './songs/acid-rain.cs';
import acid from './songs/acid.cs';
import afroSun from './songs/afro-sun.cs';
import bachPreludeInC from './songs/bach-prelude-in-c.cs';
import bassPressure from './songs/bass-pressure.cs';
import boomBap from './songs/boom-bap.cs';
import bossaNights from './songs/bossa-nights.cs';
import brahmsLullaby from './songs/brahms-lullaby.cs';
import canonInD from './songs/canon-in-d.cs';
import cathedral from './songs/cathedral.cs';
import empty from './songs/empty.cs';
import funkMachine from './songs/funk-machine.cs';
import furElise from './songs/fur-elise.cs';
import goldenHour from './songs/golden-hour.cs';
import grayStreets from './songs/gray-streets.cs';
import greensleeves from './songs/greensleeves.cs';
import gymnopedie1 from './songs/gymnopedie-1.cs';
import highway86 from './songs/highway-86.cs';
import house from './songs/house.cs';
import islandSteel from './songs/island-steel.cs';
import lateNightStudy from './songs/late-night-study.cs';
import minuetInG from './songs/minuet-in-g.cs';
import mountainKing from './songs/mountain-king.cs';
import musicBoxDreams from './songs/music-box-dreams.cs';
import neonRooftop from './songs/neon-rooftop.cs';
import newWorldLargoOrchestra from './songs/new-world-largo-orchestra.cs';
import newWorldLargo from './songs/new-world-largo.cs';
import odeToJoyOrchestra from './songs/ode-to-joy-orchestra.cs';
import odeToJoy from './songs/ode-to-joy.cs';
import oldSchool from './songs/old-school.cs';
import pixelQuest from './songs/pixel-quest.cs';
import slowMotion from './songs/slow-motion.cs';
import synthwave from './songs/synthwave.cs';
import trap from './songs/trap.cs';
import warehouse from './songs/warehouse.cs';

/**
 * The sections of the song menu, in the order it lists them, each with the short name of its
 * button in the list's filter.
 */
export const PRESET_GROUPS = [
  { id: 'songs', label: 'Songs (about 1:30, also on the radio)', short: 'Songs' },
  { id: 'hipHop', label: 'Hip hop and R&B', short: 'Hip hop' },
  { id: 'latin', label: 'Latin, Afro and Caribbean', short: 'Latin' },
  { id: 'electronic', label: 'Electronic', short: 'Electronic' },
  { id: 'band', label: 'Pop, band and film', short: 'Pop and band' },
  { id: 'classical', label: 'Classical piano (public domain)', short: 'Classical' },
  { id: 'orchestra', label: 'For orchestra (public domain)', short: 'Orchestra' },
  { id: 'loops', label: 'Short loops', short: 'Loops' },
  { id: 'starters', label: 'Starting points: a style for every sound', short: 'Starters' },
] as const satisfies readonly { id: string; label: string; short: string }[];

export type PresetGroupId = (typeof PRESET_GROUPS)[number]['id'];

type PresetBase = {
  readonly id: string;
  readonly title: string;
  /** One line under the title: the style, the tempo and what to listen for. */
  readonly note: string;
  readonly group: PresetGroupId;
};

/** A song written out as C# code, in songs/. */
type WrittenPreset = PresetBase & { readonly id: WrittenPresetId; readonly code: string };

/** A song the composer writes from its recipe when it is opened. */
type ComposedPreset = PresetBase & { readonly recipe: SongRecipe };

export type Preset = WrittenPreset | ComposedPreset;

/** The songs written out as code, in the order the web studio lists them. */
const WRITTEN_PRESETS = [
  {
    id: 'neon-rooftop',
    title: 'Neon Rooftop',
    note: 'Trap, 140 BPM: a bell hook, a long 808, hi-hat rolls',
    group: 'songs',
    code: neonRooftop,
  },
  {
    id: 'golden-hour',
    title: 'Golden Hour',
    note: 'Pop, 116 BPM: piano verses, a super saw chorus',
    group: 'songs',
    code: goldenHour,
  },
  {
    id: 'late-night-study',
    title: 'Late Night Study',
    note: 'Lo-fi, 82 BPM: Rhodes, bells and dusty drums',
    group: 'songs',
    code: lateNightStudy,
  },
  {
    id: 'gray-streets',
    title: 'Gray Streets',
    note: 'Drill, 142 BPM: a sliding 808 and a cold piano',
    group: 'songs',
    code: grayStreets,
  },
  {
    id: 'afro-sun',
    title: 'Afro Sun',
    note: 'Afrobeats, 104 BPM: congas, shaker, a singing pluck',
    group: 'songs',
    code: afroSun,
  },
  {
    id: 'highway-86',
    title: 'Highway 86',
    note: 'Synthwave, 104 BPM: an arpeggio in the dark',
    group: 'songs',
    code: highway86,
  },
  {
    id: 'warehouse',
    title: 'Warehouse',
    note: 'House, 124 BPM: piano stabs and a pumping drop',
    group: 'songs',
    code: warehouse,
  },
  {
    id: 'acid-rain',
    title: 'Acid Rain',
    note: 'Acid techno, 128 BPM: a 303 that squelches',
    group: 'songs',
    code: acidRain,
  },
  {
    id: 'pixel-quest',
    title: 'Pixel Quest',
    note: 'Chiptune, 150 BPM: an 8-bit adventure theme',
    group: 'songs',
    code: pixelQuest,
  },
  {
    id: 'old-school',
    title: 'Old School',
    note: 'Boom bap, 90 BPM: a Rhodes loop with swing',
    group: 'songs',
    code: oldSchool,
  },
  {
    id: 'slow-motion',
    title: 'Slow Motion',
    note: 'R&B, 72 BPM: electric piano, strings, an 808',
    group: 'songs',
    code: slowMotion,
  },
  {
    id: 'fur-elise',
    title: 'Für Elise',
    note: 'Beethoven, 1810: the theme and the episode, all of it',
    group: 'classical',
    code: furElise,
  },
  {
    id: 'bach-prelude-in-c',
    title: 'Prelude in C major',
    note: 'J. S. Bach, BWV 846: every measure, start to end',
    group: 'classical',
    code: bachPreludeInC,
  },
  {
    id: 'canon-in-d',
    title: 'Canon in D',
    note: 'Pachelbel: the ground bass and its famous lines',
    group: 'classical',
    code: canonInD,
  },
  {
    id: 'minuet-in-g',
    title: 'Minuet in G',
    note: 'Notebook for Anna Magdalena Bach: both halves, twice',
    group: 'classical',
    code: minuetInG,
  },
  {
    id: 'ode-to-joy',
    title: 'Ode to Joy',
    note: 'Beethoven, Symphony No. 9: the whole tune three times',
    group: 'classical',
    code: odeToJoy,
  },
  {
    id: 'new-world-largo',
    title: 'Largo, New World',
    note: 'Dvořák, Symphony No. 9: the slow tune',
    group: 'classical',
    code: newWorldLargo,
  },
  {
    id: 'mountain-king',
    title: 'In the Hall of the Mountain King',
    note: 'Grieg, Peer Gynt: louder and higher each time',
    group: 'classical',
    code: mountainKing,
  },
  {
    id: 'greensleeves',
    title: 'Greensleeves',
    note: 'English tune of the 1500s: three verses',
    group: 'classical',
    code: greensleeves,
  },
  {
    id: 'gymnopedie-1',
    title: 'Gymnopédie No. 1',
    note: 'Satie, 1888: the rocking chords and the slow tune',
    group: 'classical',
    code: gymnopedie1,
  },
  {
    id: 'brahms-lullaby',
    title: 'Lullaby',
    note: 'Brahms, Op. 49 No. 4: the cradle song, three verses',
    group: 'classical',
    code: brahmsLullaby,
  },
  {
    id: 'synthwave',
    title: 'Synthwave',
    note: 'Super saw, arpeggio, gated drums, 104 BPM',
    group: 'loops',
    code: synthwave,
  },
  {
    id: 'boom-bap',
    title: 'Boom bap',
    note: 'Hip-hop, 88 BPM, Rhodes chords, swung',
    group: 'loops',
    code: boomBap,
  },
  {
    id: 'house',
    title: 'House',
    note: 'Four on the floor, piano stabs, sidechained bass',
    group: 'loops',
    code: house,
  },
  {
    id: 'trap',
    title: 'Trap',
    note: 'Half time, 140 BPM, long 808 and bells',
    group: 'loops',
    code: trap,
  },
  {
    id: 'acid',
    title: 'Acid techno',
    note: 'A 303 line that squelches, 128 BPM',
    group: 'loops',
    code: acid,
  },
  { id: 'empty', title: 'Empty', note: 'Start from nothing', group: 'loops', code: empty },
  {
    id: 'bossa-nights',
    title: 'Bossa Nights',
    note: 'Bossa nova, 128 BPM: nylon guitar, upright bass, flute and claves',
    group: 'starters',
    code: bossaNights,
  },
  {
    id: 'island-steel',
    title: 'Island Steel',
    note: 'Calypso, 110 BPM: steel drum, marimba, bongo, tambourine, wood block',
    group: 'starters',
    code: islandSteel,
  },
  {
    id: 'funk-machine',
    title: 'Funk Machine',
    note: 'Funk, 104 BPM: clavinet, electric guitar, brass, sax and cowbell',
    group: 'starters',
    code: funkMachine,
  },
  {
    id: 'bass-pressure',
    title: 'Bass Pressure',
    note: 'Dubstep, 140 BPM: wobble and Reese bass, a hard kick, a riser, a saw lead',
    group: 'starters',
    code: bassPressure,
  },
  {
    id: 'cathedral',
    title: 'Cathedral',
    note: 'Gospel, 72 BPM: organ, choir, harp and triangle',
    group: 'starters',
    code: cathedral,
  },
  {
    id: 'music-box-dreams',
    title: 'Music Box Dreams',
    note: 'Lo-fi lullaby, 84 BPM: music box, kalimba and vibraphone',
    group: 'starters',
    code: musicBoxDreams,
  },
  {
    id: 'ode-to-joy-orchestra',
    title: 'Ode to Joy, for orchestra',
    note: 'Beethoven, Symphony No. 9: low strings, then violas and winds, then the trumpet on top',
    group: 'orchestra',
    code: odeToJoyOrchestra,
  },
  {
    id: 'new-world-largo-orchestra',
    title: 'Largo, for orchestra',
    note: 'Dvořák, Symphony No. 9: horn chorale, the oboe’s tune, then the strings',
    group: 'orchestra',
    code: newWorldLargoOrchestra,
  },
] as const satisfies readonly WrittenPreset[];

/** The shelf of the song menu each family of genres sits on. */
const FAMILY_GROUPS = {
  hipHop: 'hipHop',
  latin: 'latin',
  electronic: 'electronic',
  band: 'band',
} as const satisfies Record<GenreFamily, PresetGroupId>;

/** A title as an id, such as "night-bus-174" for "Night Bus 174". */
const presetIdOf = (title: string): string =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/**
 * The line under a composed song's title, such as "Trap, 144 BPM, A minor: Grand Piano over Warm
 * Pad and 808 Bass".
 */
const noteOf = (outline: SongOutline): string => {
  const { bpm, keyRoot, scale, sounds, recipe } = outline;
  return `${GENRES[recipe.genre].name}, ${bpm} BPM, ${keyName(keyRoot, scale)}: ${soundLabel(sounds.lead)} over ${soundLabel(sounds.chords)} and ${soundLabel(sounds.bass)}`;
};

/** Each composed song's outline, by id, for its line in another language. */
const OUTLINES = new Map<string, SongOutline>();

/** The songs the composer writes, four in each genre, the genres in their order. */
const COMPOSED_PRESETS: readonly ComposedPreset[] = COMPOSED_SONGS.map(({ title, genre, seed }) => {
  const id = presetIdOf(title);
  const outline = outlineSong({ genre, seed });
  OUTLINES.set(id, outline);
  return {
    id,
    title,
    note: noteOf(outline),
    group: FAMILY_GROUPS[GENRES[genre].family],
    recipe: { genre, seed },
  };
});

/** A composed song's line in a language: "Trap, 144 BPM, ля минор: Роял над Топъл пад и Бас 808". */
const composedNoteIn = (outline: SongOutline, locale: Locale): string => {
  const { bpm, keyRoot, scale, sounds, recipe } = outline;
  const genre: GenreId = recipe.genre;
  const name = genreNameIn(genre, GENRES[genre].name, locale);
  const key = keyNameIn(keyName(keyRoot, scale), locale);
  const line = SOUNDS_LINE[locale](
    soundLabelIn(sounds.lead, locale),
    soundLabelIn(sounds.chords, locale),
    soundLabelIn(sounds.bass, locale),
  );
  return `${name}, ${bpm} BPM, ${key}: ${line}`;
};

/** A song's title in a language: the classics by the names each language knows them by. */
export const presetTitleIn = (preset: Preset, locale: Locale): string =>
  'code' in preset ? writtenTitleIn(preset.id, preset.title, locale) : preset.title;

/** The line under a song's title in a language. */
export const presetNoteIn = (preset: Preset, locale: Locale): string => {
  if (locale === 'en') return preset.note;
  if ('code' in preset) return WRITTEN_NOTES[locale][preset.id];
  const outline = OUTLINES.get(preset.id);
  return outline === undefined ? preset.note : composedNoteIn(outline, locale);
};

/** A shelf of the song list, named in full and on its chip, in a language. */
export const presetGroupIn = (group: PresetGroupId, locale: Locale): PresetGroupWords => {
  const english = PRESET_GROUPS.find((candidate) => candidate.id === group);
  if (locale !== 'en') return GROUP_WORDS[locale][group];
  return english ?? { label: group, short: group };
};

/** Every song built into the app. */
export const PRESETS: readonly Preset[] = [...WRITTEN_PRESETS, ...COMPOSED_PRESETS];

/** The presets in one section of the song menu, in menu order. */
export const presetsIn = (group: PresetGroupId): readonly Preset[] =>
  PRESETS.filter((preset) => preset.group === group);

/** The preset with this id, for example one taken from a link; undefined when there is none. */
export const findPreset = (id: string): Preset | undefined =>
  PRESETS.find((preset) => preset.id === id);
