import { setTempo } from '@/domain/editing/tempoEdits';
import { defineMessages, type Locale } from '@/domain/i18n/locales';
import type { Song } from '@/domain/song/types';
import { isDrumId, SOUND_IDS, soundLabel, type SoundId } from '@/domain/sounds/catalog';
import { soundLabelIn } from '@/domain/sounds/soundWords';

import type { CoachCommand } from './coachCommands';
import { lessonsIn } from './lessonWords';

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

/** How a language says each command, and what the coach says back. */
type CommandWords = {
  readonly play: RegExp;
  readonly stop: RegExp;
  readonly tempo: readonly RegExp[];
  readonly faster: RegExp;
  readonly slower: RegExp;
  readonly add: RegExp;
  readonly addFiller: RegExp;
  readonly open: RegExp;
  readonly lesson: RegExp;
  readonly playing: string;
  readonly stopped: string;
  readonly lessonStarted: (number: number, title: string) => string;
  readonly tempoSet: (bpm: number) => string;
  readonly fasterTo: (bpm: number) => string;
  readonly slowerTo: (bpm: number) => string;
  readonly added: (sound: string, isDrum: boolean) => string;
  readonly opened: (title: string) => string;
};

/*
 * Words that start a phrase are matched after the start or a space, not at a word boundary, which
 * JavaScript draws for Latin letters only.
 */
const COMMAND_WORDS = defineMessages<CommandWords>({
  en: {
    play: /^(play|start|go)( it)?!?$/,
    stop: /^(stop|pause|quiet|silence)$/,
    tempo: [/\b(?:tempo|bpm)\s*(?:to\s*)?(\d{2,3})\b/, /\b(\d{2,3})\s*bpm\b/],
    faster: /\b(faster|speed up|quicker)\b/,
    slower: /\b(slower|slow down)\b/,
    add: /\b(?:add|give me|i want|put)\s+(?:a |an |some )?(.+?)$/,
    addFiller: /\b(channel|sound|please|track)\b/g,
    open: /\bopen\s+(.+)$/,
    lesson: /\blesson\s*(\d+)\b/,
    playing: 'Playing. Say stop to stop.',
    stopped: 'Stopped.',
    lessonStarted: (number, title) => `Lesson ${number}: ${title}.`,
    tempoSet: (bpm) => `Tempo set to ${bpm} BPM.`,
    fasterTo: (bpm) => `Faster: ${bpm} BPM.`,
    slowerTo: (bpm) => `Slower: ${bpm} BPM.`,
    added: (sound, isDrum) =>
      `Added ${sound}. ${isDrum ? 'Tap steps in its row to give it hits.' : 'Draw notes for it in the piano roll.'}`,
    opened: (title) => `Opened ${title}. Pick Song, then Play.`,
  },
  bg: {
    play: /^(пусни|свири|старт|давай)( го)?!?$/,
    stop: /^(спри|стоп|пауза|тихо|тишина)$/,
    tempo: [/(?:^|\s)темпо\s*(?:на\s*)?(\d{2,3})(?:\s|$)/, /(?:^|\s)(\d{2,3})\s*bpm/],
    faster: /(?:^|\s)(по-бързо|по бързо|ускори)/,
    slower: /(?:^|\s)(по-бавно|по бавно|забави)/,
    add: /(?:^|\s)(?:добави|дай ми|искам|сложи)\s+(?:един |една |едно )?(.+?)$/,
    addFiller: /(?:^|\s)(канал|звук|моля|писта)(?=\s|$)/g,
    open: /(?:^|\s)отвори\s+(.+)$/,
    lesson: /(?:^|\s)урок\s*(\d+)/,
    playing: 'Свиря. Кажи „спри“, за да спра.',
    stopped: 'Спрях.',
    lessonStarted: (number, title) => `Урок ${number}: ${title}.`,
    tempoSet: (bpm) => `Темпото е ${bpm} BPM.`,
    fasterTo: (bpm) => `По-бързо: ${bpm} BPM.`,
    slowerTo: (bpm) => `По-бавно: ${bpm} BPM.`,
    added: (sound, isDrum) =>
      `Добавих ${sound}. ${isDrum ? 'Докосни стъпки в реда му, за да му дадеш удари.' : 'Нарисувай ноти за него в пиано ролката.'}`,
    opened: (title) => `Отворих ${title}. Избери Пусни песента, после Пусни.`,
  },
  es: {
    play: /^(reproduce|reproducir|toca|tócalo|dale|empieza)!?$/,
    stop: /^(para|parar|detén|detener|pausa|silencio)$/,
    tempo: [/(?:^|\s)tempo\s*(?:a\s*)?(\d{2,3})(?:\s|$)/, /(?:^|\s)(\d{2,3})\s*bpm/],
    faster: /(?:^|\s)(más rápido|acelera)/,
    slower: /(?:^|\s)(más lento|frena)/,
    add: /(?:^|\s)(?:añade|añadir|pon|dame|quiero)\s+(?:un |una |unos |unas )?(.+?)$/,
    addFiller: /(?:^|\s)(canal|sonido|por favor|pista)(?=\s|$)/g,
    open: /(?:^|\s)(?:abre|abrir)\s+(.+)$/,
    lesson: /(?:^|\s)lección\s*(\d+)/,
    playing: 'Reproduciendo. Di «para» para parar.',
    stopped: 'Parado.',
    lessonStarted: (number, title) => `Lección ${number}: ${title}.`,
    tempoSet: (bpm) => `Tempo puesto en ${bpm} BPM.`,
    fasterTo: (bpm) => `Más rápido: ${bpm} BPM.`,
    slowerTo: (bpm) => `Más lento: ${bpm} BPM.`,
    added: (sound, isDrum) =>
      `He añadido ${sound}. ${isDrum ? 'Toca pasos en su fila para darle golpes.' : 'Dibuja sus notas en el piano roll.'}`,
    opened: (title) => `He abierto ${title}. Elige Tocar la canción y luego Reproducir.`,
  },
  de: {
    play: /^(spiel|spiele|abspielen|start|los)( ab)?!?$/,
    stop: /^(stopp|stop|halt|pause|ruhe)$/,
    tempo: [/(?:^|\s)tempo\s*(?:auf\s*)?(\d{2,3})(?:\s|$)/, /(?:^|\s)(\d{2,3})\s*bpm/],
    faster: /(?:^|\s)(schneller)/,
    slower: /(?:^|\s)(langsamer)/,
    add: /(?:^|\s)(?:füge|gib mir|ich will|ich möchte)\s+(?:einen |eine |ein )?(.+?)(?:\s+hinzu)?$/,
    addFiller: /(?:^|\s)(kanal|sound|bitte|spur)(?=\s|$)/g,
    open: /(?:^|\s)(?:öffne|öffnen)\s+(.+)$/,
    lesson: /(?:^|\s)lektion\s*(\d+)/,
    playing: 'Spiele ab. Sag „stopp“, um anzuhalten.',
    stopped: 'Angehalten.',
    lessonStarted: (number, title) => `Lektion ${number}: ${title}.`,
    tempoSet: (bpm) => `Tempo auf ${bpm} BPM gestellt.`,
    fasterTo: (bpm) => `Schneller: ${bpm} BPM.`,
    slowerTo: (bpm) => `Langsamer: ${bpm} BPM.`,
    added: (sound, isDrum) =>
      `${sound} hinzugefügt. ${isDrum ? 'Tippe Schritte in seiner Reihe an, um ihm Schläge zu geben.' : 'Zeichne seine Noten in der Pianorolle.'}`,
    opened: (title) => `${title} geöffnet. Wähle Song abspielen, dann Abspielen.`,
  },
});

/** A command read from words, and how to say it is done in the language of the reply. */
type ReadCommand = {
  readonly command: CoachCommand;
  readonly reply: (words: CommandWords) => string;
};

/**
 * A command in plain words, as the web studio's coach takes them: "play", "stop", "tempo 90",
 * "faster", "add a flute", "open warehouse", "lesson 3", in the language or in English. Anything
 * else is a question. The reply is in the language.
 */
export const readCommand = (
  question: string,
  context: CommandContext,
  locale: Locale = 'en',
): SpokenCommand | undefined => {
  const text = question.toLowerCase().trim();
  const own = COMMAND_WORDS[locale];
  const languages = locale === 'en' ? [own] : [own, COMMAND_WORDS.en];
  for (const words of languages) {
    const read = commandIn(text, words, context, locale);
    if (read !== undefined) return { command: read.command, reply: read.reply(own) };
  }
  return undefined;
};

const commandIn = (
  text: string,
  words: CommandWords,
  context: CommandContext,
  locale: Locale,
): ReadCommand | undefined => {
  if (words.play.test(text)) return { command: { kind: 'play' }, reply: (own) => own.playing };
  if (words.stop.test(text)) return { command: { kind: 'stop' }, reply: (own) => own.stopped };
  return (
    lessonCommand(text, words, locale) ??
    tempoCommand(text, words, context.song) ??
    addCommand(text, words, locale) ??
    openCommand(text, words, context.songs)
  );
};

const lessonCommand = (
  text: string,
  words: CommandWords,
  locale: Locale,
): ReadCommand | undefined => {
  const number = Number(words.lesson.exec(text)?.[1]);
  const lesson = lessonsIn(locale)[number - 1];
  if (lesson === undefined) return undefined;
  return {
    command: { kind: 'startLesson', lesson: number - 1 },
    reply: (own) => own.lessonStarted(number, lesson.title),
  };
};

const tempoCommand = (text: string, words: CommandWords, song: Song): ReadCommand | undefined => {
  const asked = askedTempo(text, words, song);
  if (asked === undefined) return undefined;
  const { bpm } = setTempo(song, asked.bpm);
  return { command: { kind: 'setTempo', bpm }, reply: (own) => own[asked.saying](bpm) };
};

type AskedTempo = {
  readonly bpm: number;
  readonly saying: 'tempoSet' | 'fasterTo' | 'slowerTo';
};

const askedTempo = (text: string, words: CommandWords, song: Song): AskedTempo | undefined => {
  for (const pattern of words.tempo) {
    const digits = pattern.exec(text)?.[1];
    if (digits !== undefined) return { bpm: Number(digits), saying: 'tempoSet' };
  }
  if (words.faster.test(text)) return { bpm: song.bpm + TEMPO_NUDGE, saying: 'fasterTo' };
  if (words.slower.test(text)) return { bpm: song.bpm - TEMPO_NUDGE, saying: 'slowerTo' };
  return undefined;
};

const addCommand = (text: string, words: CommandWords, locale: Locale): ReadCommand | undefined => {
  const wanted = words.add.exec(text)?.[1]?.replace(words.addFiller, ' ').trim();
  if (wanted === undefined || wanted.length === 0) return undefined;
  const sound = soundNamed(wanted, locale);
  if (sound === undefined) return undefined;
  return {
    command: { kind: 'addChannel', sound },
    reply: (own) => own.added(soundLabelIn(sound, locale), isDrumId(sound)),
  };
};

/**
 * A sound by its name in the language or in English, the closest match first: the whole name,
 * part of it, its last word.
 */
const soundNamed = (wanted: string, locale: Locale): SoundId | undefined => {
  const labels = (sound: SoundId): string[] => [
    soundLabelIn(sound, locale).toLowerCase(),
    soundLabel(sound).toLowerCase(),
  ];
  // Whole words only, so "what" does not ask for a hat.
  const wantedWords = wanted.split(/\s+/);
  return (
    SOUND_IDS.find((sound) => labels(sound).includes(wanted)) ??
    SOUND_IDS.find((sound) => labels(sound).some((label) => label.includes(wanted))) ??
    SOUND_IDS.find((sound) =>
      labels(sound).some((label) => wantedWords.includes(label.split(' ').at(-1) ?? '')),
    ) ??
    SOUND_IDS.find((sound) => sound === wanted.replace(/\s/g, ''))
  );
};

const openCommand = (
  text: string,
  words: CommandWords,
  songs: readonly SongTitle[],
): ReadCommand | undefined => {
  const wanted = words.open.exec(text)?.[1]?.trim();
  if (wanted === undefined || wanted.length === 0) return undefined;
  const song = songs.find((candidate) => candidate.title.toLowerCase().includes(wanted));
  if (song === undefined) return undefined;
  return {
    command: { kind: 'openSong', presetId: song.id },
    reply: (own) => own.opened(song.title),
  };
};
