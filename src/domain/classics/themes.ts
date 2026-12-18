import type { InstrumentId } from '@/domain/sounds/catalog';

/** The composers of the themes, with the years they lived. */
export const COMPOSERS = {
  beethoven: { name: 'Ludwig van Beethoven', short: 'Beethoven', born: 1770, died: 1827 },
  mozart: { name: 'Wolfgang Amadeus Mozart', short: 'Mozart', born: 1756, died: 1791 },
  haydn: { name: 'Joseph Haydn', short: 'Haydn', born: 1732, died: 1809 },
  schubert: { name: 'Franz Schubert', short: 'Schubert', born: 1797, died: 1828 },
  brahms: { name: 'Johannes Brahms', short: 'Brahms', born: 1833, died: 1897 },
  tchaikovsky: { name: 'Pyotr Ilyich Tchaikovsky', short: 'Tchaikovsky', born: 1840, died: 1893 },
  dvorak: { name: 'Antonín Dvořák', short: 'Dvořák', born: 1841, died: 1904 },
  berlioz: { name: 'Hector Berlioz', short: 'Berlioz', born: 1803, died: 1869 },
  mahler: { name: 'Gustav Mahler', short: 'Mahler', born: 1860, died: 1911 },
} as const;

export type ComposerId = keyof typeof COMPOSERS;

/** A key signature: how many sharps (above 0) or flats (below 0), and whether it is minor. */
export type KeySignature = {
  readonly fifths: number;
  readonly mode: 'major' | 'minor';
};

/**
 * A theme from a symphony, as written. The notes read like the studio's notes with a length after
 * each: G4/8 is an eighth note G, Eb5/4. a dotted quarter E-flat, r/2 a half rest, and a ~ ties a
 * note into the next. A | marks each bar line, so a wrong length shows up as a bar that does not
 * add up. A theme that starts before its first full bar says how long that pickup is.
 */
export type ThemeSource = {
  readonly id: string;
  readonly composer: ComposerId;
  readonly work: string;
  readonly nickname?: string;
  readonly movement: string;
  /** The year of the first performance, or of writing when it was not played in the composer's life. */
  readonly year: number;
  readonly instrument: InstrumentId;
  /** Quarter notes a minute. */
  readonly bpm: number;
  readonly time: readonly [beats: number, unit: number];
  readonly key: KeySignature;
  readonly pickup?: string;
  readonly notes: string;
  /** One or two sentences to read while it plays. */
  readonly story: string;
};

/**
 * Themes from symphonies, every one long in the public domain, checked against the scores.
 * Each is the tune alone, in the octave of the instrument that plays it here; where the score has
 * an ornament, such as a grace note, the theme leaves it out.
 */
export const THEME_SOURCES = [
  {
    id: 'beethoven-5-fate',
    composer: 'beethoven',
    work: 'Symphony No. 5 in C minor',
    movement: 'I. Allegro con brio',
    year: 1808,
    instrument: 'violins',
    bpm: 216,
    time: [2, 4],
    key: { fifths: -3, mode: 'minor' },
    notes: 'r/8 G4/8 G4/8 G4/8 | Eb4/2 | r/8 F4/8 F4/8 F4/8 | D4/2~ | D4/2',
    story:
      'Three short notes and a long one: the most famous opening in music. Beethoven builds the whole first movement out of them.',
  },
  {
    id: 'beethoven-5-scherzo',
    composer: 'beethoven',
    work: 'Symphony No. 5 in C minor',
    movement: 'III. Allegro',
    year: 1808,
    instrument: 'cellos',
    bpm: 240,
    time: [3, 4],
    key: { fifths: -3, mode: 'minor' },
    pickup: '4',
    notes: 'G2/4 | C3/4 Eb3/4 G3/4 | C4/2 Eb4/4 | D4/2 F#3/4 | G3/2.~ | G3/2.',
    story:
      'The third movement creeps up out of the dark in the cellos and basses, like a question.',
  },
  {
    id: 'beethoven-5-horns',
    composer: 'beethoven',
    work: 'Symphony No. 5 in C minor',
    movement: 'III. Allegro',
    year: 1808,
    instrument: 'horn',
    bpm: 240,
    time: [3, 4],
    key: { fifths: -3, mode: 'minor' },
    notes:
      'G4/4 G4/4 G4/4 | G4/2. | G4/4 G4/4 G4/4 | G4/2. | G4/4 G4/4 G4/4 | G4/2. | Bb4/4 Ab4/4 G4/4 | F4/2.',
    story:
      'The horns answer the cellos, loud, on the rhythm of the first movement: three short and one long.',
  },
  {
    id: 'beethoven-9-joy',
    composer: 'beethoven',
    work: 'Symphony No. 9 in D minor',
    nickname: 'Choral',
    movement: 'IV. Ode to Joy',
    year: 1824,
    instrument: 'violins',
    bpm: 120,
    time: [4, 4],
    key: { fifths: 2, mode: 'major' },
    notes:
      'F#4/4 F#4/4 G4/4 A4/4 | A4/4 G4/4 F#4/4 E4/4 | D4/4 D4/4 E4/4 F#4/4 | F#4/4. E4/8 E4/2 | ' +
      'F#4/4 F#4/4 G4/4 A4/4 | A4/4 G4/4 F#4/4 E4/4 | D4/4 D4/4 E4/4 F#4/4 | E4/4. D4/8 D4/2 | ' +
      'E4/4 E4/4 F#4/4 D4/4 | E4/4 F#4/8 G4/8 F#4/4 D4/4 | E4/4 F#4/8 G4/8 F#4/4 E4/4 | D4/4 E4/4 A3/4 F#4/4~ | ' +
      'F#4/4 F#4/4 G4/4 A4/4 | A4/4 G4/4 F#4/4 E4/4 | D4/4 D4/4 E4/4 F#4/4 | E4/4. D4/8 D4/2',
    story:
      'Beethoven was almost completely deaf when he wrote this tune, which the choir then sings to words by Schiller. It is the anthem of Europe today.',
  },
  {
    id: 'beethoven-9-scherzo',
    composer: 'beethoven',
    work: 'Symphony No. 9 in D minor',
    nickname: 'Choral',
    movement: 'II. Molto vivace',
    year: 1824,
    instrument: 'violins',
    bpm: 240,
    time: [3, 4],
    key: { fifths: -1, mode: 'minor' },
    notes:
      'A5/4. A4/8 A4/4 | D5/4 E5/4 F5/4 | E5/4 F5/4 G5/4 | F5/4 E5/4 D5/4 | F5/4 E5/4 D5/4 | C5/4 B4/4 A4/4 | G#4/4 A4/4 B4/4 | A4/4 G#4/4 A4/4',
    story:
      'A scherzo that starts as a fugue: each section of the strings comes in with this tune in turn, and the timpani get solos of their own.',
  },
  {
    id: 'beethoven-6-arrival',
    composer: 'beethoven',
    work: 'Symphony No. 6 in F major',
    nickname: 'Pastoral',
    movement: 'I. Allegro ma non troppo',
    year: 1808,
    instrument: 'violins',
    bpm: 132,
    time: [2, 4],
    key: { fifths: -1, mode: 'major' },
    notes: 'r/8 A4/8 Bb4/8 D5/8 | C5/8 Bb4/16 A4/16 G4/8 C4/8 | F4/8 G4/8 A4/8 Bb4/16 A4/16 | G4/2',
    story:
      'Beethoven called this movement the awakening of cheerful feelings on arriving in the country.',
  },
  {
    id: 'beethoven-6-shepherds',
    composer: 'beethoven',
    work: 'Symphony No. 6 in F major',
    nickname: 'Pastoral',
    movement: 'V. Shepherd’s song',
    year: 1808,
    instrument: 'clarinet',
    bpm: 90,
    time: [6, 8],
    key: { fifths: -1, mode: 'major' },
    notes:
      'A5/4. F5/4 C6/8 | A5/4. F5/4 C5/8 | F5/4 A5/8 C6/4 A5/8 | Bb5/4.~ Bb5/4 G5/8 | Bb5/4. G5/4 C6/8 | A5/4. F5/4 A5/8 | G5/4 D5/8 E5/4 C5/8 | C5/8 F5/4~ F5/4 r/8',
    story:
      'After the thunderstorm, a shepherd’s song: happy and thankful feelings, Beethoven wrote.',
  },
  {
    id: 'beethoven-7-allegretto',
    composer: 'beethoven',
    work: 'Symphony No. 7 in A major',
    movement: 'II. Allegretto',
    year: 1813,
    instrument: 'violas',
    bpm: 76,
    time: [2, 4],
    key: { fifths: 0, mode: 'minor' },
    notes:
      'E3/4 E3/8 E3/8 | E3/4 E3/4 | E3/4 E3/8 E3/8 | E3/4 E3/4 | E3/4 E3/8 F#3/8 | G3/4 G3/4 | G3/4 G3/8 G3/8 | G3/4 r/4',
    story:
      'One long, one short short, one long, one long, over and over. The first audience asked to hear the movement again on the spot.',
  },
  {
    id: 'beethoven-7-vivace',
    composer: 'beethoven',
    work: 'Symphony No. 7 in A major',
    movement: 'I. Vivace',
    year: 1813,
    instrument: 'flute',
    bpm: 156,
    time: [6, 8],
    key: { fifths: 3, mode: 'major' },
    notes:
      'E6/4.~ E6/8. D6/16 C#6/8 | D6/4.~ D6/8. F#5/16 G#5/8 | A5/4 A5/8 A5/8. B5/16 C#6/8 | C#6/8 B5/4 B5/8. C#6/16 D6/8 | ' +
      'E6/4.~ E6/8. D6/16 C#6/8 | D6/4.~ D6/8. F#5/16 G#5/8 | A5/4 A5/8 A5/8 C#6/8 B5/8 | A5/4 r/8 r/4.',
    story:
      'After a long, slow introduction the flute sets off on a skipping dance rhythm that never lets go.',
  },
  {
    id: 'beethoven-7-finale',
    composer: 'beethoven',
    work: 'Symphony No. 7 in A major',
    movement: 'IV. Allegro con brio',
    year: 1813,
    instrument: 'violins',
    bpm: 144,
    time: [2, 4],
    key: { fifths: 3, mode: 'major' },
    notes:
      'B4/8 B4/16 C#5/16 E5/16 D5/16 C#5/16 B4/16 | C#5/8 C#5/16 D5/16 F#5/16 E5/16 D5/16 C#5/16 | ' +
      'B4/8 B4/16 C#5/16 E5/16 D5/16 C#5/16 B4/16 | C#5/8. A5/16 A5/4~ | A5/8 B4/16 C#5/16 E5/16 D5/16 C#5/16 B4/16 | ' +
      'C#5/8 C#5/16 D5/16 F#5/16 E5/16 D5/16 C#5/16 | B4/8 B4/16 C#5/16 E5/16 D5/16 C#5/16 B4/16 | A5/8 r/8 r/4',
    story:
      'Wagner called the Seventh the apotheosis of the dance. Its finale whirls like no other.',
  },
  {
    id: 'beethoven-8',
    composer: 'beethoven',
    work: 'Symphony No. 8 in F major',
    movement: 'I. Allegro vivace e con brio',
    year: 1814,
    instrument: 'violins',
    bpm: 208,
    time: [3, 4],
    key: { fifths: -1, mode: 'major' },
    notes:
      'C6/4 A5/8 Bb5/8 C6/8 A5/8 | F5/2 C5/8 F5/8 | F5/8 E5/8 E5/8 F5/8 G5/8 A5/8 | Bb5/4 r/4 r/4 | ' +
      'Bb4/4 G4/8 A4/8 Bb4/8 B4/8 | C5/2 Bb4/4 | A4/8 C5/8 F4/4 G4/4 | G4/2 A4/4 | ' +
      'Bb5/4 G5/8 A5/8 Bb5/8 B5/8 | C6/2 Bb5/4 | A5/16 C6/16 r/8 F5/8 r/8 A5/16 G5/16 r/8 | F5/2.',
    story:
      'Beethoven called it his little symphony in F, to set it apart from the big Seventh. It starts at full speed, with no introduction.',
  },
  {
    id: 'beethoven-3-eroica',
    composer: 'beethoven',
    work: 'Symphony No. 3 in E-flat major',
    nickname: 'Eroica',
    movement: 'I. Allegro con brio',
    year: 1805,
    instrument: 'cellos',
    bpm: 160,
    time: [3, 4],
    key: { fifths: -3, mode: 'major' },
    notes:
      'Eb3/4 r/2 | Eb3/4 r/2 | Eb3/2 G3/4 | Eb3/2 Bb2/4 | Eb3/4 G3/4 Bb3/4 | Eb3/2 D3/4 | C#3/2.',
    story:
      'Two hammer blows, then the cellos. Beethoven first dedicated the symphony to Napoleon, then scratched out his name when Napoleon crowned himself emperor.',
  },
  {
    id: 'beethoven-3-funeral-march',
    composer: 'beethoven',
    work: 'Symphony No. 3 in E-flat major',
    nickname: 'Eroica',
    movement: 'II. Marcia funebre',
    year: 1805,
    instrument: 'violins',
    bpm: 40,
    time: [2, 4],
    key: { fifths: -3, mode: 'minor' },
    pickup: '8',
    notes: 'G4/16. G4/32 | G4/4 C5/16. B4/32 C5/16. D5/32 | Eb5/4 C5/8 r/8',
    story:
      'A funeral march for a hero, slow and in C minor, as if the whole orchestra walks behind.',
  },
  {
    id: 'beethoven-3-scherzo',
    composer: 'beethoven',
    work: 'Symphony No. 3 in E-flat major',
    nickname: 'Eroica',
    movement: 'III. Allegro vivace',
    year: 1805,
    instrument: 'oboe',
    bpm: 240,
    time: [3, 4],
    key: { fifths: -3, mode: 'major' },
    notes:
      'Bb5/4 Bb5/4 Bb5/4 | Bb5/4 Bb5/4 Bb5/4 | Bb5/4 C6/8 Bb5/8 A5/8 G5/8 | F5/2. | Eb5/2. | D5/4 F5/4 D5/4 | C5/4 Eb5/4 C5/4 | Bb4/4 r/2',
    story:
      'The strings whisper fast and quiet, then the oboe sings this tune over them. Its trio has three horns, one more than usual.',
  },
  {
    id: 'beethoven-3-prometheus',
    composer: 'beethoven',
    work: 'Symphony No. 3 in E-flat major',
    nickname: 'Eroica',
    movement: 'IV. Allegro molto',
    year: 1805,
    instrument: 'violins',
    bpm: 152,
    time: [2, 4],
    key: { fifths: -3, mode: 'major' },
    pickup: '8',
    notes:
      'Eb5/8 | G5/4. Eb5/8 | D5/4. F5/8 | Ab5/4. F5/8 | Eb5/4. G5/8 | Bb5/4 Bb5/4 | Bb5/4. G5/8 | Bb5/16 Ab5/16 F5/8 Ab5/16 G5/16 Eb5/8 | G5/4 F5/8',
    story:
      'Beethoven liked this tune enough to use it four times: in a dance, a ballet, piano variations and this finale.',
  },
  {
    id: 'beethoven-2-larghetto',
    composer: 'beethoven',
    work: 'Symphony No. 2 in D major',
    movement: 'II. Larghetto',
    year: 1803,
    instrument: 'violins',
    bpm: 46,
    time: [3, 8],
    key: { fifths: 3, mode: 'major' },
    notes: 'E4/8 A4/8 B4/8 | C#5/4. | C#5/8 E5/16. D5/32 C#5/8 | B4/4.',
    story:
      'Written the year Beethoven wrote his brothers a letter, never sent, about losing his hearing. Still one of his sunniest songs.',
  },
  {
    id: 'beethoven-1-andante',
    composer: 'beethoven',
    work: 'Symphony No. 1 in C major',
    movement: 'II. Andante cantabile con moto',
    year: 1800,
    instrument: 'violins',
    bpm: 60,
    time: [3, 8],
    key: { fifths: -1, mode: 'major' },
    pickup: '8',
    notes:
      'C4/8 | F4/8 F4/8 F4/8 | A4/8 A4/8 A4/8 | Bb4/8 Bb4/16. A4/32 G4/16. F4/32 | E4/8 E4/8 E4/8 | F4/8 G4/8 A4/8 | Bb4/8. C5/16 A4/8 | G4/4',
    story:
      'The second violins start alone, then each section of the strings comes in with the same tune, one after the other.',
  },
  {
    id: 'mozart-40',
    composer: 'mozart',
    work: 'Symphony No. 40 in G minor',
    movement: 'I. Molto allegro',
    year: 1788,
    instrument: 'violins',
    bpm: 220,
    time: [2, 2],
    key: { fifths: -2, mode: 'minor' },
    pickup: '4',
    notes:
      'Eb5/8 D5/8 | D5/4 Eb5/8 D5/8 D5/4 Eb5/8 D5/8 | D5/4 Bb5/4 r/4 Bb5/8 A5/8 | G5/4 G5/8 F5/8 Eb5/4 Eb5/8 D5/8 | C5/4 C5/4 r/2',
    story:
      'One of only two symphonies Mozart wrote in a minor key. It begins with the violins already sighing, before any introduction.',
  },
  {
    id: 'mozart-40-finale',
    composer: 'mozart',
    work: 'Symphony No. 40 in G minor',
    movement: 'IV. Allegro assai',
    year: 1788,
    instrument: 'violins',
    bpm: 240,
    time: [2, 2],
    key: { fifths: -2, mode: 'minor' },
    pickup: '4',
    notes: 'D4/4 | G4/4 Bb4/4 D5/4 G5/4 | Bb5/2 A5/4 r/4',
    story:
      'The finale shoots up the notes of the G minor chord like a rocket, a trick musicians of the time named after the orchestra of Mannheim.',
  },
  {
    id: 'mozart-41-finale',
    composer: 'mozart',
    work: 'Symphony No. 41 in C major',
    nickname: 'Jupiter',
    movement: 'IV. Molto allegro',
    year: 1788,
    instrument: 'violins',
    bpm: 240,
    time: [2, 2],
    key: { fifths: 0, mode: 'major' },
    notes:
      'C5/1 | D5/1 | F5/1 | E5/1 | r/4 A5/4 A5/4 A5/4 | G5/2. F5/16 E5/16 D5/16 C5/16 | F5/4 F5/4 E5/4 E5/4 | C#5/8 D5/8 E5/8 D5/8 C5/8 B4/8 A4/8 G4/8 | ' +
      'C5/1 | D5/1 | F5/1 | E5/1 | r/4 A5/4 A5/4 A5/4 | A5/2. G5/16 F5/16 E5/16 D5/16 | C5/4 r/2.',
    story:
      'Four long notes, C, D, F and E. By the end of the finale, Mozart has five tunes playing at once over them.',
  },
  {
    id: 'mozart-41-minuet',
    composer: 'mozart',
    work: 'Symphony No. 41 in C major',
    nickname: 'Jupiter',
    movement: 'III. Menuetto',
    year: 1788,
    instrument: 'violins',
    bpm: 130,
    time: [3, 4],
    key: { fifths: 0, mode: 'major' },
    notes:
      'G5/2 F#5/4 | F5/4 E5/4 D5/4 | C5/8 r/8 B4/8 r/8 C5/8 r/8 | E5/2 D5/8 r/8 | A5/2 G5/4 | F#5/4 F5/4 E5/4 | D5/8 r/8 C5/8 r/8 D5/8 r/8 | F5/2 E5/8 r/8',
    story:
      'The minuet’s tune slides down one half step at a time, so it needs sharps and naturals: a good one to read.',
  },
  {
    id: 'mozart-25',
    composer: 'mozart',
    work: 'Symphony No. 25 in G minor',
    movement: 'I. Allegro con brio',
    year: 1773,
    instrument: 'violins',
    bpm: 160,
    time: [4, 4],
    key: { fifths: -2, mode: 'minor' },
    notes:
      'G5/8 G5/4 G5/4 G5/4 G5/8 | D5/8 D5/4 D5/4 D5/4 D5/8 | Eb5/8 Eb5/4 Eb5/4 Eb5/4 Eb5/8 | F#4/8 F#4/4 F#4/4 F#4/4 F#4/8 | G4/8 Bb4/8 D5/8 G5/8 Bb5/16 A5/16 G5/16 F#5/16 G5/4',
    story:
      'Mozart was seventeen. Every note lands just off the beat, which makes the music sound out of breath.',
  },
  {
    id: 'mozart-31-paris',
    composer: 'mozart',
    work: 'Symphony No. 31 in D major',
    nickname: 'Paris',
    movement: 'I. Allegro assai',
    year: 1778,
    instrument: 'violins',
    bpm: 140,
    time: [4, 4],
    key: { fifths: 2, mode: 'major' },
    notes:
      'D5/1 | D5/2 D5/2 | D5/2 D5/8 E5/16 F#5/16 G5/16 A5/16 B5/16 C#6/16 | D6/4 r/4 r/4 D6/8. A5/16 | F#5/4 B5/8. G5/16 E5/4 A5/8. F#5/16 | D5/4 G5/8. E5/16 C#5/4 r/4',
    story:
      'Written for Paris, where audiences loved an orchestra that started all at once and loud. Mozart wrote home that they clapped in the middle of it.',
  },
  {
    id: 'mozart-29',
    composer: 'mozart',
    work: 'Symphony No. 29 in A major',
    movement: 'I. Allegro moderato',
    year: 1774,
    instrument: 'violins',
    bpm: 168,
    time: [2, 2],
    key: { fifths: 3, mode: 'major' },
    notes:
      'A5/4 A4/4 r/8 A5/8 A5/8 A5/8 | G#5/8 A5/8 A5/8 A5/8 G#5/8 A5/8 A5/8 A5/8 | B5/4 B4/4 r/8 B5/8 B5/8 B5/8 | A#5/8 B5/8 B5/8 B5/8 A#5/8 B5/8 B5/8 B5/8 | C#6/4 C#5/4 r/2',
    story:
      'Mozart was eighteen. The violins drop an octave and climb, quietly, one step higher each time.',
  },
  {
    id: 'mozart-39',
    composer: 'mozart',
    work: 'Symphony No. 39 in E-flat major',
    movement: 'I. Allegro',
    year: 1788,
    instrument: 'violins',
    bpm: 144,
    time: [3, 4],
    key: { fifths: -3, mode: 'major' },
    notes:
      'r/4 Eb4/4 G4/4 | Bb4/2.~ | Bb4/4 G5/4 F5/4 | Eb5/2 D5/4 | r/4 D5/4 F5/4 | Bb4/2.~ | Bb4/4 D4/4 F4/4 | Ab4/2 G4/4',
    story:
      'The first of three symphonies Mozart wrote in a single summer, 1788. The other two are No. 40 and the Jupiter.',
  },
  {
    id: 'mozart-39-andante',
    composer: 'mozart',
    work: 'Symphony No. 39 in E-flat major',
    movement: 'II. Andante con moto',
    year: 1788,
    instrument: 'violins',
    bpm: 60,
    time: [2, 4],
    key: { fifths: -4, mode: 'major' },
    notes:
      'Eb4/4 F4/16. G4/32 Ab4/16. F4/32 | Eb4/8 r/8 Ab4/16. G4/32 Bb4/16. Ab4/32 | C5/16. Bb4/32 Db5/16. C5/32 Eb5/8 Eb5/8 | Eb5/4 Eb4/8 r/8',
    story: 'A song for the strings in A-flat major, its dotted rhythms always leaning forward.',
  },
  {
    id: 'mozart-39-finale',
    composer: 'mozart',
    work: 'Symphony No. 39 in E-flat major',
    movement: 'IV. Allegro',
    year: 1788,
    instrument: 'violins',
    bpm: 120,
    time: [2, 4],
    key: { fifths: -3, mode: 'major' },
    pickup: '8',
    notes:
      'G5/16 Ab5/16 | Bb5/16 Ab5/16 G5/16 F5/16 Eb5/8 F5/8 | Bb4/4. C5/16 D5/16 | Eb5/16 D5/16 C5/16 Bb4/16 Ab4/16 G4/16 Ab4/16 Bb4/16 | G4/4. Ab4/16 Bb4/16 | ' +
      'C5/8 D5/16 Eb5/16 F5/16 G5/16 Ab5/16 F5/16 | Eb5/16 D5/16 C5/16 Bb4/16 Eb5/8 F5/16 G5/16 | Ab5/8 Ab5/8 G5/8 G5/8 | F5/16 D5/16 Eb5/16 C5/16 Bb4/8',
    story: 'The whole finale grows out of this one tune, as Mozart’s friend Haydn liked to do.',
  },
  {
    id: 'mozart-28',
    composer: 'mozart',
    work: 'Symphony No. 28 in C major',
    movement: 'I. Allegro spiritoso',
    year: 1773,
    instrument: 'violins',
    bpm: 120,
    time: [3, 4],
    key: { fifths: 0, mode: 'major' },
    notes:
      'C5/4 G4/4 r/4 | E4/4 C4/4 r/4 | G5/8. F5/32 G5/32 A5/8 G5/8 F5/8 E5/8 | F5/8. E5/32 F5/32 G5/8 F5/8 E5/8 D5/8 | E5/8. D5/32 E5/32 F5/8 E5/8 D5/8 C5/8',
    story:
      'Mozart was seventeen and at home in Salzburg. Here it is a little slower than the score, to give the quick notes room.',
  },
  {
    id: 'haydn-94-surprise',
    composer: 'haydn',
    work: 'Symphony No. 94 in G major',
    nickname: 'Surprise',
    movement: 'II. Andante',
    year: 1792,
    instrument: 'violins',
    bpm: 92,
    time: [2, 4],
    key: { fifths: 0, mode: 'major' },
    notes:
      'C4/8 C4/8 E4/8 E4/8 | G4/8 G4/8 E4/4 | F4/8 F4/8 D4/8 D4/8 | B3/8 B3/8 G3/4 | C4/8 C4/8 E4/8 E4/8 | G4/8 G4/8 E4/4 | C5/8 C5/8 F#4/8 F#4/8 | G4/4 r/4',
    story:
      'A quiet tune, played twice, the second time quieter still, and then one very loud chord: the surprise that gave the symphony its name.',
  },
  {
    id: 'haydn-45-farewell',
    composer: 'haydn',
    work: 'Symphony No. 45 in F-sharp minor',
    nickname: 'Farewell',
    movement: 'I. Allegro assai',
    year: 1772,
    instrument: 'violins',
    bpm: 160,
    time: [3, 4],
    key: { fifths: 3, mode: 'minor' },
    notes: 'F#5/4 C#5/4 A4/4 | F#4/4 C#4/4 A3/4 | B3/4 D4/4 D4/4 | D4/2.',
    story:
      'In the finale the players leave one by one, until two violins are left: Haydn’s hint to the prince that his musicians wanted to go home to their families.',
  },
  {
    id: 'haydn-103-drumroll',
    composer: 'haydn',
    work: 'Symphony No. 103 in E-flat major',
    nickname: 'Drumroll',
    movement: 'IV. Allegro con spirito',
    year: 1795,
    instrument: 'violins',
    bpm: 240,
    time: [2, 2],
    key: { fifths: -3, mode: 'major' },
    notes:
      'r/4 Eb5/4 Eb5/4 Eb5/4 | Eb5/2 D5/4 C5/4 | Bb4/4 C5/8 D5/8 Eb5/4 F5/4 | G5/4 r/4 r/2 | r/4 Ab5/4 Ab5/4 Ab5/4 | Ab5/2 G5/4 F5/4 | Eb5/8 F5/8 Eb5/8 D5/8 C5/4 F5/4 | Bb4/4 r/4 r/2',
    story:
      'Named for the drum roll that opens the first movement. The finale begins with two horns, then the violins bring this tune.',
  },
  {
    id: 'haydn-104-london',
    composer: 'haydn',
    work: 'Symphony No. 104 in D major',
    nickname: 'London',
    movement: 'IV. Spiritoso',
    year: 1795,
    instrument: 'violins',
    bpm: 230,
    time: [2, 2],
    key: { fifths: 2, mode: 'major' },
    notes:
      'F#4/2 G4/4 E4/4 | D4/2~ D4/8 E4/8 F#4/8 G4/8 | A4/4 A4/4 A4/4 A4/4 | B4/2 A4/2 | D5/2 C#5/2 | B4/2 A4/2~ | A4/8 G4/8 B4/8 A4/8 G4/4 F#4/4 | A4/4. F#4/8 E4/4 r/4 | ' +
      'F#4/2 G4/4 E4/4 | D4/2~ D4/8 E4/8 F#4/8 G4/8 | A4/4 A4/4 A4/4 A4/4 | B4/2 A4/2 | D5/2 E5/2 | F#5/2 G5/2~ | G5/8 F#5/8 G5/8 E5/8 D5/4 C#5/4 | D5/2 r/2',
    story:
      'Haydn’s last symphony, written for London, ends on a folk tune over a long low drone, like bagpipes.',
  },
  {
    id: 'schubert-8-unfinished',
    composer: 'schubert',
    work: 'Symphony No. 8 in B minor',
    nickname: 'Unfinished',
    movement: 'I. Allegro moderato',
    year: 1822,
    instrument: 'cellos',
    bpm: 96,
    time: [3, 4],
    key: { fifths: 1, mode: 'major' },
    notes:
      'G3/4 D3/4. G3/8 | F#3/8. G3/16 A3/4. G3/8 | F#3/8. G3/16 A3/8 D3/8 E3/8 F#3/8 | G3/4 D3/2 | ' +
      'G3/4 D3/4. G3/8 | G#3/8. A3/16 B3/4. A3/8 | G#3/8. A3/16 B3/8 E3/8 F#3/8 G#3/8 | A3/4 E3/4. G#3/8 | A3/4 D3/4 E3/8 F#3/8 | G3/4 r/2',
    story:
      'Schubert finished only two movements and put the score away; it was first played 37 years after he died. The cellos sing this second theme.',
  },
  {
    id: 'schubert-9-great',
    composer: 'schubert',
    work: 'Symphony No. 9 in C major',
    nickname: 'The Great',
    movement: 'I. Andante',
    year: 1826,
    instrument: 'horn',
    bpm: 80,
    time: [2, 2],
    key: { fifths: 0, mode: 'major' },
    notes:
      'C4/2 D4/4 E4/4 | A3/4. B3/8 C4/2 | F4/4. D4/8 E4/2 | G4/2 D4/4 E4/4 | A3/4. B3/8 C4/2 | D4/4. E4/8 C4/2 | D4/2. E4/4 | C4/1',
    story:
      'Two horns alone, with nobody else playing, open Schubert’s longest symphony. Schumann found the score in Vienna eleven years after Schubert died.',
  },
  {
    id: 'schubert-9-andante',
    composer: 'schubert',
    work: 'Symphony No. 9 in C major',
    nickname: 'The Great',
    movement: 'II. Andante con moto',
    year: 1826,
    instrument: 'oboe',
    bpm: 60,
    time: [2, 4],
    key: { fifths: 0, mode: 'minor' },
    notes:
      'E5/4 C5/16. B4/32 C5/16. D5/32 | E5/8 A5/16 r/16 C5/8 D5/8 | E5/4 E5/4 | D5/4 F5/16. E5/32 F5/16. D5/32 | C5/4 r/4',
    story: 'An oboe marches in A minor over the plucked strings, like a soldier far from home.',
  },
  {
    id: 'schubert-5',
    composer: 'schubert',
    work: 'Symphony No. 5 in B-flat major',
    movement: 'I. Allegro',
    year: 1816,
    instrument: 'violins',
    bpm: 180,
    time: [2, 2],
    key: { fifths: -2, mode: 'major' },
    notes:
      'r/4 Eb5/8 F5/8 G5/8 F5/8 Eb5/8 D5/8 | C5/8 Bb4/8 A4/8 G4/8 F4/8 Eb4/8 D4/8 C4/8 | Bb4/4. D5/8 F5/4 F5/4 | F5/2 r/2',
    story:
      'Schubert wrote it at nineteen, for a small orchestra with no clarinets, trumpets or drums. It sounds like Mozart, whom he adored.',
  },
  {
    id: 'schubert-1',
    composer: 'schubert',
    work: 'Symphony No. 1 in D major',
    movement: 'I. Adagio',
    year: 1813,
    instrument: 'violins',
    bpm: 60,
    time: [4, 4],
    key: { fifths: 2, mode: 'major' },
    notes: 'D4/2 F#4/8.. F#4/32 A4/8.. A4/32 | D5/4 A5/8 r/8 F#5/8 r/8 D5/8 r/8 | C#4/2 r/2',
    story:
      'Schubert was sixteen and still at school when he wrote his first symphony, for the school orchestra.',
  },
  {
    id: 'brahms-4',
    composer: 'brahms',
    work: 'Symphony No. 4 in E minor',
    movement: 'I. Allegro non troppo',
    year: 1885,
    instrument: 'violins',
    bpm: 140,
    time: [2, 2],
    key: { fifths: 1, mode: 'minor' },
    pickup: '4',
    notes:
      'B5/4 | G5/2 r/4 E5/4 | C6/2 r/4 A5/4 | F#5/2 r/4 D#5/4 | B5/2 r/4 E5/4 | E4/2 r/4 G4/4 | B4/2 r/4 D5/4 | D4/2 r/4 F4/4 | A4/2 r/4 C5/4 | C4/2~ C4/8 B3/8 C4/8 A3/8',
    story:
      'Brahms builds the theme out of falling thirds, sighing two notes at a time. It was his last symphony.',
  },
  {
    id: 'tchaikovsky-5-motto',
    composer: 'tchaikovsky',
    work: 'Symphony No. 5 in E minor',
    movement: 'I. Andante',
    year: 1888,
    instrument: 'clarinet',
    bpm: 80,
    time: [4, 4],
    key: { fifths: 1, mode: 'minor' },
    notes:
      'G4/4. G4/16 G4/16 A4/4. G4/16 F#4/16 | G4/4 E4/2. | B4/4. B4/16 B4/16 C5/4. B4/16 A4/16 | B4/4 G4/2 E5/4 | D5/4 C5/4 B4/4 A4/4 | G4/2. E5/4 | D5/4 C5/4 B4/4 A4/4 | G4/2~ G4/8 r/8 r/4',
    story:
      'A dark motto for the clarinets. It comes back in every movement, and Tchaikovsky wrote in his notebook that it stood for fate.',
  },
  {
    id: 'tchaikovsky-5-horn',
    composer: 'tchaikovsky',
    work: 'Symphony No. 5 in E minor',
    movement: 'II. Andante cantabile',
    year: 1888,
    instrument: 'horn',
    bpm: 81,
    time: [12, 8],
    key: { fifths: 2, mode: 'major' },
    pickup: '4.',
    notes:
      'D4/8 C#4/8 B3/8 | D4/4. C#4/2. A3/8 B3/8 C#4/8 | E4/4. D4/2. D4/8 E4/8 F#4/8 | G4/4. G4/4 G4/8 G4/4.~ G4/4 G4/8 | G4/4. F#4/4. r/2.',
    story: 'One of the most famous horn solos ever written, over soft low strings.',
  },
  {
    id: 'tchaikovsky-5-waltz',
    composer: 'tchaikovsky',
    work: 'Symphony No. 5 in E minor',
    movement: 'III. Valse',
    year: 1888,
    instrument: 'violins',
    bpm: 138,
    time: [3, 4],
    key: { fifths: 3, mode: 'major' },
    notes:
      'C#5/4. B4/8 A4/8 G#4/8 | F#4/4 E4/2 | F#4/4. G#4/8 A4/8 F#4/8 | B4/2. | D#4/4. E4/8 F#4/8 G#4/8 | B4/4 A4/2 | C#4/4. D#4/8 E4/8 F#4/8 | A4/4. G#4/8 F#4/8 E4/8 | E#4/8 F#4/8 r/2',
    story: 'Where other symphonies have a scherzo, Tchaikovsky, who loved ballet, puts a waltz.',
  },
  {
    id: 'tchaikovsky-5-triumph',
    composer: 'tchaikovsky',
    work: 'Symphony No. 5 in E minor',
    movement: 'IV. Andante maestoso',
    year: 1888,
    instrument: 'trumpet',
    bpm: 80,
    time: [4, 4],
    key: { fifths: 4, mode: 'major' },
    notes:
      'G#4/4. G#4/16 G#4/16 A4/4. G#4/16 F##4/16 | G#4/8 r/8 E4/2~ E4/8 r/8 | B4/4. B4/16 B4/16 C#5/4. B4/16 A4/16 | B4/8 r/8 G#4/4~ G#4/8 r/8 E5/4 | ' +
      'D#5/4 C#5/4 B4/4 B4/8. A#4/16 | G#4/2. E5/4 | D#5/4 C#5/4 B4/4 D#5/8. C#5/16 | B4/2.~ B4/8 r/8',
    story:
      'The dark motto of the first movement comes back in E major, turned from fate into a march of triumph. Look for the double sharp.',
  },
  {
    id: 'tchaikovsky-6-andante',
    composer: 'tchaikovsky',
    work: 'Symphony No. 6 in B minor',
    nickname: 'Pathétique',
    movement: 'I. Andante',
    year: 1893,
    instrument: 'violins',
    bpm: 69,
    time: [4, 4],
    key: { fifths: 2, mode: 'major' },
    pickup: '2',
    notes:
      'r/8 F#5/8 E5/8 D5/8 | B4/8 A4/8 F#4/8 A4/8 D5/4. B4/8 | A4/2~ A4/8 F#5/8 E5/8 D5/8 | A4/8 F#4/8 D4/8 F#4/8 B4/4. A4/8 | A4/2 A5/4 G5/8 F#5/8 | F#5/4 E5/4 G5/4 F#5/8 E5/8 | ' +
      'E5/4 D5/4 r/8 F#5/8 E5/8 D5/8 | A4/8 F#4/8 D4/8 F#4/8 B4/4. A4/8 | A4/2 A5/4 G5/8 F#5/8 | F#5/4 E5/4 G5/4 F#5/8 E5/8 | E5/4 D5/4 r/2',
    story:
      'The second theme of the Pathétique, first heard softly in muted strings. Tchaikovsky conducted the premiere nine days before he died.',
  },
  {
    id: 'tchaikovsky-6-lament',
    composer: 'tchaikovsky',
    work: 'Symphony No. 6 in B minor',
    nickname: 'Pathétique',
    movement: 'IV. Adagio lamentoso',
    year: 1893,
    instrument: 'violins',
    bpm: 54,
    time: [3, 4],
    key: { fifths: 2, mode: 'minor' },
    notes:
      'B4/4 E5/8 G#4/8 C#5/8. E#4/16 | C#5/2~ C#5/8 r/8 | B4/4 E5/8 G#4/8 C#5/8. E#4/16 | D5/8 C#5/8~ C#5/4~ C#5/8 r/8 | G4/4. G4/8 G4/8. A4/16 | F#4/2 r/4',
    story:
      'A symphony that ends slowly and quietly, which was new. In the score the first and second violins take turns, so neither section plays the whole tune.',
  },
  {
    id: 'dvorak-9-largo',
    composer: 'dvorak',
    work: 'Symphony No. 9 in E minor',
    nickname: 'From the New World',
    movement: 'II. Largo',
    year: 1893,
    instrument: 'oboe',
    bpm: 50,
    time: [4, 4],
    key: { fifths: -5, mode: 'major' },
    notes:
      'F4/4. Ab4/8 Ab4/2 | F4/4. Eb4/8 Db4/2 | Eb4/4. F4/8 Ab4/4. F4/8 | Eb4/1 | F4/4. Ab4/8 Ab4/2 | F4/4. Eb4/8 Db4/2 | Eb4/4. F4/8 Eb4/4. Db4/8 | Db4/1',
    story:
      'Written in New York. In the score the English horn plays it, a lower cousin of the oboe; a student of Dvořák later set words to it as Goin’ Home.',
  },
  {
    id: 'dvorak-8-fanfare',
    composer: 'dvorak',
    work: 'Symphony No. 8 in G major',
    movement: 'IV. Allegro ma non troppo',
    year: 1890,
    instrument: 'trumpet',
    bpm: 112,
    time: [2, 4],
    key: { fifths: 1, mode: 'major' },
    notes:
      'D5/4 D5/8. D5/16 | D5/4. D5/8 | D5/4 C5/8. D5/16 | E5/4 C5/4 | D5/4 C5/8. D5/16 | E5/4 C5/4 | D5/8 C5/8 D5/8 E5/8 | C5/4 D5/8. E5/16 | E5/2~ | E5/2~ | E5/2 | A4/2~ | A4/2~ | A4/2 | D4/2~ | D4/2~ | D4/2',
    story:
      'The trumpets call the orchestra to the finale. Then the cellos bring a tune, and a set of variations on it follows.',
  },
  {
    id: 'berlioz-idee-fixe',
    composer: 'berlioz',
    work: 'Symphonie fantastique',
    movement: 'I. Rêveries, Passions',
    year: 1830,
    instrument: 'flute',
    bpm: 132,
    time: [2, 2],
    key: { fifths: 0, mode: 'major' },
    pickup: '8',
    notes:
      'G4/8 | G4/1~ | G4/4 C5/4 G4/4. E5/8 | E5/2 F5/2~ | F5/2 E5/2 | E5/2 D5/2~ | D5/2 C5/2 | C5/1 | B4/4 r/4 r/2',
    story:
      'The idée fixe, the tune that stands for the woman the artist loves. It comes back, changed, in every movement.',
  },
  {
    id: 'berlioz-fields',
    composer: 'berlioz',
    work: 'Symphonie fantastique',
    movement: 'III. Scène aux champs',
    year: 1830,
    instrument: 'flute',
    bpm: 42,
    time: [6, 8],
    key: { fifths: -1, mode: 'major' },
    notes:
      'F4/4. F4/8 G4/8 A4/8 | Bb4/4 G4/8 Bb4/8 A4/8 G4/8 | F4/8 F5/4 F5/8 E5/8 D5/8 | D5/4. C5/8 r/4',
    story:
      'Two shepherds call to each other across the fields on an English horn and an oboe, and then this tune begins.',
  },
  {
    id: 'berlioz-scaffold',
    composer: 'berlioz',
    work: 'Symphonie fantastique',
    movement: 'IV. March to the Scaffold',
    year: 1830,
    instrument: 'contrabass',
    bpm: 144,
    time: [2, 2],
    key: { fifths: -2, mode: 'minor' },
    notes:
      'G2/4 r/4 G3/2 | F3/2 Eb3/4 D3/8 C3/8 | Bb2/4 r/4 A2/4 r/4 | G2/2 F2/4 Eb2/8 D2/8 | C2/4 r/4 Bb1/4 r/4 | A1/2 G1/4 A1/8 Bb1/8 | C2/4 r/4 A1/4 r/4 | D2/2 r/2',
    story:
      'The artist dreams he is marched to his own execution. The basses walk down the scale, a whole octave and more.',
  },
  {
    id: 'berlioz-dies-irae',
    composer: 'berlioz',
    work: 'Symphonie fantastique',
    movement: 'V. Dream of a Witches’ Sabbath',
    year: 1830,
    instrument: 'tuba',
    bpm: 120,
    time: [3, 4],
    key: { fifths: -3, mode: 'minor' },
    notes:
      'Eb3/2. | D3/2. | Eb3/2. | C3/2. | D3/2. | Bb2/2. | C3/2. | C3/2. | Eb3/2. | Eb3/2. | F3/2. | Eb3/2. | D3/2. | C3/2. | Bb2/2. | D3/2. | Eb3/2. | D3/2.~ | D3/4.~ D3/8 C3/4 | C3/2.~ | C3/2.',
    story:
      'Church bells, then the tubas and bassoons play the Dies irae, a chant for the Day of Judgment sung since the Middle Ages.',
  },
  {
    id: 'mahler-1-funeral',
    composer: 'mahler',
    work: 'Symphony No. 1 in D major',
    nickname: 'Titan',
    movement: 'III. Feierlich und gemessen',
    year: 1889,
    instrument: 'contrabass',
    bpm: 60,
    time: [4, 4],
    key: { fifths: -1, mode: 'minor' },
    notes:
      'D3/4 E3/4 F3/4 D3/4 | D3/4 E3/4 F3/4 D3/4 | F3/4 G3/4 A3/2 | F3/4 G3/4 A3/2 | A3/8 Bb3/8 A3/8 G3/8 F3/4 D3/4 | A3/8 Bb3/8 A3/8 G3/8 F3/4 D3/4 | D3/4 A2/4 D3/2 | D3/4 A2/4 D3/2',
    story:
      'A children’s round, Frère Jacques, turned into a slow funeral march in a minor key, begun by a single muted double bass.',
  },
] as const satisfies readonly ThemeSource[];
