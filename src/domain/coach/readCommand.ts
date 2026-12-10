import { setTempo } from '@/domain/editing/tempoEdits';
import type { Song } from '@/domain/song/types';
import { isDrumId, SOUND_IDS, soundLabel, type SoundId } from '@/domain/sounds/catalog';

import type { CoachCommand } from './coachCommands';
import { LESSONS } from './lessons';

/** A command said in words, and what the coach says back once it is done. */
export type SpokenCommand = {
  readonly command: CoachCommand;
  readonly reply: string;
};

/** A song the coach can open by its title. */
export type SongTitle = {
  readonly id: string;
  readonly title: string;
};

type CommandContext = {
  readonly song: Song;
  readonly songs: readonly SongTitle[];
};

/** How far "faster" and "slower" move the tempo. */
const TEMPO_NUDGE = 10;

const PLAY = /^(play|start|go)( it)?!?$/;
const STOP = /^(stop|pause|quiet|silence)$/;
const TEMPO = [/\b(?:tempo|bpm)\s*(?:to\s*)?(\d{2,3})\b/, /\b(\d{2,3})\s*bpm\b/] as const;
const FASTER = /\b(faster|speed up|quicker)\b/;
const SLOWER = /\b(slower|slow down)\b/;
const ADD = /\b(?:add|give me|i want|put)\s+(?:a |an |some )?(.+?)$/;
const ADD_FILLER = /\b(channel|sound|please|track)\b/g;
const OPEN = /\bopen\s+(.+)$/;
const LESSON = /\blesson\s*(\d+)\b/;

/**
 * A command in plain words, as the web studio's coach takes them: "play", "stop", "tempo 90",
 * "faster", "add a flute", "open warehouse", "lesson 3". Anything else is a question.
 */
export const readCommand = (
  question: string,
  context: CommandContext,
): SpokenCommand | undefined => {
  const text = question.toLowerCase().trim();
  if (PLAY.test(text)) return { command: { kind: 'play' }, reply: 'Playing. Say stop to stop.' };
  if (STOP.test(text)) return { command: { kind: 'stop' }, reply: 'Stopped.' };
  return (
    lessonCommand(text) ??
    tempoCommand(text, context.song) ??
    addCommand(text) ??
    openCommand(text, context.songs)
  );
};

const lessonCommand = (text: string): SpokenCommand | undefined => {
  const number = Number(LESSON.exec(text)?.[1]);
  const lesson = LESSONS[number - 1];
  if (lesson === undefined) return undefined;
  return {
    command: { kind: 'startLesson', lesson: number - 1 },
    reply: `Lesson ${number}: ${lesson.title}.`,
  };
};

const tempoCommand = (text: string, song: Song): SpokenCommand | undefined => {
  const asked = askedTempo(text, song);
  if (asked === undefined) return undefined;
  const { bpm } = setTempo(song, asked.bpm);
  return { command: { kind: 'setTempo', bpm }, reply: `${asked.saying} ${bpm} BPM.` };
};

const askedTempo = (text: string, song: Song): { bpm: number; saying: string } | undefined => {
  for (const pattern of TEMPO) {
    const digits = pattern.exec(text)?.[1];
    if (digits !== undefined) return { bpm: Number(digits), saying: 'Tempo set to' };
  }
  if (FASTER.test(text)) return { bpm: song.bpm + TEMPO_NUDGE, saying: 'Faster:' };
  if (SLOWER.test(text)) return { bpm: song.bpm - TEMPO_NUDGE, saying: 'Slower:' };
  return undefined;
};

const addCommand = (text: string): SpokenCommand | undefined => {
  const wanted = ADD.exec(text)?.[1]?.replace(ADD_FILLER, '').trim();
  if (wanted === undefined || wanted.length === 0) return undefined;
  const sound = soundNamed(wanted);
  if (sound === undefined) return undefined;
  const where = isDrumId(sound)
    ? 'Tap steps in its row to give it hits.'
    : 'Draw notes for it in the piano roll.';
  return {
    command: { kind: 'addChannel', sound },
    reply: `Added ${soundLabel(sound)}. ${where}`,
  };
};

/** A sound by its name, the closest match first: the whole name, part of it, its last word. */
const soundNamed = (wanted: string): SoundId | undefined => {
  const label = (sound: SoundId): string => soundLabel(sound).toLowerCase();
  // Whole words only, so "what" does not ask for a hat.
  const wantedWords = wanted.split(/\s+/);
  return (
    SOUND_IDS.find((sound) => label(sound) === wanted) ??
    SOUND_IDS.find((sound) => label(sound).includes(wanted)) ??
    SOUND_IDS.find((sound) => wantedWords.includes(label(sound).split(' ').at(-1) ?? '')) ??
    SOUND_IDS.find((sound) => sound === wanted.replace(/\s/g, ''))
  );
};

const openCommand = (text: string, songs: readonly SongTitle[]): SpokenCommand | undefined => {
  const wanted = OPEN.exec(text)?.[1]?.trim();
  if (wanted === undefined || wanted.length === 0) return undefined;
  const song = songs.find((candidate) => candidate.title.toLowerCase().includes(wanted));
  if (song === undefined) return undefined;
  return {
    command: { kind: 'openSong', presetId: song.id },
    reply: `Opened ${song.title}. Pick Song, then Play.`,
  };
};
