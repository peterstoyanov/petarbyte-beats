import { NOTE_NAMES, type MidiNote } from '@/domain/music/notes';
import type { Key } from '@/domain/music/scales';
import { pickOne, randomInteger, seededRandom, type Random } from '@/domain/random/seededRandom';
import { createDrumChannel, createInstrumentChannel } from '@/domain/song/channels';
import { DEFAULT_MASTER } from '@/domain/song/defaults';
import { requireChannelId, requirePatternName } from '@/domain/song/ids';
import { STEPS_PER_BAR } from '@/domain/song/limits';
import { createPattern } from '@/domain/song/patterns';
import type { Channel, DrumStep, Note, Pattern, Song } from '@/domain/song/types';
import { INSTRUMENTS, type DrumId, type InstrumentId } from '@/domain/sounds/catalog';

import { arpNotes, chordNotes, padNotes, voicings } from './accompaniment';
import { bassNotes } from './bass';
import { chooseDrums, sectionDrums, type DrumChoice } from './drums';
import {
  fitForm,
  SECTION_BARS,
  sectionKindsOf,
  sectionName,
  type Form,
  type SectionKind,
} from './form';
import { DRUM_ROLES, type ChordColor, type DrumRole, type Genre } from './genre';
import { GENRE_IDS, GENRES, type GenreId } from './genres';
import {
  bridgesOf,
  chordAt,
  chordTones,
  degreeSemitones,
  leadInsOf,
  lowestAbove,
  rootSharing,
  voiceChord,
  type Progression,
  type Register,
  type SevenNoteScale,
} from './harmony';
import { composeMelody, melodyNotes, type MelodyShape } from './melody';
import { MELODIC_ROLES, mixerFor, type MelodicRole } from './mix';
import { repeatBar, stepsOf } from './rhythm';

/** All a song is made from: the same recipe always makes the same song. */
export type SongRecipe = {
  readonly genre: GenreId;
  readonly seed: number;
};

/** What a recipe draws before a note is written: enough to describe the song. */
export type SongOutline = {
  readonly recipe: SongRecipe;
  readonly bpm: number;
  readonly swing: number;
  readonly keyRoot: number;
  readonly scale: SevenNoteScale;
  readonly form: Form;
  readonly sounds: SongSounds;
};

/** The sound of each melodic part: every song has a bass, chords and a lead. */
export type SongSounds = Readonly<Partial<Record<MelodicRole, InstrumentId>>> & {
  readonly bass: InstrumentId;
  readonly chords: InstrumentId;
  readonly lead: InstrumentId;
};

/**
 * A tune the person brings to a song. The song moves to the key with the tune's notes, and the
 * tune plays the chorus in place of the hook; everything else stays as the recipe draws it, so
 * the song is still the one the recipe makes.
 */
export type SongTune = {
  /** The key the tune was heard in. */
  readonly key: Key;
  /** The tune over the four bars of a chorus, in the range of the song's lead. */
  readonly hook: readonly Note[];
};

/** Everything a song is drawn from, drawn in this order so a recipe keeps making its song. */
type SongDraws = {
  readonly outline: SongOutline;
  readonly drums: DrumChoice;
  readonly progressions: Readonly<Record<SectionKind, Progression>>;
  readonly rhythms: {
    readonly bass: readonly DrumStep[] | 'kick';
    readonly chordsVerse: readonly DrumStep[];
    readonly chordsChorus: readonly DrumStep[];
    readonly leadVerse: readonly DrumStep[];
    readonly leadHook: readonly DrumStep[];
  };
  readonly shapes: { readonly verse: MelodyShape; readonly hook: MelodyShape };
};

/** A channel of the song, with the part it plays. */
type Voice =
  | { readonly role: DrumRole; readonly channel: Channel }
  | { readonly role: MelodicRole; readonly channel: Channel };

type ChordedRole = Exclude<MelodicRole, 'bass'>;

const SECTION_STEPS = SECTION_BARS * STEPS_PER_BAR;
/** A note struck on the first step of the bar and held. */
const HELD = 'X...............';
const LAST_BAR = SECTION_STEPS - STEPS_PER_BAR;
const EVERY_BAR = [0, 1, 2, 3] as const;
/** Where each part's notes sit, unless its instrument cannot go there. */
const REGISTERS = {
  chords: { low: 50, high: 74 },
  pad: { low: 55, high: 79 },
  arp: { low: 60, high: 84 },
  lead: { low: 62, high: 86 },
} as const satisfies Record<ChordedRole, Register>;
/** Two octaves: the span an instrument plays in when it cannot reach a part's register. */
const FALLBACK_SPAN = 24;
/** The bass's lowest root, E1, unless its instrument goes no lower than that. */
const BASS_FLOOR = 28;
/** The degree each melody moves around: a verse low, a hook higher, a bridge between. */
const CENTRES = { verse: 2, hook: 6, bridge: 4 } as const;
const VERSE_SHAPES = ['sentence', 'period'] as const satisfies readonly MelodyShape[];
const ENDING_VELOCITY = 0.7;

/**
 * Which bars of a section each part plays. An intro has no bass or lead, a verse no pad, a
 * bridge brings the bass back halfway, and the outro lets the parts go one by one.
 */
const PART_BARS = {
  intro: { bass: [], chords: EVERY_BAR, pad: EVERY_BAR, lead: [], arp: EVERY_BAR },
  verse: { bass: EVERY_BAR, chords: EVERY_BAR, pad: [], lead: EVERY_BAR, arp: EVERY_BAR },
  pre: { bass: EVERY_BAR, chords: EVERY_BAR, pad: EVERY_BAR, lead: [], arp: EVERY_BAR },
  chorus: { bass: EVERY_BAR, chords: EVERY_BAR, pad: EVERY_BAR, lead: EVERY_BAR, arp: EVERY_BAR },
  bridge: { bass: [2, 3], chords: EVERY_BAR, pad: EVERY_BAR, lead: EVERY_BAR, arp: [] },
  outro: { bass: [0, 1], chords: [0, 1, 2], pad: [0, 1, 2], lead: [], arp: [0, 1] },
} as const satisfies Record<SectionKind, Record<MelodicRole, readonly number[]>>;

/**
 * A whole song from a recipe: an intro, verses, choruses and an outro, as the genre shapes them,
 * each a pattern of four bars, played in order by the arrangement. Every part of a section
 * follows its chord progression, so they always agree; the drums build into each chorus; and the
 * song ends on its home chord.
 */
export const composeSong = (recipe: SongRecipe, tune?: SongTune): Song => {
  const genre = GENRES[recipe.genre];
  const random = randomFor(recipe);
  const draws = inKeyOf(drawSong(recipe, genre, random), tune);
  const { outline } = draws;
  const voices = voicesOf(genre, outline);
  const [first, ...rest] = sectionKindsOf(outline.form).map((kind) =>
    sectionPattern({ kind, genre, draws, voices, hook: tune?.hook, random }),
  );
  if (first === undefined) throw new Error(`A ${genre.name} form has no sections.`);
  return {
    bpm: outline.bpm,
    swing: outline.swing,
    key: keyName(outline.keyRoot, outline.scale),
    master: DEFAULT_MASTER,
    channels: voices.map((voice) => voice.channel),
    patterns: [first, ...rest],
    arrangement: fitForm(outline.form, outline.bpm).flatMap(({ kind, passes }) =>
      Array.from({ length: passes }, () => requirePatternName(sectionName(kind, genre.family))),
    ),
  };
};

/** What a recipe's song will be like, without writing it: cheap enough for a list of songs. */
export const outlineSong = (recipe: SongRecipe): SongOutline =>
  drawOutline(recipe, GENRES[recipe.genre], randomFor(recipe));

/** A key as the code writes it, such as "F# harmonic minor". */
export const keyName = (root: number, scale: SevenNoteScale): string =>
  `${NOTE_NAMES[root] ?? 'C'} ${scale}`;

/** The draws moved to the key of a tune: the same scale, on the root that has the tune's notes. */
const inKeyOf = (draws: SongDraws, tune: SongTune | undefined): SongDraws => {
  if (tune === undefined) return draws;
  const { outline } = draws;
  return { ...draws, outline: { ...outline, keyRoot: rootSharing(outline.scale, tune.key) } };
};

/** Mixed into the seed, so one seed makes unlike songs in different genres. */
const randomFor = (recipe: SongRecipe): Random =>
  seededRandom(recipe.seed ^ Math.imul(GENRE_IDS.indexOf(recipe.genre) + 1, 0x9e3779b9));

const drawOutline = (recipe: SongRecipe, genre: Genre, random: Random): SongOutline => {
  const bpm = randomInteger(random, genre.bpm.min, genre.bpm.max);
  const swing = randomInteger(random, genre.swing.min, genre.swing.max);
  const keyRoot = randomInteger(random, 0, NOTE_NAMES.length - 1);
  const scale = pickOne(random, genre.scales);
  const form = pickOne(random, genre.forms);
  const sounds = {
    bass: pickOne(random, genre.bass.sounds),
    chords: pickOne(random, genre.chords.sounds),
    lead: pickOne(random, genre.lead.sounds),
    ...(genre.pad === undefined ? {} : { pad: pickOne(random, genre.pad.sounds) }),
    ...(genre.arp === undefined ? {} : { arp: pickOne(random, genre.arp.sounds) }),
  };
  return { recipe, bpm, swing, keyRoot, scale, form, sounds };
};

const drawSong = (recipe: SongRecipe, genre: Genre, random: Random): SongDraws => {
  const outline = drawOutline(recipe, genre, random);
  const drums = chooseDrums(genre.drums, random);
  const verse = pickOne(random, genre.progressions.verse);
  const chorus = pickOne(random, genre.progressions.chorus);
  const pre = pickOne(random, leadInsOf(genre.progressions, outline.scale));
  const bridge = pickOne(random, bridgesOf(genre.progressions, outline.scale));
  const bass = genre.bass.rhythm === 'kick' ? 'kick' : stepsOf(pickOne(random, genre.bass.rhythm));
  return {
    outline,
    drums,
    // The intro hints at the chorus to come, and the outro looks back to the verse.
    progressions: { intro: chorus, verse, pre, chorus, bridge, outro: verse },
    rhythms: {
      bass,
      chordsVerse: stepsOf(pickOne(random, genre.chords.verse)),
      chordsChorus: stepsOf(pickOne(random, genre.chords.chorus ?? genre.chords.verse)),
      leadVerse: stepsOf(pickOne(random, genre.lead.verse)),
      leadHook: stepsOf(pickOne(random, genre.lead.hook)),
    },
    shapes: {
      verse: pickOne(random, VERSE_SHAPES),
      hook: pickOne(random, genre.lead.hookShapes),
    },
  };
};

/**
 * A channel for each drum the genre plays, then for each part, in the order the code lists them.
 * A drum is named for its part, and a percussion drum for its sound, such as `conga`.
 */
const voicesOf = (genre: Genre, outline: SongOutline): Voice[] => {
  const drums = DRUM_ROLES.flatMap((role): Voice[] => {
    const sound = drumSoundOf(genre, role);
    if (sound === undefined) return [];
    const id = requireChannelId(role === 'perc' ? sound : role.toLowerCase());
    return [
      { role, channel: { ...createDrumChannel(id, sound), mixer: mixerFor(role, genre.pump) } },
    ];
  });
  const parts = MELODIC_ROLES.flatMap((role): Voice[] => {
    const sound = outline.sounds[role];
    if (sound === undefined) return [];
    const channel = createInstrumentChannel(requireChannelId(role), sound);
    return [{ role, channel: { ...channel, mixer: mixerFor(role, genre.pump) } }];
  });
  return [...drums, ...parts];
};

const drumSoundOf = (genre: Genre, role: DrumRole): DrumId | undefined => {
  const { drums } = genre;
  if (role === 'crash') return drums.crash;
  if (role === 'riser') return drums.riser;
  return drums[role]?.sound;
};

const isDrumRole = (role: DrumRole | MelodicRole): role is DrumRole =>
  DRUM_ROLES.some((drum) => drum === role);

type SectionSpec = {
  readonly kind: SectionKind;
  readonly genre: Genre;
  readonly draws: SongDraws;
  readonly voices: readonly Voice[];
  /** A tune to play in a chorus in place of the hook. */
  readonly hook: readonly Note[] | undefined;
  readonly random: Random;
};

/** The four bars of one kind of section, with every channel of the song in it. */
const sectionPattern = ({ kind, genre, draws, voices, hook, random }: SectionSpec): Pattern => {
  const drums = sectionDrums({ kind, genre, choice: draws.drums, random });
  const notes = sectionNotes({ kind, genre, draws, kick: drums.kick ?? [], hook, random });
  const pattern = createPattern({
    name: requirePatternName(sectionName(kind, genre.family)),
    bars: SECTION_BARS,
    channels: voices.map((voice) => voice.channel),
  });
  const hits = { ...pattern.hits };
  const melodic = { ...pattern.notes };
  for (const { role, channel } of voices) {
    if (isDrumRole(role)) {
      const steps = drums[role];
      if (steps !== undefined) hits[channel.id] = steps;
    } else {
      melodic[channel.id] = notes[role];
    }
  }
  return { ...pattern, hits, notes: melodic };
};

type NotesSpec = {
  readonly kind: SectionKind;
  readonly genre: Genre;
  readonly draws: SongDraws;
  /** What the section's kick plays, which a bass on the kick follows. */
  readonly kick: readonly DrumStep[];
  readonly hook: readonly Note[] | undefined;
  readonly random: Random;
};

/** The notes of every part in a section, each only in the bars it plays there. */
const sectionNotes = ({
  kind,
  genre,
  draws,
  kick,
  hook,
  random,
}: NotesSpec): Record<MelodicRole, Note[]> => {
  const { outline, rhythms } = draws;
  const { scale, keyRoot } = outline;
  const progression = draws.progressions[kind];
  const registerOf = (role: ChordedRole) => registerFor(role, outline.sounds[role]);
  const voiced = (role: 'chords' | 'pad' | 'arp') =>
    voicings({
      progression,
      scale,
      keyRoot,
      color: role === 'chords' ? genre.chords.color : 'triad',
      register: registerOf(role),
    });
  const bassFloor = bassFloorFor(outline.sounds.bass);

  const parts = {
    bass: bassNotes({
      part: genre.bass,
      rhythm: bassRhythm(rhythms.bass, kick),
      progression,
      scale,
      keyRoot,
      floor: bassFloor,
      random,
    }),
    chords: chordNotes({
      voiced: voiced('chords'),
      rhythm: repeatBar(
        kind === 'chorus' ? rhythms.chordsChorus : rhythms.chordsVerse,
        SECTION_BARS,
      ),
      hold: genre.chords.hold,
    }),
    pad: genre.pad === undefined ? [] : padNotes(voiced('pad'), SECTION_STEPS),
    arp:
      genre.arp === undefined ? [] : arpNotes(voiced('arp'), genre.arp, progression, SECTION_STEPS),
    lead: leadOf({ kind, draws, progression, register: registerOf('lead'), genre, random }),
  };
  // A tune takes the hook's place only once the hook is drawn, so the draws after it stay the same.
  if (kind === 'chorus' && hook !== undefined) parts.lead = [...hook];
  const ending = kind === 'outro' ? endingNotes({ genre, outline, bassFloor }) : NO_ENDING;
  const only = (role: MelodicRole): Note[] => {
    const bars: readonly number[] = PART_BARS[kind][role];
    const playing = parts[role].filter((note) =>
      bars.includes(Math.floor(note.step / STEPS_PER_BAR)),
    );
    return [...playing, ...ending[role]];
  };
  return {
    bass: only('bass'),
    chords: only('chords'),
    pad: only('pad'),
    lead: only('lead'),
    arp: only('arp'),
  };
};

/** A bass on the kick follows it, or holds each chord when the kick is out. */
const bassRhythm = (rhythm: SongDraws['rhythms']['bass'], kick: readonly DrumStep[]) => {
  if (rhythm !== 'kick') return repeatBar(rhythm, SECTION_BARS);
  return kick.some((step) => step > 0) ? kick : repeatBar(stepsOf(HELD), SECTION_BARS);
};

/**
 * Where a part's notes sit: its own register, as far as its instrument reaches. An instrument
 * that cannot reach it at all, such as a bass playing the lead, plays the two octaves of its own
 * range nearest to it.
 */
const registerFor = (role: ChordedRole, sound: InstrumentId | undefined): Register => {
  const { low, high } = REGISTERS[role];
  if (sound === undefined) return { low, high };
  const { lowest, highest } = INSTRUMENTS[sound];
  if (highest < low) return { low: Math.max(lowest, highest - FALLBACK_SPAN), high: highest };
  if (lowest > high) return { low: lowest, high: Math.min(highest, lowest + FALLBACK_SPAN) };
  return { low: Math.max(low, lowest), high: Math.min(high, highest) };
};

const bassFloorFor = (sound: InstrumentId): MidiNote =>
  Math.max(BASS_FLOOR, INSTRUMENTS[sound].lowest);

type LeadSpec = {
  readonly kind: SectionKind;
  readonly draws: SongDraws;
  readonly progression: Progression;
  readonly register: Register;
  readonly genre: Genre;
  readonly random: Random;
};

/** The melody of a section: the hook in a chorus, an answer in the bridge, else the verse tune. */
const leadOf = ({ kind, draws, progression, register, genre, random }: LeadSpec): Note[] => {
  const { rhythms, shapes, outline } = draws;
  const isChorus = kind === 'chorus';
  const isBridge = kind === 'bridge';
  const melody = composeMelody({
    rhythm: isChorus ? rhythms.leadHook : rhythms.leadVerse,
    shape: isChorus ? shapes.hook : isBridge ? 'period' : shapes.verse,
    bars: SECTION_BARS,
    chordAt: (step) => chordAt(progression, step, SECTION_STEPS),
    centre: isChorus ? CENTRES.hook : isBridge ? CENTRES.bridge : CENTRES.verse,
    random,
  });
  return melodyNotes({
    melody,
    scale: outline.scale,
    keyRoot: outline.keyRoot,
    register,
    hold: genre.lead.hold,
    end: SECTION_STEPS,
  });
};

type Ending = Readonly<Record<MelodicRole, readonly Note[]>>;

const NO_ENDING: Ending = { bass: [], chords: [], pad: [], lead: [], arp: [] };

type EndingSpec = {
  readonly genre: Genre;
  readonly outline: SongOutline;
  readonly bassFloor: MidiNote;
};

/** The home chord struck on the last bar and held to the end, the bass on its root. */
const endingNotes = ({ genre, outline, bassFloor }: EndingSpec): Ending => {
  const { scale, keyRoot, sounds } = outline;
  const held = (midi: MidiNote): Note => ({
    step: LAST_BAR,
    length: STEPS_PER_BAR,
    midi,
    velocity: ENDING_VELOCITY,
  });
  const homeChord = (role: 'chords' | 'pad', color: ChordColor) =>
    sounds[role] === undefined
      ? []
      : voiceChord(chordTones(scale, 0, color), keyRoot, registerFor(role, sounds[role])).map(held);
  return {
    ...NO_ENDING,
    bass: [held(lowestAbove(keyRoot + degreeSemitones(scale, 0), bassFloor))],
    chords: homeChord('chords', genre.chords.color),
    pad: homeChord('pad', 'triad'),
  };
};
