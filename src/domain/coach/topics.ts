import { HISTORY_LIMIT } from '@/domain/editing/history';
import { NOTE_NAMES, type MidiNote } from '@/domain/music/notes';
import { parseKey, SCALES } from '@/domain/music/scales';
import type { Pattern, Song } from '@/domain/song/types';
import { DRUMS, INSTRUMENTS } from '@/domain/sounds/catalog';

import { BOOK_URL } from './bookLink';
import { action, hearEach, type CoachAction } from './coachCommands';
import type { CoachText } from './coachText';
import { LESSONS } from './lessons';

/** What an answer can tell about: the song and the pattern on screen. */
export type CoachContext = {
  readonly song: Song;
  readonly pattern: Pattern;
};

/** One thing the coach knows about: the words that ask for it, its answer and its buttons. */
export type Topic = {
  readonly keywords: readonly string[];
  readonly title: string;
  readonly answer: (context: CoachContext) => CoachText;
  readonly actions?: (context: CoachContext) => readonly CoachAction[];
};

const SECONDS_PER_MINUTE = 60;
const STEPS_PER_BEAT = 4;
const MIDDLE_C: MidiNote = 60;
const OCTAVE = 12;

/** How long a step lasts at a tempo, in seconds, as the coach works it out. */
export const stepSeconds = (bpm: number): string =>
  (SECONDS_PER_MINUTE / bpm / STEPS_PER_BEAT).toFixed(3);

const keyName = (song: Song): string => {
  const key = parseKey(song.key);
  return key === undefined ? song.key : `${NOTE_NAMES[key.root]} ${key.scale}`;
};

/** The song's scale from its root above middle C, ending on the root an octave up. */
const scaleNotes = (song: Song): MidiNote[] => {
  const key = parseKey(song.key) ?? { root: 0, scale: 'major' };
  const root = MIDDLE_C + key.root;
  return [...SCALES[key.scale].map((semitones) => root + semitones), root + OCTAVE];
};

/**
 * Everything the coach can answer, from the web studio's coach: time, drums, harmony, the mix,
 * styles, sounds, the code and the studio itself, in that order.
 */
export const TOPICS: readonly Topic[] = [
  // The beat and time
  {
    keywords: ['tempo', 'bpm', 'speed', 'fast', 'slow', 'beats per minute'],
    title: 'Tempo (BPM)',
    answer: ({ song }) => [
      `Tempo is how fast the song goes, in **beats per minute**. 70 to 90 feels relaxed (lo-fi, R&B), 120 to 128 makes people dance (house), 140 is trap and drill (felt at half speed). Yours is **${song.bpm} BPM**. In the code it is a named argument of the song:`,
      { code: `var song = new Song(bpm: ${song.bpm});` },
    ],
    actions: () => [
      action('Set 90 BPM', { kind: 'setTempo', bpm: 90 }),
      action('Set 140 BPM', { kind: 'setTempo', bpm: 140 }),
    ],
  },
  {
    keywords: ['step', 'sixteenth', '16th', 'grid', 'cell', 'square'],
    title: 'Steps',
    answer: ({ song }) => [
      `A step is one square of the grid: a **sixteenth note**. Four steps make a beat and sixteen make a bar. At ${song.bpm} BPM a step lasts 60 / ${song.bpm} / 4 = ${stepSeconds(song.bpm)} s. The code walks the steps with a loop, one step at a time.`,
    ],
    actions: () => [
      action('Go step by step', { kind: 'stepForward' }, true),
      action('Show me the grid', { kind: 'show', place: 'rack' }),
    ],
  },
  {
    keywords: ['bar', 'measure', 'bars', 'how long', 'length'],
    title: 'Bars',
    answer: ({ pattern }) => [
      `A bar (or measure) is 16 steps: four beats of four steps. Most songs are built from parts of 4 or 8 bars. This pattern is **${pattern.bars} bar${pattern.bars > 1 ? 's' : ''}** long. Change it in the Song tab, or in the code: \`var ${pattern.name} = song.Pattern(bars: 2);\``,
    ],
    actions: () => [action('Show me Bars', { kind: 'show', place: 'song' })],
  },
  {
    keywords: ['beat', 'count', 'counting', 'one e and a', '1 e and a', 'downbeat'],
    title: 'Counting a beat',
    answer: () => [
      'Musicians count a bar as **1 e and a, 2 e and a, 3 e and a, 4 e and a**: the numbers are the beats (steps 0, 4, 8 and 12) and "e and a" are the steps between them. "On the beat" means steps 0, 4, 8 and 12. Step by step lets you hear every step on its own.',
    ],
    actions: () => [action('Count with me', { kind: 'stepForward' }, true)],
  },
  {
    keywords: ['swing', 'groove', 'shuffle', 'loose', 'human', 'late'],
    title: 'Swing',
    answer: ({ song }) => [
      `Swing pushes every second step a little late, so the beat feels loose and human instead of a machine. Hip-hop and lo-fi use 20 to 40%. Yours is ${song.swing}%. In the code: \`var song = new Song(bpm: ${song.bpm}, swing: 30);\``,
    ],
    actions: () => [
      action('Set swing to 30%', { kind: 'setSwing', swing: 30 }),
      action('No swing', { kind: 'setSwing', swing: 0 }),
    ],
  },
  {
    keywords: ['pattern', 'patterns', 'part', 'clone', 'duplicate'],
    title: 'Patterns',
    answer: () => [
      'A pattern is a few bars of hits and notes, like a part of a song: intro, verse, hook. You edit one pattern at a time, the one picked above the views. **Duplicate** copies it, so you can change the copy into a variation. In the code a pattern is an object you make and then fill:',
      { code: 'var hook = song.Pattern(bars: 4);\nhook.Hits(kick, "x...x...x...x...");' },
    ],
    actions: () => [action('Show me the patterns', { kind: 'show', place: 'song' })],
  },
  {
    keywords: [
      'arrangement',
      'song mode',
      'arrange',
      'playlist',
      'structure',
      'order',
      'intro',
      'verse',
      'chorus',
      'hook',
    ],
    title: 'The arrangement',
    answer: () => [
      'The arrangement is the order the patterns play in: the whole song. A typical one: intro, verse, hook, verse, hook, break, hook, outro. Tap the tempo beside Play: **Play the song** plays it all, **Loop the pattern** loops only the pattern you edit. In the code it is one call that takes the patterns as a list:',
      { code: 'song.Arrange(intro, verse, hook, verse, hook, outro);' },
    ],
    actions: () => [action('Show me the song', { kind: 'show', place: 'song' })],
  },
  // Drums
  {
    keywords: ['kick', 'bass drum', 'boom', 'four on the floor'],
    title: 'The kick',
    answer: () => [
      'The kick is the low "boom" of the drum kit, the heartbeat of the song. **Four on the floor** (a kick on every beat: steps 0, 4, 8 and 12) is house and techno. Hip-hop and trap put it in fewer, syncopated places. In the code a drum is a string, one character per step:',
      { code: 'var kick = song.Drum(Drums.Kick909, "x...x...x...x...");' },
    ],
    actions: () => [
      action('Add a 909 kick', { kind: 'addChannel', sound: 'kick909' }),
      action('Add an 808 kick', { kind: 'addChannel', sound: 'kick808' }),
    ],
  },
  {
    keywords: ['snare', 'clap', 'backbeat', '2 and 4', 'two and four'],
    title: 'Snare and clap',
    answer: () => [
      'The snare (or a clap) makes the **backbeat**: beats 2 and 4, which are steps 4 and 12. Almost every pop, rock and hip-hop song has it. In trap the snare comes on beat 3 (step 8), which makes the half-time feel.',
      { code: 'var clap = song.Drum(Drums.Clap, "....x.......x...");' },
    ],
    actions: () => [
      action('Add a clap', { kind: 'addChannel', sound: 'clap' }),
      action('Add a snare', { kind: 'addChannel', sound: 'snare909' }),
    ],
  },
  {
    keywords: [
      'hat',
      'hihat',
      'hi-hat',
      'hi hat',
      'hats',
      'open hat',
      'closed hat',
      'roll',
      'rolls',
    ],
    title: 'Hi-hats',
    answer: () => [
      'Hi-hats keep time between the kick and the snare. Closed hats are a short "ts", open hats ring "tssss" (a closed hat cuts an open one short, like on a real kit). Eighth notes are every second step; trap uses fast **rolls** of sixteenths and triplets.',
      { code: 'var hat = song.Drum(Drums.Hat808, "x.x.x.x.x.x.x.x.");' },
    ],
    actions: () => [
      action('Add a hat', { kind: 'addChannel', sound: 'hat808' }),
      action('Add an open hat', { kind: 'addChannel', sound: 'openhat909' }),
    ],
  },
  {
    keywords: ['808', 'trap bass', 'sub', 'subbass', 'low end'],
    title: 'The 808',
    answer: () => [
      'The 808 is the drum machine Roland made in 1980. Its long, deep kick became a bass of its own: the **808 bass** of trap and drill, a sine wave that slides down. Here there are both: `Drums.Kick808` and `Instruments.Bass808`. Keep the 808 and the kick from fighting: give the 808 notes where the kick hits, or sidechain it.',
    ],
    actions: () => [action('Add an 808 bass', { kind: 'addChannel', sound: 'bass808' })],
  },
  {
    keywords: [
      'percussion',
      'conga',
      'bongo',
      'shaker',
      'tambourine',
      'cowbell',
      'claves',
      'triangle',
      'wood block',
    ],
    title: 'Percussion',
    answer: () => [
      'Percussion adds movement on top of the kit: shakers and tambourines on the offbeats, congas and bongos for Latin and Afrobeats, claves, cowbell and wood block for accents. Try a shaker on every "and" (steps 2, 6, 10 and 14).',
    ],
    actions: () => [
      action('Add a shaker', { kind: 'addChannel', sound: 'shaker' }),
      action('Add congas', { kind: 'addChannel', sound: 'conga' }),
      action('Add a tambourine', { kind: 'addChannel', sound: 'tamb' }),
    ],
  },
  {
    keywords: ['loud', 'accent', 'velocity', 'soft', 'quiet', 'dynamics', 'capital x'],
    title: 'Loud and soft (velocity)',
    answer: () => [
      'Velocity is how hard a key or a pad is hit: from 0.05 (a whisper) to 1 (full). In a drum string a capital **X** is a loud hit and a small x a normal one. For notes it is the last argument:',
      { code: 'piano.Play(0, 4, "C4", velocity: 0.5);' },
      'Long-press a step for a loud hit; drag the stalks under the piano roll for notes.',
    ],
  },
  // Notes and harmony
  {
    keywords: ['note', 'notes', 'pitch', 'octave', 'c4', 'middle c', 'letter'],
    title: 'Notes and octaves',
    answer: () => [
      'A note has a letter (C D E F G A B), maybe a sharp # or a flat b, and an octave number: **C4** is middle C, C5 is one octave higher. Twelve semitones make an octave. The black keys are the sharps and flats. In the code notes are text: `piano.Play(0, 4, "C4");`',
    ],
    actions: () => [action('Hear C4, C5, C6', hearEach([60, 72, 84], 0.35))],
  },
  {
    keywords: ['sharp', 'flat', 'c#', 'c sharp', 'why c#', 'black key'],
    title: 'Sharps, flats and C#',
    answer: () => [
      'A sharp (#) raises a note by one semitone: C# is the black key right after C. A flat (b) lowers it: Db is the same key. The language C# took its name from this sign. Funny detail: in the code "C#4" is a note, and the language is C# too.',
    ],
    actions: () => [action('Hear C then C#', hearEach([60, 61], 0.5))],
  },
  {
    keywords: ['chord', 'chords', 'triad', 'harmony', 'three notes'],
    title: 'Chords',
    answer: () => [
      'A chord is three or more notes at once. A **major** chord sounds bright (root, +4, +7 semitones: C E G), a **minor** one sad (root, +3, +7: A C E). In the code a chord is just more notes in the same string:',
      { code: 'piano.Play(0, 8, "A3 C4 E4");   // A minor' },
      'In the piano roll pick Draw: Chord in key, and one tap lays the whole chord down.',
    ],
    actions: () => [
      action('Hear C major', { kind: 'hear', chords: [[60, 64, 67]], gapSeconds: 0.8 }),
      action('Hear A minor', { kind: 'hear', chords: [[57, 60, 64]], gapSeconds: 0.8 }),
      action('Show me the chord tool', { kind: 'show', place: 'roll' }),
    ],
  },
  {
    keywords: ['progression', 'chord progression', 'four chords', 'which chords'],
    title: 'Chord progressions',
    answer: ({ song }) => [
      `A progression is chords in a row, usually one per bar. Famous ones: **I V vi IV** (pop: C G Am F), **vi IV I V** (the same, started on the minor), **i VI III VII** (moody: Am F C G), and **ii V I** (jazz). You are in ${keyName(song)}: with Draw set to Chord in key, every chord you tap fits the key.`,
    ],
    actions: () => [
      action('Hear C G Am F', {
        kind: 'hear',
        chords: [
          [60, 64, 67],
          [55, 59, 62],
          [57, 60, 64],
          [53, 57, 60],
        ],
        gapSeconds: 0.7,
      }),
    ],
  },
  {
    keywords: ['scale', 'key', 'major', 'minor', 'which notes', 'in key', 'out of key'],
    title: 'Keys and scales',
    answer: ({ song }) => [
      `A key is the home note and a scale is the set of notes that belong. Your song is in **${song.key}**. Minor sounds darker, major brighter; pentatonic has only 5 notes, so it is hard to play a wrong one. The piano roll lights the notes of the key, and chords drawn in key stay in it.`,
      { code: `var song = new Song(bpm: ${song.bpm}, key: "A minor");` },
    ],
    actions: ({ song }) => [
      action('Hear the scale', hearEach(scaleNotes(song), 0.25)),
      action('Show me the key', { kind: 'show', place: 'song' }),
    ],
  },
  {
    keywords: ['arpeggio', 'arp', 'broken chord'],
    title: 'Arpeggios',
    answer: () => [
      "An arpeggio plays the notes of a chord one after another instead of together: A C E A C E. Synthwave and trance live on them. Draw the chord's notes on steps one after another, each one or two steps long.",
    ],
    actions: () => [action('Hear one', hearEach([57, 60, 64, 69, 64, 60], 0.18))],
  },
  {
    keywords: ['melody', 'tune', 'lead', 'topline', 'write a melody'],
    title: 'Writing a melody',
    answer: () => [
      'A good melody is short, repeats, and changes a little the second time. Tips: stay in the key, move mostly by small steps with a few jumps, leave space (rests are part of it), and end phrases on a note of the chord under them. Try a bell, a pluck or a flute for the lead.',
    ],
    actions: () => [
      action('Add a bell', { kind: 'addChannel', sound: 'bell' }),
      action('Add a flute', { kind: 'addChannel', sound: 'flute' }),
    ],
  },
  {
    keywords: ['bass line', 'bassline', 'bass'],
    title: 'Bass lines',
    answer: () => [
      'The bass plays the root of each chord, low: if the chord is A minor, the bass plays A1 or A2. Simple and locked to the kick is best. Then add a few passing notes between chords. Sidechain the bass so the kick cuts through.',
    ],
    actions: () => [
      action('Add a sub bass', { kind: 'addChannel', sound: 'sub' }),
      action('Add an upright bass', { kind: 'addChannel', sound: 'upright' }),
    ],
  },
  // The mix
  {
    keywords: ['sidechain', 'pump', 'pumping', 'duck', 'ducking'],
    title: 'Sidechain',
    answer: () => [
      'Sidechain makes a channel dip every time the kick hits, then swell back: the pumping sound of house and EDM, and the way to keep a bass from covering the kick. It is a property of the channel:',
      { code: 'bass.Sidechain = 0.7;' },
    ],
    actions: () => [action('Show me the mixer', { kind: 'show', place: 'mixer' })],
  },
  {
    keywords: ['reverb', 'room', 'space', 'echo', 'hall'],
    title: 'Reverb',
    answer: () => [
      'Reverb is the sound of a room: the tail that rings after a note. A little makes things sound real, a lot makes them far away and dreamy. Each channel sends some to one shared reverb.',
      { code: 'pad.Reverb = 0.4;' },
    ],
    actions: () => [action('Show me the mixer', { kind: 'show', place: 'mixer' })],
  },
  {
    keywords: ['delay', 'echoes', 'repeat'],
    title: 'Delay',
    answer: () => [
      'Delay repeats the sound in time with the beat (here a dotted eighth: three steps later), each repeat softer. Great on plucks, bells and claps.',
      { code: 'bell.Delay = 0.3;' },
    ],
  },
  {
    keywords: ['filter', 'cutoff', 'resonance', 'dark', 'muffled', 'bright', 'squelch'],
    title: 'Filter: cutoff and resonance',
    answer: () => [
      'The cutoff removes the high frequencies above it: turned down, the sound gets dark and muffled, like music through a wall. Resonance adds a whistle right at the cutoff. Sweep the cutoff of a 303 and you have acid.',
      { code: 'acid.Cutoff = 0.4;\nacid.Resonance = 0.6;' },
    ],
  },
  {
    keywords: ['pan', 'left', 'right', 'stereo', 'wide'],
    title: 'Pan',
    answer: () => [
      'Pan puts a channel left or right: -1 is left, 1 is right, 0 the middle. Keep the kick, the snare and the bass in the middle; spread hats, percussion and pads to the sides for a wide mix.',
      { code: 'shaker.Pan = -0.4;' },
    ],
  },
  {
    keywords: ['mixer', 'volume', 'level', 'balance', 'too loud', 'mix'],
    title: 'The mixer',
    answer: () => [
      'The mixer has a strip per channel: volume, pan, mute (M), solo (S) and a level meter. Start with the kick and bass, then bring the rest in under them. If the master meter turns red, everything is too loud: pull the volumes down rather than up.',
    ],
    actions: () => [action('Open the mixer', { kind: 'show', place: 'mixer' }, true)],
  },
  {
    keywords: ['mute', 'solo', 'silence', 'only one'],
    title: 'Mute and solo',
    answer: () => [
      'Mute silences a channel: tap its light in the Beat tab, or M in the mixer. Solo plays only the soloed channels: long-press the light, or S. In the code they are true or false: `hat.Mute = true;`',
    ],
  },
  // Styles
  {
    keywords: ['trap', 'trap beat', 'how to make trap'],
    title: 'A trap beat',
    answer: () => [
      'Trap: 130 to 150 BPM felt at half speed. Kick on step 0 and a few syncopated places, snare or clap on step 8 of every bar, fast hi-hats with rolls, a long 808 bass that follows the kick, and a dark bell or piano melody in minor. Open **Neon Rooftop** to see a whole one.',
    ],
    actions: () => [
      action('Open Neon Rooftop', { kind: 'openSong', presetId: 'neon-rooftop' }, true),
    ],
  },
  {
    keywords: ['house', 'techno', 'edm', 'dance', 'club'],
    title: 'House and techno',
    answer: () => [
      'House: 120 to 128 BPM, a kick on every beat, a clap on 2 and 4, an open hat on every "and" (steps 2, 6, 10 and 14), piano or organ stabs and a bass that is sidechained to the kick. Techno is darker and harder: try the Hard Kick and a 303.',
    ],
    actions: () => [
      action('Open Warehouse', { kind: 'openSong', presetId: 'warehouse' }, true),
      action('Open Acid Rain', { kind: 'openSong', presetId: 'acid-rain' }),
    ],
  },
  {
    keywords: ['lofi', 'lo-fi', 'chill', 'study'],
    title: 'Lo-fi',
    answer: () => [
      'Lo-fi hip-hop: 70 to 90 BPM, lots of swing (25 to 40%), a soft kick and snare, jazzy 7th chords on an electric piano, and a little reverb. The magic is in the swing and the 7th chords.',
    ],
    actions: () => [
      action('Open Late Night Study', { kind: 'openSong', presetId: 'late-night-study' }, true),
    ],
  },
  {
    keywords: ['boom bap', 'hip hop', 'hiphop', 'rap', '90s'],
    title: 'Boom bap',
    answer: () => [
      'Boom bap is 90s hip-hop: 85 to 95 BPM with swing, a punchy kick ("boom") and a hard snare ("bap") on 2 and 4, and a looped sample, here a Rhodes.',
    ],
    actions: () => [action('Open Old School', { kind: 'openSong', presetId: 'old-school' }, true)],
  },
  {
    keywords: ['drill', 'uk drill'],
    title: 'Drill',
    answer: () => [
      'Drill: about 140 BPM, a snare on step 8 and a few late ones, hi-hats in triplet patterns, and an 808 that slides between notes under a cold piano or strings.',
    ],
    actions: () => [
      action('Open Gray Streets', { kind: 'openSong', presetId: 'gray-streets' }, true),
    ],
  },
  {
    keywords: ['afrobeats', 'afro', 'amapiano', 'dancehall'],
    title: 'Afrobeats',
    answer: () => [
      'Afrobeats: 100 to 110 BPM, a kick that skips (steps 0, 7 and 10), congas, a shaker on every step, a rim on the offbeat and a singing pluck or guitar.',
    ],
    actions: () => [action('Open Afro Sun', { kind: 'openSong', presetId: 'afro-sun' }, true)],
  },
  {
    keywords: ['synthwave', 'retro', '80s', 'outrun'],
    title: 'Synthwave',
    answer: () => [
      'Synthwave is the 80s again: 100 to 110 BPM, gated drums, a running arpeggio, a wide super saw or pad, and a bass on every eighth note.',
    ],
    actions: () => [action('Open Highway 86', { kind: 'openSong', presetId: 'highway-86' }, true)],
  },
  {
    keywords: ['chiptune', '8-bit', '8 bit', 'game music', 'video game'],
    title: 'Chiptune',
    answer: () => [
      'Chiptune is the music of old game consoles: square waves, fast arpeggios and simple drums. The 8-bit Lead is a square wave with a late vibrato, like the NES.',
    ],
    actions: () => [
      action('Open Pixel Quest', { kind: 'openSong', presetId: 'pixel-quest' }, true),
    ],
  },
  {
    keywords: ['dubstep', 'wobble'],
    title: 'Wobble bass',
    answer: () => [
      'The wobble bass of dubstep is a filter that opens and shuts on every eighth note, in time with the tempo. Try Wobble Bass at 140 BPM on long notes.',
    ],
    actions: () => [action('Add a wobble bass', { kind: 'addChannel', sound: 'wobble' })],
  },
  {
    keywords: ['classical', 'piano piece', 'beethoven', 'bach', 'fur elise'],
    title: 'Classical piano',
    answer: () => [
      'Classical pieces are here too, written out note for note for two hands: the right hand and the left hand are two channels, and every note is a line of code. Open one and play it in Song mode.',
    ],
    actions: () => [action('Open Für Elise', { kind: 'openSong', presetId: 'fur-elise' }, true)],
  },
  // Sounds
  {
    keywords: [
      'instruments',
      'sounds',
      'what sounds',
      'which instruments',
      'guitar',
      'flute',
      'choir',
      'strings',
      'brass',
    ],
    title: 'The sounds',
    answer: () => [
      `There are ${Object.keys(DRUMS).length} drums and ${Object.keys(INSTRUMENTS).length} instruments: keys and mallets (grand piano, electric piano, organ, marimba, vibraphone, music box), guitars (nylon, electric, harp, kalimba), synths (super saw, saw lead, pad, strings, pluck, 8-bit), winds and voices (flute, brass, sax, choir) and basses (808, sub, 303, reese, upright, wobble). Add channel under the beat lists them all, and ▶ beside each lets you hear it first.`,
    ],
    actions: () => [action('Show me the beat', { kind: 'show', place: 'rack' })],
  },
  {
    keywords: ['synth', 'synthesizer', 'how are sounds made', 'synthesis', 'oscillator', 'wave'],
    title: 'How the sounds are made',
    answer: () => [
      'Every sound here except the grand piano is made from math, with the Web Audio API: oscillators (sine, square, saw), filters, envelopes and noise. The guitar and the harp use the Karplus-Strong trick: a burst of noise goes round a loop one wave long and loses its brightness, the way a real string does. The piano is real recordings of a Yamaha grand.',
    ],
  },
  {
    keywords: ['envelope', 'attack', 'release', 'adsr', 'decay'],
    title: 'Envelopes',
    answer: () => [
      'An envelope shapes a note over time: attack (how fast it starts), decay, sustain (the level while held) and release (how long it rings after). Pads have a slow attack, plucks no sustain. Release is a property of an instrument:',
      { code: 'pad.Release = 2;' },
    ],
  },
  // The code
  {
    keywords: ['variable', 'var', 'name', 'names'],
    title: 'Variables',
    answer: () => [
      'A variable is a name for a thing, so you can use the thing later by its name. `var kick = song.Drum(Drums.Kick808);` makes a drum and calls it kick; then `kick.Volume = 0.8;` changes that same drum. C# writes var before a new variable.',
    ],
  },
  {
    keywords: ['string', 'text', 'quotes', 'characters'],
    title: 'Strings',
    answer: () => [
      'A string is text in quotes. Here strings hold drum patterns ("x...x...") and notes ("C4 E4 G4"). Each character of a drum string is one step: you can read the rhythm with your eyes, and change it by typing.',
    ],
  },
  {
    keywords: ['number', 'int', 'double', 'float', 'decimal'],
    title: 'Numbers',
    answer: ({ song }) => [
      `Numbers are written without quotes: whole numbers (int) like ${song.bpm} and decimals (double) like 0.75. Steps and lengths are whole numbers; volume, reverb and velocity go from 0 to 1.`,
    ],
  },
  {
    keywords: ['method', 'function', 'call', 'arguments', 'parameters', 'parentheses', 'brackets'],
    title: 'Methods and arguments',
    answer: () => [
      'A method is something an object can do. You call it with a dot and parentheses, and give it arguments: `piano.Play(0, 8, "A3 C4 E4");` asks the piano to play, starting at step 0, for 8 steps, these notes. The order of the arguments matters.',
    ],
  },
  {
    keywords: ['named argument', 'named arguments', 'bpm:', 'keyword argument'],
    title: 'Named arguments',
    answer: () => [
      'A named argument says which parameter a value is for, so the order stops mattering and the code reads like a sentence: `var song = new Song(bpm: 120, swing: 30);`',
    ],
  },
  {
    keywords: ['object', 'new', 'class', 'instance', 'song object'],
    title: 'Objects and classes',
    answer: () => [
      'A class is a blueprint, an object is a thing built from it. Song is a class; `var song = new Song(bpm: 120);` builds one song object. song.Drum(...) builds Channel objects and song.Pattern(...) builds Pattern objects. Each object has its own data (properties) and things it can do (methods).',
    ],
  },
  {
    keywords: ['property', 'properties', 'setting', 'settings', 'dot'],
    title: 'Properties',
    answer: () => [
      'A property is a value an object holds, read and changed with a dot: `bass.Sidechain = 0.6;` Every knob in the mixer is a property of a channel, and the code writes only the ones you changed.',
    ],
  },
  {
    keywords: ['enum', 'drums.', 'instruments.', 'list of sounds'],
    title: 'Enums',
    answer: () => [
      'An enum is a fixed list of names. `Drums.Kick808` picks one item from the list of drums, so a typo is caught at once instead of playing silence.',
    ],
  },
  {
    keywords: ['loop', 'for', 'foreach', 'repeat', 'iteration'],
    title: 'Loops',
    answer: () => [
      'A loop runs the same code again and again. Playing a beat is one loop: for every step, hit the drums that have an x there, start the notes that begin there, wait one step, and go on. Step by step plays that loop one step at a time.',
    ],
    actions: () => [action('Watch the loop', { kind: 'stepForward' }, true)],
  },
  {
    keywords: ['if', 'condition', 'boolean', 'true', 'false'],
    title: 'Conditions',
    answer: () => [
      "An if runs code only when something is true. Inside the player: if the drum's pattern has an x at this step, hit it. Mute and Solo are booleans: true or false.",
    ],
  },
  {
    keywords: ['list', 'array', 'collection', 'arrange list'],
    title: 'Lists',
    answer: () => [
      'A list holds many things in order. The arrangement is a list of patterns, a chord is a list of notes, a drum string is a list of steps. The loop goes through a list one item at a time.',
    ],
  },
  {
    keywords: ['comment', 'comments', '//'],
    title: 'Comments',
    answer: () => [
      'A comment is a note for people: the computer skips it. It starts with //. Write why, not what.',
    ],
  },
  {
    keywords: ['error', 'red', 'wrong', 'mistake', 'not working', 'broken', 'line'],
    title: 'When the code shows an error',
    answer: () => [
      'The red line under the code says which line is wrong and how to write it. The studio keeps the last beat that worked, so nothing is lost, and Discard goes back to it. Undo works too.',
    ],
    actions: () => [action('Show me the code', { kind: 'show', place: 'code' })],
  },
  // The studio
  {
    keywords: ['add', 'add channel', 'new sound', 'new instrument', 'add drum'],
    title: 'Adding a sound',
    answer: () => [
      'Press **Add channel** under the beat. Drums get a row of steps; instruments get notes in the piano roll. You can also just type it in the code:',
      { code: 'var conga = song.Drum(Drums.Conga, "..x...x...x.x...");' },
    ],
    actions: () => [action('Show me', { kind: 'show', place: 'rack' })],
  },
  {
    keywords: [
      'draw',
      'piano roll',
      'draw notes',
      'how to add notes',
      'longer note',
      'delete note',
      'remove note',
    ],
    title: 'The piano roll',
    answer: () => [
      'Pick an instrument channel in the Notes tab. On a phone the notes of the key stand in columns and time runs down: tap a step to add a note, tap it again to remove it, hold a step below a note to make it end there, and play the keys at the bottom. Roll, in the tools, is the classic piano roll: drag a note to move it, drag its right edge to make it longer, and set how loud each note is in the velocity lane under it. Draw: Chord in key lays down a whole chord in either.',
    ],
    actions: () => [action('Open the piano roll', { kind: 'show', place: 'roll' }, true)],
  },
  {
    keywords: ['record', 'play live', 'live'],
    title: 'Playing live',
    answer: () => [
      "Press record (●), then Play, and tap a drum's name in the Beat tab or the keys in Notes: what you play is written into the pattern, on the nearest step. A whole take undoes as one.",
    ],
  },
  {
    keywords: ['export', 'midi', 'wav', 'fl studio', 'ableton', 'download', 'save', 'share'],
    title: 'Taking it out',
    answer: () => [
      '**WAV** shares the mixed sound. **MIDI** shares every channel as a track for FL Studio, Ableton, Logic or any DAW. **Copy link** copies a link to the web studio with the whole beat inside it. They are in the Song tab, under Share. Your beat is also kept on this phone.',
    ],
    actions: () => [action('Show me', { kind: 'show', place: 'song' })],
  },
  {
    keywords: ['undo', 'redo', 'back'],
    title: 'Undo',
    answer: () => [
      `Undo and Redo sit next to Play. They remember the last ${HISTORY_LIMIT} changes, from the grid and from the code.`,
    ],
  },
  {
    keywords: ['step by step', 'one step', 'explain', 'what happens'],
    title: 'Step by step',
    answer: () => [
      'Tap the tempo beside Play for the two step buttons, which play one step at a time: the step on its own, so you hear which drums hit and which notes start on it.',
    ],
    actions: () => [action('Try it', { kind: 'stepForward' }, true)],
  },
  {
    keywords: ['lesson', 'lessons', 'learn', 'teach', 'tutorial', 'course', 'beginner', 'start'],
    title: 'Lessons',
    answer: () => [
      `There are ${LESSONS.length} short lessons. Each one teaches one thing about music and one thing about code, together, and checks your beat as you go. Start with the first, or pick any under Lessons.`,
    ],
    actions: () => [action('Start lesson 1', { kind: 'startLesson', lesson: 0 }, true)],
  },
  {
    keywords: ['book', 'guide', 'read', 'theory', 'learn more', 'explain more', 'music theory'],
    title: 'The book',
    answer: () => [
      '**Make music with code** is a free guide on pstoyanov.net: notes as numbers, rhythm as strings, scales and chords as lists, progressions in loops, then how the sound itself is made, a scheduler that keeps time and a guitar string in 15 lines. Every idea can be tried here.',
    ],
    actions: () => [action('Open the book', { kind: 'openLink', url: BOOK_URL }, true)],
  },
  {
    keywords: ['who', 'made', 'petar', 'author', 'about'],
    title: 'Who made this',
    answer: () => [
      'PetarByte Beats is made by Petar Stoyanov, a .NET developer, as part of PetarByte Studio. Every sound is synthesized except the grand piano (Salamander Grand Piano, CC BY 3.0).',
    ],
  },
];
