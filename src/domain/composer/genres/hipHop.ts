import { FORMS } from '@/domain/composer/form';
import type { Genre } from '@/domain/composer/genre';

/** A chord held through the bar. */
const HELD = 'X...............';

/**
 * Hip hop and R&B. Boom bap swings at 90 on a dusty kick; trap, drill and phonk run at 140 with
 * the snare on the third beat, long 808s and fast hats; lo-fi and neo-soul lean back on soft
 * drums and jazz chords.
 */
export const HIP_HOP = {
  boomBap: {
    name: 'Boom bap',
    family: 'hipHop',
    bpm: { min: 84, max: 96 },
    swing: { min: 18, max: 30 },
    scales: ['minor', 'dorian'],
    intro: 'keys',
    forms: FORMS.rap,
    progressions: {
      verse: [
        [0, 3],
        [0, 6, 3, 3],
        [0, 4],
      ],
      chorus: [
        [3, 4, 0, 0],
        [0, 6, 3, 4],
        [2, 3, 0, 0],
      ],
    },
    drums: {
      kick: {
        sound: 'kicklofi',
        verse: ['X.....x...X.....', 'X......xx.X.....', 'X.....x.x.....x.', 'X..x......X..x..'],
        ghosts: 0.03,
      },
      snare: {
        sound: 'snare909',
        verse: ['....X.......X...', '....X.......X..x', '....X..x....X...'],
        ghosts: 0.04,
      },
      hat: {
        sound: 'hat808',
        verse: ['x.x.x.x.x.x.x.x.', 'x.xxx.x.x.xxx.x.'],
        chorus: ['x.x.x.x.x.x.xxx.', 'xxx.x.xxx.x.x.x.'],
        ghosts: 0.06,
      },
      openHat: { sound: 'openhat808', verse: ['..............x.'] },
      perc: { sound: 'tamb', verse: ['....x.......x...'] },
      crash: 'crash',
      fills: ['x.xx', '.xxx', 'X.x.'],
    },
    bass: { sounds: ['upright', 'sub'], rhythm: 'kick', line: 'root', hold: 6 },
    chords: {
      sounds: ['piano', 'epiano', 'vibes'],
      verse: ['X.........x.....', 'X.......x.......', HELD],
      chorus: ['X.....x...X.....', HELD],
      color: 'seventh',
      hold: 10,
    },
    lead: {
      sounds: ['epiano', 'vibes', 'flute', 'sax'],
      verse: ['x..x..x.....x...', '..x.x.x...x.....', 'x.....x.x.......'],
      hook: ['x.x...x.x.x.....', 'x..x..x...x.x...', 'X...x.x.X...x...'],
      hookShapes: ['sentence', 'riff'],
      hold: 3,
    },
  },
  trap: {
    name: 'Trap',
    family: 'hipHop',
    bpm: { min: 130, max: 150 },
    swing: { min: 0, max: 4 },
    scales: ['minor', 'harmonic minor'],
    intro: 'keys',
    forms: FORMS.rap,
    progressions: {
      verse: [
        [0, 5],
        [0, 3],
        [0, 0, 5, 4],
      ],
      chorus: [
        [0, 5, 3, 4],
        [5, 3, 0, 4],
        [0, 3, 5, 4],
      ],
    },
    drums: {
      kick: {
        sound: 'kick808',
        verse: ['X......X..X.....', 'X.....X...X..x..', 'X..X......X.....', 'X.......X.X...x.'],
        ghosts: 0.02,
      },
      snare: {
        sound: 'snare808',
        verse: ['........X.......'],
        chorus: ['........X.......', '........X......x'],
      },
      clap: { sound: 'clap', verse: ['........X.......'] },
      hat: {
        sound: 'hat808',
        verse: ['x.x.x.x.x.x.x.x.', 'x.x.x.xxx.x.x.x.', 'x.x.x.x.x.x.xxxx'],
        chorus: ['xxx.x.x.xxx.x.x.', 'x.x.xxxxx.x.x.x.', 'x.xxx.x.x.x.XxXx'],
        ghosts: 0.08,
      },
      openHat: { sound: 'openhat808', verse: ['......x.......x.', '..............x.'] },
      crash: 'crash',
      fills: ['xxxx', 'XxXx', 'x.xx'],
    },
    bass: { sounds: ['bass808'], rhythm: 'kick', line: 'root', hold: 12, leaps: 0.3 },
    chords: { sounds: ['pad', 'strings', 'choir'], verse: [HELD], color: 'triad', hold: 16 },
    lead: {
      sounds: ['bell', 'pluck', 'piano', 'flute'],
      verse: ['x..x..x...x.x...', 'x...x..x..x..x..'],
      hook: ['x.x...x.x...x...', 'x..x..x.x..x..x.', 'x..x..x...x.x...'],
      hookShapes: ['riff'],
      hold: 3,
    },
  },
  drill: {
    name: 'Drill',
    family: 'hipHop',
    bpm: { min: 138, max: 145 },
    swing: { min: 0, max: 3 },
    scales: ['minor', 'harmonic minor'],
    intro: 'keys',
    forms: FORMS.rap,
    progressions: {
      verse: [
        [0, 5],
        [0, 3, 5, 4],
        [0, 0, 5, 5],
      ],
      chorus: [
        [0, 5, 3, 4],
        [5, 4, 0, 0],
        [0, 3, 4, 4],
      ],
    },
    drums: {
      kick: {
        sound: 'kick808',
        verse: ['X.....X.....x...', 'X..x......X..x..', 'X.....x...X...x.'],
        ghosts: 0.02,
      },
      snare: {
        sound: 'snare808',
        verse: ['........X.......', '........X..x....', '........X.....x.'],
      },
      clap: { sound: 'clap', verse: ['........X.......'] },
      hat: {
        sound: 'hat808',
        verse: ['x..x..x.x..x..x.', 'x..x..x..x..x.x.', 'x..x..xxx..x..x.'],
        chorus: ['x..x..x.x.xxx.x.', 'x..x..xxx..x.xxx'],
        ghosts: 0.04,
      },
      crash: 'crash',
      fills: ['x.xx', 'xxx.'],
    },
    bass: { sounds: ['bass808'], rhythm: 'kick', line: 'root', hold: 10, leaps: 0.35 },
    chords: {
      sounds: ['strings', 'choir', 'piano'],
      verse: [HELD, 'X.......X.......'],
      color: 'triad',
      hold: 16,
    },
    lead: {
      sounds: ['piano', 'bell', 'strings'],
      verse: ['x.x.....x.x.x...', 'x..x..x.....x...'],
      hook: ['x.x.x...x.x.x...', 'x..x..x.x..x....'],
      hookShapes: ['riff', 'sentence'],
      hold: 3,
    },
  },
  lofi: {
    name: 'Lo-fi',
    family: 'hipHop',
    bpm: { min: 70, max: 86 },
    swing: { min: 28, max: 45 },
    scales: ['major'],
    intro: 'keys',
    forms: [
      ['intro', 'verse', 'chorus', 'verse', 'chorus', 'outro'],
      ['intro', 'verse', 'chorus', 'bridge', 'verse', 'chorus', 'outro'],
    ],
    progressions: {
      verse: [
        [1, 4, 0, 5],
        [3, 2, 1, 4],
        [0, 5, 1, 4],
        [3, 0],
      ],
      chorus: [
        [3, 4, 2, 5],
        [1, 4, 0, 0],
        [3, 2, 5, 4],
      ],
    },
    drums: {
      kick: {
        sound: 'kicklofi',
        verse: ['X......x..X.....', 'X.....x...x.....', 'X.......xX......'],
        ghosts: 0.03,
      },
      snare: { sound: 'snare909', verse: ['....X.......X...', '....X......xX...'], ghosts: 0.05 },
      hat: {
        sound: 'hat808',
        verse: ['x.x.x.x.x.x.x.x.', 'x...x.x.x...x.x.', 'x.x.x.xxx.x.x.x.'],
        ghosts: 0.08,
      },
      perc: { sound: 'shaker', verse: ['..x...x...x...x.'] },
      fills: ['x.x.', '..xx'],
    },
    bass: { sounds: ['upright', 'sub'], rhythm: 'kick', line: 'root', hold: 6 },
    chords: {
      sounds: ['epiano', 'piano', 'guitar'],
      verse: [HELD, 'X.........x.....'],
      color: 'ninth',
      hold: 12,
    },
    lead: {
      sounds: ['flute', 'kalimba', 'musicbox', 'vibes', 'sax'],
      verse: ['x...x.x.....x...', '..x.x...x.x.....'],
      hook: ['x.x...x...x.x...', 'x..x..x.....x...'],
      hookShapes: ['sentence', 'period'],
      hold: 4,
    },
  },
  phonk: {
    name: 'Phonk',
    family: 'hipHop',
    bpm: { min: 128, max: 145 },
    swing: { min: 0, max: 5 },
    scales: ['minor', 'harmonic minor'],
    intro: 'keys',
    forms: FORMS.rap,
    progressions: {
      verse: [
        [0, 5],
        [0, 4],
        [0, 3, 4, 4],
      ],
      chorus: [
        [0, 5, 3, 4],
        [0, 3, 0, 4],
      ],
    },
    drums: {
      kick: {
        sound: 'kick808',
        verse: ['X.....X...X.....', 'X..X..X...X.....', 'X.....X.X.X.....'],
      },
      snare: { sound: 'snare808', verse: ['........X.......'] },
      clap: { sound: 'clap', verse: ['........X.......'] },
      hat: { sound: 'hat808', verse: ['x.x.x.x.x.x.x.x.', 'x.xxx.x.x.xxx.x.'], ghosts: 0.05 },
      perc: {
        sound: 'cowbell',
        verse: ['x..x..x...x..x..', 'x..x..x.x..x..x.'],
        chorus: ['x..x..x.x..x..x.', 'x.xx..x.x.xx..x.'],
        isAlwaysOn: true,
      },
      crash: 'crash',
      fills: ['xxxx', 'x.xx'],
    },
    bass: { sounds: ['bass808'], rhythm: 'kick', line: 'root', hold: 8, leaps: 0.4 },
    chords: { sounds: ['choir', 'pad'], verse: [HELD], color: 'triad', hold: 16 },
    lead: {
      sounds: ['bell', 'sawlead'],
      verse: ['x..x..x...x..x..', 'x.x...x.x.x.....'],
      hook: ['x..x..x.x..x..x.', 'x.xx..x.x.xx..x.'],
      hookShapes: ['riff'],
      hold: 2,
    },
  },
  rnb: {
    name: 'R&B',
    family: 'hipHop',
    bpm: { min: 66, max: 84 },
    swing: { min: 15, max: 30 },
    scales: ['dorian', 'minor'],
    intro: 'keys',
    forms: FORMS.song,
    progressions: {
      verse: [
        [0, 3],
        [0, 4, 3, 3],
        [0, 6, 3, 4],
      ],
      chorus: [
        [3, 4, 0, 0],
        [2, 3, 0, 6],
        [3, 2, 0, 0],
      ],
    },
    drums: {
      kick: {
        sound: 'kicklofi',
        verse: ['X.......x.x.....', 'X......x..x.....', 'X.....x...x..x..'],
      },
      snare: { sound: 'snap', verse: ['....X.......X...'], ghosts: 0.03 },
      hat: { sound: 'hat808', verse: ['x.x.x.x.x.x.x.x.', 'x.xxx.x.x.x.x.xx'], ghosts: 0.06 },
      perc: { sound: 'shaker', verse: ['.x.x.x.x.x.x.x.x'] },
      fills: ['x.xx', '..x.'],
    },
    bass: { sounds: ['synthbass', 'upright', 'sub'], rhythm: 'kick', line: 'root', hold: 8 },
    chords: {
      sounds: ['epiano', 'piano', 'guitar'],
      verse: ['X.........x.....', 'X.......x.......'],
      chorus: [HELD, 'X.....x.........'],
      color: 'ninth',
      hold: 12,
    },
    lead: {
      sounds: ['sax', 'epiano', 'eguitar', 'flute'],
      verse: ['..x.x.x.....x...', 'x...x.x.x.......'],
      hook: ['x.x.x...x.x.....', '..x.x.x.x...x...'],
      hookShapes: ['sentence', 'period'],
      hold: 4,
    },
    pad: { sounds: ['strings', 'pad'] },
  },
} as const satisfies Record<string, Genre>;
