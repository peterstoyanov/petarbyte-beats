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

/** The app's own code; the credited works keep their own licenses. */
export const APP_LICENSE: License = {
  name: 'MIT License',
  url: `${REPOSITORY_URL}/blob/main/LICENSE`,
};

/** Every work by someone else in the app. The same words are in assets/audio/piano/LICENSE.md. */
export const CREDITS: readonly Credit[] = [
  {
    work: 'Salamander Grand Piano V3',
    author: 'Alexander Holm',
    role: 'The grand piano, a Yamaha C5. Every other sound is synthesized.',
    sourceUrl: 'https://freepats.zenvoid.org/Piano/acoustic-grand-piano.html',
    license: {
      name: 'CC BY 3.0',
      url: 'https://creativecommons.org/licenses/by/3.0/',
    },
    changes:
      'One note every three semitones from C2 to C7 was taken, shortened to three seconds, mixed down to mono and encoded as MP3.',
  },
];
