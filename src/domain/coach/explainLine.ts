import { soundFromCSharpName } from '@/domain/csharp/vocabulary';
import { chordName } from '@/domain/music/chordName';
import { parseNote, type MidiNote } from '@/domain/music/notes';
import { STEPS_PER_BAR, STEPS_PER_BEAT } from '@/domain/song/limits';
import { soundLabel } from '@/domain/sounds/catalog';

import type { CoachText } from './coachText';

const NEW_SONG = /^var \w+\s*=\s*new Song\(([^)]*)\)/;
const DRUM = /^var (\w+)\s*=\s*song\.Drum\(Drums\.(\w+)(?:,\s*"([^"]*)")?/;
const INSTRUMENT = /^var (\w+)\s*=\s*song\.Instrument\(Instruments\.(\w+)/;
const PATTERN = /^var (\w+)\s*=\s*song\.Pattern\((?:bars:\s*)?(\d+)/;
const HITS = /^(\w+)\.Hits\((\w+),\s*"([^"]*)"/;
const PLAY =
  /^(?:(\w+)\.Play\((\w+),\s*|(\w+)\.Play\()(\d+),\s*(\d+),\s*"([^"]*)"(?:,\s*velocity:\s*([\d.]+))?/;
const ARRANGE = /^song\.Arrange\(/;
const SETTING = /^(\w+)\.(\w+)\s*=(?!=)\s*([^;]+);/;
const SONG_PLAY = /^song\.Play\(/;

/** What each setting means, as the web coach says it. */
const SETTING_MEANINGS: ReadonlyMap<string, string> = new Map(
  Object.entries({
    Volume: 'Volume goes from 0 to 1.',
    Pan: '-1 is left, 1 is right.',
    Reverb: 'How much of it goes to the reverb, the sound of a room.',
    Delay: 'How much echo, in time with the beat.',
    Cutoff: 'Lower is darker: a low-pass filter.',
    Resonance: 'A whistle at the cutoff.',
    Sidechain: 'How much it dips when the kick hits.',
    Pitch: 'In semitones.',
    Decay: 'How long the drum rings.',
    Release: 'How long a note rings after it ends, in seconds.',
    Mute: 'true silences it.',
    Solo: 'true plays only the soloed channels.',
    Recording:
      'A sound you recorded on this phone plays in place of the drum. The web studio plays the drum.',
  }),
);

/**
 * What a line of the code does, in words, as the web coach explains it: the line itself, then
 * what kind of code it is and what it does to the beat.
 */
export const explainLine = (line: string): CoachText => [
  { code: line.trim() || '(an empty line)' },
  meaningOf(line.trim()),
];

const meaningOf = (line: string): string => {
  if (line.length === 0) {
    return 'An empty line: it does nothing, it only gives the code room to breathe.';
  }
  if (line.startsWith('//')) return 'A **comment**: a note for people, which the computer skips.';
  return (
    newSong(line) ??
    drum(line) ??
    instrument(line) ??
    pattern(line) ??
    hits(line) ??
    play(line) ??
    arrangement(line) ??
    setting(line) ??
    songPlay(line) ??
    'A line I do not recognise. If it is wrong, the red line under the code says how to fix it.'
  );
};

const newSong = (line: string): string | undefined => {
  const settings = NEW_SONG.exec(line)?.[1];
  return settings === undefined
    ? undefined
    : `This makes the **song object** with **named arguments**: ${asCode(settings)}. Everything else in the code hangs on this song.`;
};

const labelOf = (csharpName: string): string => {
  const sound = soundFromCSharpName(csharpName);
  return sound === undefined ? csharpName : soundLabel(sound);
};

const drum = (line: string): string | undefined => {
  const match = DRUM.exec(line);
  if (match === null) return undefined;
  const [, name, sound = '', steps] = match;
  const holds = `A **variable** called **${name}** holds a new drum channel playing ${labelOf(sound)}.`;
  if (steps === undefined) return `${holds} Its hits are written in the patterns below.`;
  return `${holds} ${stringOfSteps(steps)}`;
};

const stringOfSteps = (steps: string): string => {
  const cells = steps.replace(/[|\s]/g, '');
  const hitCount = (cells.match(/[xX]/g) ?? []).length;
  const loud = cells.includes('X') ? ' (X is a loud one)' : '';
  return `The **string** is its pattern: ${cells.length} steps, ${hitCount} hits${loud}. Each character is one step.`;
};

const instrument = (line: string): string | undefined => {
  const match = INSTRUMENT.exec(line);
  if (match === null) return undefined;
  const [, name, sound = ''] = match;
  return `A **variable** called **${name}** holds a new instrument channel: ${labelOf(sound)}. Its notes come from the Play lines.`;
};

const pattern = (line: string): string | undefined => {
  const match = PATTERN.exec(line);
  if (match === null) return undefined;
  const [, name, bars = '1'] = match;
  const plural = Number(bars) > 1 ? 's' : '';
  return `This makes a **Pattern object** called **${name}**, ${bars} bar${plural} long: a part of the song. The lines after it fill it with hits and notes.`;
};

const hits = (line: string): string | undefined => {
  const match = HITS.exec(line);
  if (match === null) return undefined;
  const [, patternName, drumName] = match;
  return `In pattern **${patternName}**, drum **${drumName}** plays this **string** of steps: x is a hit, . a rest, | starts a new bar.`;
};

const play = (line: string): string | undefined => {
  const match = PLAY.exec(line);
  if (match === null) return undefined;
  const [
    ,
    patternName,
    onChannel,
    ownChannel,
    startText = '0',
    lengthText = '0',
    notesText = '',
    velocity,
  ] = match;
  const notes = notesText.split(/\s+/).filter((note) => note.length > 0);
  const chord = chordOf(notes);
  const start = Number(startText);
  const where = patternName === undefined ? '' : ` in pattern ${patternName}`;
  const loudness = velocity === undefined ? '' : `, velocity ${velocity}`;
  const together = notes.length > 1 ? ' Several notes in one string sound together: a chord.' : '';
  return `A **method call**: ${onChannel ?? ownChannel ?? ''} plays ${asCode(notesText)}${chord}${where}, starting at **step ${start}** (${placeOf(start)}) and held for **${lengthText} steps**${loudness}.${together}`;
};

const chordOf = (notes: readonly string[]): string => {
  const midis = notes.map(parseNote).filter((midi): midi is MidiNote => midi !== undefined);
  const name = midis.length >= 2 ? chordName(midis) : undefined;
  return name === undefined ? '' : ` (${name})`;
};

/**
 * What the person typed, set as code in the explanation, so stars or backticks in it are shown
 * as they are and not read as marks.
 */
const asCode = (typed: string = ''): string => `\`${typed.trim().replaceAll('`', "'")}\``;

const placeOf = (step: number): string =>
  `bar ${Math.floor(step / STEPS_PER_BAR) + 1}, beat ${Math.floor((step % STEPS_PER_BAR) / STEPS_PER_BEAT) + 1}`;

const arrangement = (line: string): string | undefined =>
  ARRANGE.test(line)
    ? 'The **arrangement**: a **list** of patterns in the order they play. A pattern can come back as often as you like.'
    : undefined;

const setting = (line: string): string | undefined => {
  const match = SETTING.exec(line);
  if (match === null) return undefined;
  const [, owner, name = '', value] = match;
  const meaning = SETTING_MEANINGS.get(name);
  return `This sets the **property** ${name} of ${owner} to ${asCode(value)}.${meaning === undefined ? '' : ` ${meaning}`}`;
};

const songPlay = (line: string): string | undefined =>
  SONG_PLAY.test(line)
    ? 'This starts the song: one loop over the steps (and over the patterns, in a song). Step by step plays that loop one step at a time.'
    : undefined;
