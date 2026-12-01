import { addChannel } from '@/domain/editing/channelEdits';
import { setMixerValue } from '@/domain/editing/channelSettingsEdits';
import { appendToArrangement } from '@/domain/editing/arrangementEdits';
import { withPattern } from '@/domain/editing/patternEdits';
import { duplicatePattern } from '@/domain/editing/patternListEdits';
import { setSwing, setTempo } from '@/domain/editing/tempoEdits';
import type { MidiNote } from '@/domain/music/notes';
import type { ChannelId } from '@/domain/song/ids';
import type { Steps } from '@/domain/song/limits';
import type { Channel, DrumStep, Note, Pattern, Song } from '@/domain/song/types';
import { INSTRUMENTS, isInstrumentId, type DrumId, type SoundId } from '@/domain/sounds/catalog';

import type { CoachCommand, StudioPlace } from './coachCommands';
import type { CoachText } from './coachText';
import type { CoachContext } from './topics';

/** What happens in the studio that a lesson can wait for. */
export type LessonEvent = 'play' | 'step';

/** What moves a lesson on to its next step. */
export type LessonGoal =
  /** The beat is as the step asks: checked after every edit. */
  | { readonly kind: 'beat'; readonly isMet: (context: CoachContext) => boolean }
  /** Something done in the studio, so many times. */
  | { readonly kind: 'event'; readonly event: LessonEvent; readonly times: number }
  /** Only reading: a button says it is understood. */
  | { readonly kind: 'read'; readonly label: string };

/** A studio command a lesson can carry out for the person. */
export type LessonCommand = Extract<CoachCommand, { kind: 'play' | 'stepForward' }>;

/** What "Do it for me" does: a change to the beat, or the studio's own commands. */
export type LessonHelp =
  | { readonly kind: 'edit'; readonly song: Song }
  | { readonly kind: 'commands'; readonly commands: readonly LessonCommand[] };

export type LessonStep = {
  readonly say: (context: CoachContext) => CoachText;
  /** The view the step happens in. */
  readonly show?: StudioPlace;
  readonly goal: LessonGoal;
  readonly help?: (context: CoachContext) => LessonHelp;
};

export type Lesson = {
  readonly title: string;
  readonly music: string;
  readonly code: string;
  /** A fresh beat the lesson starts from, as code; without one it uses the beat there is. */
  readonly startCode?: string;
  readonly steps: readonly [LessonStep, ...LessonStep[]];
  /** What the lesson taught, said when its last step is done. */
  readonly ending: CoachText;
};

const GOT_IT: LessonGoal = { kind: 'read', label: 'Got it' };
const HIT: DrumStep = 1;
const NOTE_VELOCITY = 0.8;
const BEATS: readonly Steps[] = [0, 4, 8, 12];
const BACKBEAT: readonly Steps[] = [4, 12];
const EIGHTHS: readonly Steps[] = [0, 2, 4, 6, 8, 10, 12, 14];
const A_MINOR: readonly MidiNote[] = [57, 60, 64];
const A_MINOR_PITCH_CLASSES = [9, 0, 4] as const;
const PROGRESSION: readonly (readonly [Steps, readonly MidiNote[]])[] = [
  [16, [53, 57, 60]],
  [32, [48, 52, 55]],
  [48, [55, 59, 62]],
];
const BASS_HOME: MidiNote = 41;
const OFFBEATS: readonly Steps[] = [2, 6, 10, 14];
const SIDECHAIN_GOAL = 0.5;
const SIDECHAIN_HELP = 0.7;
const MIN_CHORD_SIZE = 3;
const LONG_CHORD: Steps = 12;
const SEMITONES = 12;
const LESSON_STEPS_TO_WATCH = 4;
const MIN_ARRANGEMENT = 4;

// Reading the beat

const drumWith = (song: Song, isSound: (sound: DrumId) => boolean) =>
  song.channels.find((channel) => channel.kind === 'drum' && isSound(channel.sound));

const instruments = (song: Song) =>
  song.channels.filter((channel) => channel.kind === 'instrument');

const hitsOf = (pattern: Pattern, channel: Channel | undefined): readonly DrumStep[] =>
  channel === undefined ? [] : (pattern.hits[channel.id] ?? []);

const hitCount = (pattern: Pattern, channel: Channel | undefined): number =>
  hitsOf(pattern, channel).filter((hit) => hit > 0).length;

const hasHitsOn = (pattern: Pattern, channel: Channel | undefined, steps: readonly Steps[]) => {
  const hits = hitsOf(pattern, channel);
  return steps.every((step) => (hits[step] ?? 0) > 0);
};

const notesOf = (pattern: Pattern, channel: Channel): readonly Note[] =>
  pattern.notes[channel.id] ?? [];

const notesStartingOn = (pattern: Pattern, channel: Channel, step: Steps): readonly Note[] =>
  notesOf(pattern, channel).filter((note) => note.step === step);

const isAnyDrum = () => true;
const isClapOrSnare = (sound: DrumId) => /clap|snare/.test(sound);
const isHat = (sound: DrumId) => sound.includes('hat');
const isBass = (sound: SoundId) => isInstrumentId(sound) && INSTRUMENTS[sound].group === 'Bass';

// Changing the beat

const withSound = (song: Song, sound: SoundId): Song => {
  const added = addChannel(song, sound);
  return added.status === 'added' ? added.song : song;
};

const withHits = (
  song: Song,
  pattern: Pattern,
  channelId: ChannelId | undefined,
  steps: readonly Steps[],
): Song => {
  if (channelId === undefined) return song;
  return withPattern(song, pattern.name, (current) => {
    const hits = current.hits[channelId];
    if (hits === undefined) return current;
    const hit = hits.map((value, step) => (steps.includes(step) ? HIT : value));
    return { ...current, hits: { ...current.hits, [channelId]: hit } };
  });
};

const withChord = (
  song: Song,
  pattern: Pattern,
  channelId: ChannelId | undefined,
  chord: { readonly step: Steps; readonly length: Steps; readonly midis: readonly MidiNote[] },
): Song => {
  if (channelId === undefined) return song;
  return withPattern(song, pattern.name, (current) => {
    const kept = (current.notes[channelId] ?? []).filter((note) => note.step !== chord.step);
    const added = chord.midis.map((midi) => ({
      step: chord.step,
      length: chord.length,
      midi,
      velocity: NOTE_VELOCITY,
    }));
    return { ...current, notes: { ...current.notes, [channelId]: [...kept, ...added] } };
  });
};

/** The song after a sound is added if it has none like it, with the channel to change next. */
const ensureDrum = (song: Song, isSound: (sound: DrumId) => boolean, sound: DrumId) => {
  const withIt = drumWith(song, isSound) === undefined ? withSound(song, sound) : song;
  return { song: withIt, channel: drumWith(withIt, isSound) };
};

const edit = (song: Song): LessonHelp => ({ kind: 'edit', song });

/**
 * The web studio's lessons, each teaching one idea of music and one of code together and
 * checking the beat as it goes, with the studio's buttons named as the app names them.
 */
export const LESSONS: readonly Lesson[] = [
  {
    title: 'The pulse',
    music: 'the kick and the beat',
    code: 'a string',
    startCode: [
      'var song = new Song(bpm: 120, key: "A minor");',
      'var kick = song.Drum(Drums.Kick909, "................");',
    ].join('\n'),
    steps: [
      {
        say: () => [
          'Every song starts with a pulse. In the rack, tap the **first square of each group of four** in the kick row: steps 0, 4, 8 and 12. That is a kick on every beat, called **four on the floor**.',
        ],
        show: 'rack',
        goal: {
          kind: 'beat',
          isMet: ({ song, pattern }) => hasHitsOn(pattern, drumWith(song, isAnyDrum), BEATS),
        },
        help: ({ song, pattern }) =>
          edit(withHits(song, pattern, drumWith(song, isAnyDrum)?.id, BEATS)),
      },
      {
        say: () => ['Press **Play**. Feel it: boom, boom, boom, boom.'],
        goal: { kind: 'event', event: 'play', times: 1 },
        help: () => ({ kind: 'commands', commands: [{ kind: 'play' }] }),
      },
      {
        say: () => [
          'Now look at the code. The kick is a **string**, text in quotes, and each character is one step: `x` is a hit, `.` is a rest.',
          { code: 'var kick = song.Drum(Drums.Kick909, "x...x...x...x...");' },
          '**In the code**, press Edit, change one `.` to `x` and listen.',
        ],
        show: 'code',
        goal: {
          kind: 'beat',
          isMet: ({ song, pattern }) => hitCount(pattern, drumWith(song, isAnyDrum)) > BEATS.length,
        },
        help: ({ song, pattern }) =>
          edit(withHits(song, pattern, drumWith(song, isAnyDrum)?.id, [14])),
      },
    ],
    ending: [
      'You just programmed a rhythm. **Music:** a beat is four steps, and the kick marks it. **Code:** a string is text, and here every character means something.',
    ],
  },
  {
    title: 'The backbeat',
    music: 'snare and clap on 2 and 4',
    code: 'variables',
    startCode: [
      'var song = new Song(bpm: 96, key: "A minor");',
      'var kick = song.Drum(Drums.Kick808, "x.........x.....");',
    ].join('\n'),
    steps: [
      {
        say: () => [
          'A kick alone is a heartbeat. Songs add the **backbeat**: a clap or snare on beats 2 and 4. Add a **clap**: press Add channel in the rack.',
        ],
        show: 'rack',
        goal: { kind: 'beat', isMet: ({ song }) => drumWith(song, isClapOrSnare) !== undefined },
        help: ({ song }) => edit(withSound(song, 'clap')),
      },
      {
        say: () => ['Put the clap on **steps 4 and 12** (beats 2 and 4), then play it.'],
        show: 'rack',
        goal: {
          kind: 'beat',
          isMet: ({ song, pattern }) => hasHitsOn(pattern, drumWith(song, isClapOrSnare), BACKBEAT),
        },
        help: ({ song, pattern }) => {
          const ready = ensureDrum(song, isClapOrSnare, 'clap');
          return edit(withHits(ready.song, pattern, ready.channel?.id, BACKBEAT));
        },
      },
      {
        say: ({ song }) => [
          'Look at the new line in the code:',
          {
            code: `var ${drumWith(song, isClapOrSnare)?.id ?? 'clap'} = song.Drum(Drums.Clap, "....x.......x...");`,
          },
          'That is a **variable**: a name for a thing. Now the code can say `clap.Volume = 0.6;` and mean this clap. Rename it: long-press its name in the rack, press Rename and type a new name. The code follows.',
        ],
        show: 'code',
        goal: GOT_IT,
      },
    ],
    ending: [
      '**Music:** the backbeat on 2 and 4 is in almost every pop and hip-hop song. **Code:** a variable gives a thing a name you can use again.',
    ],
  },
  {
    title: 'Hi-hats and the loop',
    music: 'eighth notes',
    code: 'loops',
    startCode: [
      'var song = new Song(bpm: 100, key: "A minor");',
      'var kick = song.Drum(Drums.Kick909, "x.......x.x.....");',
      'var snare = song.Drum(Drums.Snare909, "....x.......x...");',
    ].join('\n'),
    steps: [
      {
        say: () => [
          'Add a **hi-hat** and fill **every second step** (0, 2, 4 and so on): eight hits, the eighth notes that keep time.',
        ],
        show: 'rack',
        goal: {
          kind: 'beat',
          isMet: ({ song, pattern }) => hasHitsOn(pattern, drumWith(song, isHat), EIGHTHS),
        },
        help: ({ song, pattern }) => {
          const ready = ensureDrum(song, isHat, 'hat808');
          return edit(withHits(ready.song, pattern, ready.channel?.id, EIGHTHS));
        },
      },
      {
        say: () => [
          'How does the computer play this? With a **loop**. Press **one step forward** (▶|, next to Play) four times and listen to each step on its own.',
        ],
        goal: { kind: 'event', event: 'step', times: LESSON_STEPS_TO_WATCH },
        help: () => ({
          kind: 'commands',
          commands: Array.from(
            { length: LESSON_STEPS_TO_WATCH },
            () => ({ kind: 'stepForward' }) as const,
          ),
        }),
      },
      {
        say: () => [
          'That is it: **for every step**, hit the drums that have an x there, then wait one step. Sixteen times a bar, forever. A loop does the same thing many times with a different value each time (here, the step number).',
        ],
        goal: GOT_IT,
      },
    ],
    ending: [
      '**Music:** hats on eighth notes hold the groove together. **Code:** a loop repeats work, and the step number is the variable that changes.',
    ],
  },
  {
    title: 'Tempo and swing',
    music: 'how fast and how loose',
    code: 'numbers and named arguments',
    startCode: [
      'var song = new Song(bpm: 120, key: "A minor");',
      'var kick = song.Drum(Drums.Kick808, "x......x..x.....");',
      'var snare = song.Drum(Drums.Snare808, "....x.......x...");',
      'var hat = song.Drum(Drums.Hat808, "x.x.x.x.x.x.x.x.");',
    ].join('\n'),
    steps: [
      {
        say: () => [
          'This beat runs at 120 BPM. Hip-hop sits lower. Set the tempo to **about 90**: press − or +, or type it.',
        ],
        goal: { kind: 'beat', isMet: ({ song }) => song.bpm >= 85 && song.bpm <= 95 },
        help: ({ song }) => edit(setTempo(song, 90)),
      },
      {
        say: () => [
          'Now give it **swing**: turn Swing up to **30%** or more, and play. Every second step comes a little late, and the beat starts to bounce.',
        ],
        goal: { kind: 'beat', isMet: ({ song }) => song.swing >= 25 },
        help: ({ song }) => edit(setSwing(song, 30)),
      },
      {
        say: ({ song }) => [
          'In the code, both are **named arguments** of the song:',
          { code: `var song = new Song(bpm: ${song.bpm}, swing: ${song.swing});` },
          'A number has no quotes. A name before it says which setting it is for.',
        ],
        show: 'code',
        goal: GOT_IT,
      },
    ],
    ending: [
      '**Music:** tempo is the speed, swing is the feel. **Code:** numbers, and named arguments that make a call read like a sentence.',
    ],
  },
  {
    title: 'Your first chord',
    music: 'notes and chords',
    code: 'calling a method',
    startCode: [
      'var song = new Song(bpm: 90, key: "A minor");',
      'var kick = song.Drum(Drums.Kick808, "x.......x.......");',
      'var snare = song.Drum(Drums.Snare808, "....x.......x...");',
    ].join('\n'),
    steps: [
      {
        say: () => [
          'Drums are rhythm; now some harmony. Add a **Grand Piano** (or any keys) with Add channel.',
        ],
        show: 'rack',
        goal: { kind: 'beat', isMet: ({ song }) => instruments(song).length > 0 },
        help: ({ song }) => edit(withSound(song, 'piano')),
      },
      {
        say: () => [
          'In the piano roll, set **Draw** to **Chord in key**, then tap **A3** at step 0. You get A minor: A, C and E together.',
        ],
        show: 'roll',
        goal: {
          kind: 'beat',
          isMet: ({ song, pattern }) =>
            instruments(song).some((channel) => {
              const pitches = notesStartingOn(pattern, channel, 0).map(
                (note) => note.midi % SEMITONES,
              );
              return A_MINOR_PITCH_CLASSES.every((pitch) => pitches.includes(pitch));
            }),
        },
        help: ({ song, pattern }) => {
          const ready = instruments(song).length > 0 ? song : withSound(song, 'piano');
          const channel = instruments(ready)[0];
          return edit(
            withChord(ready, pattern, channel?.id, { step: 0, length: 8, midis: A_MINOR }),
          );
        },
      },
      {
        say: ({ song }) => [
          'Here is the chord in the code:',
          { code: `${instruments(song)[0]?.id ?? 'piano'}.Play(0, 8, "A3 C4 E4");` },
          'That is a **method call**: the piano is asked to Play, with three **arguments**: the step to start on, how many steps to hold, and the notes. Change the 8 to 16 in the code and hear it ring longer.',
        ],
        show: 'code',
        goal: {
          kind: 'beat',
          isMet: ({ song, pattern }) =>
            instruments(song).some((channel) =>
              notesStartingOn(pattern, channel, 0).some((note) => note.length >= LONG_CHORD),
            ),
        },
        help: ({ song, pattern }) => {
          const channel = instruments(song)[0];
          if (channel === undefined) return edit(song);
          const midis = notesStartingOn(pattern, channel, 0).map((note) => note.midi);
          return edit(withChord(song, pattern, channel.id, { step: 0, length: 16, midis }));
        },
      },
    ],
    ending: [
      '**Music:** a chord is notes played together; A C E is A minor. **Code:** a method call asks an object to do something, with arguments in order.',
    ],
  },
  {
    title: 'A progression',
    music: 'chords that move',
    code: 'repeating a pattern of calls',
    startCode: [
      'var song = new Song(bpm: 84, bars: 4, key: "A minor");',
      'var kick = song.Drum(Drums.Kick808, "x.......x.x.....|x.......x.x.....|x.......x.x.....|x.......x.x.....");',
      'var snare = song.Drum(Drums.Snare808, "....x.......x...|....x.......x...|....x.......x...|....x.......x...");',
      'var keys = song.Instrument(Instruments.ElectricPiano);',
      'keys.Play(0, 16, "A3 C4 E4");',
    ].join('\n'),
    steps: [
      {
        say: () => [
          'One chord gets boring. Songs move through a **progression**, usually a chord per bar. With Draw on **Chord in key**, add a chord at the start of bars 2, 3 and 4 (steps 16, 32 and 48). Try F, C and G.',
        ],
        show: 'roll',
        goal: {
          kind: 'beat',
          isMet: ({ song, pattern }) =>
            instruments(song).some((channel) =>
              PROGRESSION.every(
                ([step]) => notesStartingOn(pattern, channel, step).length >= MIN_CHORD_SIZE,
              ),
            ),
        },
        help: ({ song, pattern }) => {
          const channelId = instruments(song)[0]?.id;
          const progressed = PROGRESSION.reduce(
            (current, [step, midis]) =>
              withChord(current, pattern, channelId, { step, length: 16, midis }),
            song,
          );
          return edit(progressed);
        },
      },
      {
        say: () => [
          'Play it: Am, F, C, G. The **i VI III VII** progression, in a thousand songs. In the code it is four calls with the same shape and different values:',
          {
            code: 'keys.Play(0, 16, "A3 C4 E4");\nkeys.Play(16, 16, "F3 A3 C4");\nkeys.Play(32, 16, "C3 E3 G3");\nkeys.Play(48, 16, "G3 B3 D4");',
          },
          'When code repeats with only the values changing, a loop over a list of chords could write it for you.',
        ],
        goal: { kind: 'event', event: 'play', times: 1 },
        help: () => ({ kind: 'commands', commands: [{ kind: 'play' }] }),
      },
    ],
    ending: [
      '**Music:** a progression is a path of chords that comes home. **Code:** the same call with different values is a pattern a loop can make.',
    ],
  },
  {
    title: 'Bass and sidechain',
    music: 'the low end',
    code: 'properties',
    startCode: [
      'var song = new Song(bpm: 124, key: "F minor");',
      'var kick = song.Drum(Drums.Kick909, "x...x...x...x...");',
      'var clap = song.Drum(Drums.Clap, "....x.......x...");',
      'var hat = song.Drum(Drums.OpenHat909, "..x...x...x...x.");',
    ].join('\n'),
    steps: [
      {
        say: () => [
          'Add a **Sub Bass** or a **Synth Bass**, then draw a few low notes in the piano roll (F2 is home in F minor).',
        ],
        show: 'rack',
        goal: {
          kind: 'beat',
          isMet: ({ song, pattern }) =>
            instruments(song).some(
              (channel) => isBass(channel.sound) && notesOf(pattern, channel).length >= 2,
            ),
        },
        help: ({ song, pattern }) => {
          const ready = instruments(song).some((channel) => isBass(channel.sound))
            ? song
            : withSound(song, 'sub');
          const bass = instruments(ready).find((channel) => isBass(channel.sound));
          const withNotes = OFFBEATS.reduce(
            (current, step) =>
              withChord(current, pattern, bass?.id, { step, length: 2, midis: [BASS_HOME] }),
            ready,
          );
          return edit(withNotes);
        },
      },
      {
        say: () => [
          'Now make the bass **dip under the kick**: long-press its name in the rack for its settings, and turn **Sidechain** up past 50%. Play it and listen to it pump.',
        ],
        show: 'rack',
        goal: {
          kind: 'beat',
          isMet: ({ song }) =>
            instruments(song).some((channel) => channel.mixer.sidechain >= SIDECHAIN_GOAL),
        },
        help: ({ song }) => {
          const channel = instruments(song)[0];
          return edit(
            channel === undefined
              ? song
              : setMixerValue(song, channel.id, 'sidechain', SIDECHAIN_HELP),
          );
        },
      },
      {
        say: ({ song }) => {
          const channel = instruments(song).find((each) => each.mixer.sidechain > 0);
          const amount = Math.round((channel?.mixer.sidechain ?? SIDECHAIN_HELP) * 100) / 100;
          return [
            'In the code that knob is a **property**:',
            { code: `${channel?.id ?? 'bass'}.Sidechain = ${amount};` },
            'An object holds values, and a dot reaches them. Every knob here is a property, and the code only writes the ones you changed.',
          ];
        },
        show: 'code',
        goal: GOT_IT,
      },
    ],
    ending: [
      '**Music:** the bass plays the roots, the sidechain makes room for the kick. **Code:** properties are the settings of an object.',
    ],
  },
  {
    title: 'Write it yourself',
    music: 'a groove from nothing',
    code: 'writing your own line',
    startCode: [
      'var song = new Song(bpm: 110, key: "C major");',
      'var kick = song.Drum(Drums.Kick909, "x.....x...x.....");',
    ].join('\n'),
    steps: [
      {
        say: () => [
          'Time to type. In the Code tab press Edit, and write a new drum line at the end:',
          { code: 'var shaker = song.Drum(Drums.Shaker, "x.xxx.xxx.xxx.xx");' },
          'Then change the x and dots as you like.',
        ],
        show: 'code',
        goal: {
          kind: 'beat',
          isMet: ({ song, pattern }) =>
            hitCount(
              pattern,
              drumWith(song, (sound) => sound === 'shaker'),
            ) > 0,
        },
        help: ({ song, pattern }) => {
          const ready = ensureDrum(song, (sound) => sound === 'shaker', 'shaker');
          return edit(
            withHits(
              ready.song,
              pattern,
              ready.channel?.id,
              [0, 2, 3, 4, 6, 7, 8, 10, 11, 12, 14, 15],
            ),
          );
        },
      },
      {
        say: () => [
          'It is on the grid now. Add one more sound by code, any of these: `Drums.Conga` `Drums.Rimshot` `Drums.Tambourine` `Drums.Claves`. If a line is wrong, the red line under the code says how to fix it.',
        ],
        show: 'code',
        goal: {
          kind: 'beat',
          isMet: ({ song }) =>
            song.channels.filter((channel) => channel.kind === 'drum').length >= 3,
        },
        help: ({ song }) => edit(withSound(song, 'conga')),
      },
    ],
    ending: ['**Music:** percussion layers make a groove. **Code:** you wrote C# that made sound.'],
  },
  {
    title: 'Patterns and the song',
    music: 'parts of a song',
    code: 'objects in a list',
    steps: [
      {
        say: () => [
          'A song is parts in order. In the Song tab press **Duplicate** to copy this pattern, then change the copy a little (take the kick out, or add a fill).',
        ],
        show: 'song',
        goal: { kind: 'beat', isMet: ({ song }) => song.patterns.length >= 2 },
        help: ({ song, pattern }) => {
          const index = song.patterns.findIndex((each) => each.name === pattern.name);
          const copied = duplicatePattern(song, index);
          return edit(copied.status === 'added' ? copied.song : song);
        },
      },
      {
        say: ({ pattern }) => [
          `Add the patterns to the song with **Add ${pattern.name}** (it adds the one you are editing) until the song has at least **four** parts, then pick **Song** and press Play.`,
        ],
        show: 'song',
        goal: { kind: 'beat', isMet: ({ song }) => song.arrangement.length >= MIN_ARRANGEMENT },
        help: ({ song, pattern }) => {
          const missing = Math.max(0, MIN_ARRANGEMENT - song.arrangement.length);
          const arranged = Array.from({ length: missing }).reduce<Song>(
            (current) => appendToArrangement(current, pattern.name),
            song,
          );
          return edit(arranged);
        },
      },
      {
        say: ({ song }) => [
          'In the code each pattern is an **object** with a name, and the arrangement is a **list** of them:',
          {
            code: `song.Arrange(${song.arrangement.slice(0, MIN_ARRANGEMENT).join(', ') || 'main, part'});`,
          },
          'The same object can sit in the list many times: that is how a hook comes back.',
        ],
        show: 'code',
        goal: GOT_IT,
      },
    ],
    ending: [
      'That is all the lessons. You can make a beat, write it in code, and read it. Ask me anything, any time.',
    ],
  },
];
