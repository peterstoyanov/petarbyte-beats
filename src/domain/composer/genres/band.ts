import { FORMS } from '@/domain/composer/form';
import type { Genre } from '@/domain/composer/genre';

const HELD = 'X...............';

/**
 * Songs a band plays and music for the screen: pop with its pre-chorus and big chorus, disco on
 * octave bass and open hats, rock on power chords, jazz walking and swinging on the ride, and
 * cinematic music on strings, choir and pounding toms.
 */
export const BAND = {
  pop: {
    name: 'Pop',
    family: 'band',
    bpm: { min: 100, max: 124 },
    swing: { min: 0, max: 5 },
    scales: ['major'],
    intro: 'keys',
    forms: FORMS.song,
    progressions: {
      verse: [
        [0, 4, 5, 3],
        [5, 3, 0, 4],
        [0, 5, 3, 4],
      ],
      chorus: [
        [0, 4, 5, 3],
        [3, 0, 4, 5],
        [3, 4, 5, 0],
      ],
    },
    drums: {
      kick: {
        sound: 'kick909',
        verse: ['X.......X.......', 'X......xX.......', 'X...X...X...X...'],
        chorus: ['X...X...X...X...', 'X......xX.x.....'],
      },
      snare: { sound: 'clap', verse: ['....X.......X...'] },
      hat: { sound: 'hat909', verse: ['x.x.x.x.x.x.x.x.'], chorus: ['x.xxx.xxx.xxx.xx'] },
      openHat: { sound: 'openhat909', verse: ['......x.......x.'] },
      perc: { sound: 'tamb', verse: ['....x.......x...', 'x.x.x.x.x.x.x.x.'] },
      crash: 'crash',
      riser: 'sweep',
      fills: ['x.xx', 'xxxx'],
    },
    bass: {
      sounds: ['synthbass', 'sub'],
      rhythm: ['X.x.x.x.X.x.x.x.', 'X.....x.X.......', 'x.x.x.x.x.x.x.x.'],
      line: 'root',
      hold: 2,
    },
    chords: {
      sounds: ['piano', 'guitar', 'epiano'],
      verse: ['X.......X.......', 'X..x..x.X..x..x.'],
      chorus: ['X.x.x.x.X.x.x.x.', 'X..x..x...x.x...'],
      color: 'triad',
      hold: 6,
    },
    lead: {
      sounds: ['pluck', 'bell', 'supersaw', 'sawlead', 'flute'],
      verse: ['x.x.x...x.x.....', '..x.x.x.x...x...'],
      hook: ['x.x.x...x.x.x.x.', 'x..x..x.x.x.x...', 'X.x.x.x.X...x...'],
      hookShapes: ['sentence', 'riff'],
      hold: 3,
    },
    pad: { sounds: ['pad', 'strings'] },
    pump: 0.2,
  },
  disco: {
    name: 'Funk and disco',
    family: 'band',
    bpm: { min: 112, max: 124 },
    swing: { min: 0, max: 8 },
    scales: ['dorian', 'minor'],
    intro: 'drums',
    forms: FORMS.song,
    progressions: {
      verse: [
        [0, 3],
        [0, 6, 3, 3],
        [0, 4],
      ],
      chorus: [
        [3, 4, 0, 0],
        [0, 6, 3, 4],
        [2, 3, 0, 6],
      ],
    },
    drums: {
      kick: { sound: 'kick909', verse: ['X...X...X...X...'] },
      snare: { sound: 'snare909', verse: ['....X.......X...'], ghosts: 0.04 },
      clap: { sound: 'clap', verse: ['....X.......X...'] },
      hat: { sound: 'hat909', verse: ['x.x.x.x.x.x.x.x.'], chorus: ['xxxxxxxxxxxxxxxx'] },
      openHat: { sound: 'openhat909', verse: ['..x...x...x...x.'] },
      perc: { sound: 'tamb', verse: ['....x.......x...', 'x.x.x.x.x.x.x.x.'], isAlwaysOn: true },
      crash: 'crash',
      fills: ['xxxx', 'x.xx'],
    },
    bass: {
      sounds: ['synthbass', 'upright'],
      rhythm: ['x.x.x.x.x.x.x.x.'],
      line: 'octave',
      hold: 2,
    },
    chords: {
      sounds: ['guitar', 'eguitar', 'clav', 'piano'],
      verse: ['..x...x...x...x.', 'x..x..x...x..x..'],
      chorus: ['.x.x.x.x.x.x.x.x'],
      color: 'seventh',
      hold: 1,
    },
    lead: {
      sounds: ['brass', 'strings', 'sax'],
      verse: ['x.x.....x.x.x...', '..x.x.x...x.....'],
      hook: ['x.x.x...x.x.x...', 'X...x.x.X...x.x.'],
      hookShapes: ['riff', 'sentence'],
      hold: 3,
    },
    pad: { sounds: ['strings'] },
  },
  rock: {
    name: 'Rock',
    family: 'band',
    bpm: { min: 110, max: 140 },
    swing: { min: 0, max: 0 },
    scales: ['major', 'minor'],
    intro: 'drums',
    forms: FORMS.song,
    progressions: {
      verse: [
        [0, 3],
        [0, 4, 5, 3],
        [0, 5, 3, 4],
      ],
      chorus: [
        [3, 4, 0, 0],
        [0, 4, 5, 3],
        [5, 3, 0, 4],
      ],
      pre: [
        [3, 4],
        [5, 4],
      ],
      bridge: [
        [5, 3, 0, 4],
        [3, 4, 5, 5],
      ],
    },
    drums: {
      kick: {
        sound: 'kickhard',
        verse: ['X.......X.......', 'X.....x.X.......', 'X.......X.x.....'],
        chorus: ['X.....x.X.x.....', 'X...X...X...X...'],
      },
      snare: { sound: 'snare909', verse: ['....X.......X...'], ghosts: 0.03 },
      hat: { sound: 'hat909', verse: ['x.x.x.x.x.x.x.x.'] },
      perc: { sound: 'ride', verse: ['x...x...x...x...'], chorus: ['x.x.x.x.x.x.x.x.'] },
      crash: 'crash',
      fills: ['xxxx', 'x.xx', 'XXxx'],
    },
    bass: {
      sounds: ['synthbass', 'upright'],
      rhythm: ['x.x.x.x.x.x.x.x.'],
      line: 'root',
      hold: 2,
    },
    chords: {
      sounds: ['eguitar'],
      verse: ['X.......X.......', 'X..x..x.X.......'],
      chorus: ['x.x.x.x.x.x.x.x.', 'X.x.x.x.X.x.x.x.'],
      color: 'power',
      hold: 2,
    },
    lead: {
      sounds: ['eguitar', 'sawlead', 'organ'],
      verse: ['x...x.x...x.....', 'x.x.x.....x.x...'],
      hook: ['x.x.x...x.x.x...', 'X...x.x.X...x...'],
      hookShapes: ['sentence', 'riff'],
      hold: 4,
    },
  },
  jazz: {
    name: 'Jazz',
    family: 'band',
    bpm: { min: 120, max: 160 },
    swing: { min: 8, max: 18 },
    scales: ['major'],
    intro: 'keys',
    forms: FORMS.tune,
    progressions: {
      verse: [
        [1, 4, 0, 0],
        [0, 5, 1, 4],
        [1, 4, 0, 5, 1, 4, 0, 0],
      ],
      chorus: [
        [3, 3, 2, 5, 1, 4, 0, 0],
        [1, 4, 2, 5],
        [3, 2, 1, 4],
      ],
    },
    drums: {
      kick: { sound: 'kicklofi', verse: ['x.......x.......', '..........x.....'], ghosts: 0.02 },
      snare: { sound: 'snare909', verse: ['......x.......x.', '..........x.....'], ghosts: 0.05 },
      hat: { sound: 'hat808', verse: ['....x.......x...'] },
      perc: { sound: 'ride', verse: ['x...x..xx...x..x'], isAlwaysOn: true },
      fills: ['..xx', 'x.x.', '.x.x'],
    },
    bass: { sounds: ['upright'], rhythm: ['x...x...x...x...'], line: 'walk', hold: 4 },
    chords: {
      sounds: ['piano', 'epiano', 'guitar'],
      verse: ['X.....x.........', '...x......x.....', 'X.........x.....'],
      color: 'seventh',
      hold: 4,
    },
    lead: {
      sounds: ['sax', 'vibes', 'brass', 'flute', 'piano'],
      verse: ['x..x...xx..x....', 'x...x..x..x.....'],
      hook: ['x..xx..xx..x....', 'x..x..x.x..x...x'],
      hookShapes: ['sentence', 'period'],
      hold: 3,
    },
  },
  cinematic: {
    name: 'Cinematic',
    family: 'band',
    bpm: { min: 80, max: 100 },
    swing: { min: 0, max: 0 },
    scales: ['minor', 'harmonic minor'],
    intro: 'keys',
    forms: FORMS.song,
    progressions: {
      verse: [
        [0, 5],
        [0, 3, 5, 4],
        [0, 0, 5, 5],
      ],
      chorus: [
        [0, 5, 3, 4],
        [5, 3, 0, 4],
        [0, 3, 4, 4],
      ],
    },
    drums: {
      kick: { sound: 'kickhard', verse: ['X.......X.......', 'X.....x.X.......'] },
      snare: { sound: 'snare909', verse: ['........X.......', '....X.......X...'] },
      hat: { sound: 'shaker', verse: ['x.x.x.x.x.x.x.x.'] },
      perc: {
        sound: 'tomlo',
        verse: ['X..x..x.X..x..x.', 'X.xX.xX.X.xX.xX.'],
        chorus: ['X.xxX.xxX.xxX.xx'],
        isAlwaysOn: true,
      },
      crash: 'crash',
      riser: 'sweep',
      fills: ['XXXX', 'xxxx', 'X.XX'],
    },
    bass: { sounds: ['sub'], rhythm: [HELD], line: 'root', hold: 16 },
    chords: {
      sounds: ['strings'],
      verse: [HELD, 'X.......X.......'],
      color: 'triad',
      hold: 16,
    },
    lead: {
      sounds: ['brass', 'choir', 'flute', 'strings'],
      verse: ['x.......x...x...', 'x...x.x.x.......'],
      hook: ['x...x.x.x.......', 'X.......x.x.x...', 'x.x.x...x.......'],
      hookShapes: ['sentence', 'period'],
      hold: 6,
    },
    pad: { sounds: ['choir', 'pad'] },
    arp: { sounds: ['harp', 'piano', 'pluck'], rate: 2, order: 'upDown' },
  },
} as const satisfies Record<string, Genre>;
