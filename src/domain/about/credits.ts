/** A license, by its short name and where to read it in full. */
export type License = {
  readonly name: string;
  readonly url: string;
};

/** Work by someone else in the app, credited as its license asks. */
export type Credit = {
  readonly work: string;
  readonly author: string;
  /** What the work is in the app. */
  readonly role: string;
  readonly sourceUrl: string;
  readonly license: License;
  /** What was changed, which CC BY asks to be told. */
  readonly changes: string;
};

export const REPOSITORY_URL = 'https://github.com/peterstoyanov/petarbyte-beats';
export const WEB_STUDIO_URL = 'https://pstoyanov.net/studio/beats/';
/** The privacy policy, which both stores ask to be linked from the app as well as the listing. */
export const PRIVACY_POLICY_URL = `${REPOSITORY_URL}/blob/main/PRIVACY.md`;

/** The app's own code, and the classical pieces, which are in the public domain as music. */
export const APP_LICENSE: License = {
  name: 'MIT License',
  url: `${REPOSITORY_URL}/blob/main/LICENSE`,
};

/**
 * The original songs, loops and sound designs: music, not code, so they are not under the MIT
 * License. src/presets/songs/LICENSE.md and src/audio/sounds/LICENSE.md say the same.
 */
export const CONTENT_LICENSE: License = {
  name: 'CC BY-NC 4.0',
  url: 'https://creativecommons.org/licenses/by-nc/4.0/',
};

/**
 * Every work by someone else in the app. The same words are in the LICENSE.md beside each set of
 * recordings in assets/audio/, and beside the music font in assets/fonts/.
 */
export const CREDITS: readonly Credit[] = [
  {
    work: 'Salamander Grand Piano V3',
    author: 'Alexander Holm',
    role: 'The grand piano, a Yamaha C5.',
    sourceUrl: 'https://freepats.zenvoid.org/Piano/acoustic-grand-piano.html',
    license: {
      name: 'CC BY 3.0',
      url: 'https://creativecommons.org/licenses/by/3.0/',
    },
    changes:
      'One note every three semitones from C2 to C7 was taken, shortened to three seconds, mixed down to mono and encoded as MP3.',
  },
  {
    work: 'Versilian Community Sample Library',
    author: 'Versilian Studios',
    role: 'The marimba, the vibraphone, the harp, and the tambourine, triangle, claves, wood block and bongo.',
    sourceUrl: 'https://github.com/sgossner/VCSL',
    license: {
      name: 'CC0 1.0',
      url: 'https://creativecommons.org/publicdomain/zero/1.0/',
    },
    changes:
      'Each recording was cut to start at its attack, shortened, mixed down to mono, faded out and brought to one peak level.',
  },
  {
    work: 'VS Chamber Orchestra 2: Community Edition',
    author: 'Versilian Studios and Ivy Audio',
    role: 'The orchestra: violins, violas, cellos and double bass, flute, oboe, clarinet and bassoon, French horn, trumpet, trombone and tuba. And the upright bass, a double bass played pizzicato.',
    sourceUrl: 'https://github.com/sgossner/VSCO-2-CE',
    license: {
      name: 'CC0 1.0',
      url: 'https://creativecommons.org/publicdomain/zero/1.0/',
    },
    changes:
      'Each recording was cut to start at its attack, shortened and mixed down to mono, and named by the note it sounds.',
  },
  {
    work: 'Bravura',
    author: 'Steinberg Media Technologies GmbH',
    role: 'The music font of Learn the classics: the staff’s notes, clefs, rests and accidentals.',
    sourceUrl: 'https://github.com/steinbergmedia/bravura',
    license: {
      name: 'SIL OFL 1.1',
      url: 'https://openfontlicense.org/open-font-license-official-text/',
    },
    changes: 'none.',
  },
];
