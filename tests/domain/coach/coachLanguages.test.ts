import { describe, expect, it } from '@jest/globals';

import { plainTextOf, wordCountOf, type CoachText } from '@/domain/coach/coachText';
import { explainLine } from '@/domain/coach/explainLine';
import { findTopic } from '@/domain/coach/findTopic';
import { LESSONS } from '@/domain/coach/lessons';
import { lessonsIn } from '@/domain/coach/lessonWords';
import { readCommand } from '@/domain/coach/readCommand';
import { TOPICS, type CoachContext } from '@/domain/coach/topics';
import { TOPIC_TRANSLATIONS, topicsIn } from '@/domain/coach/topicWords';
import type { Locale } from '@/domain/i18n/locales';

import { songFrom } from '../editing/songFrom';

const SONG = songFrom(
  'var song = new Song(bpm: 96, swing: 20, key: "A minor");',
  'var kick = song.Drum(Drums.Kick909, "x...x...x...x...");',
  'var piano = song.Instrument(Instruments.GrandPiano);',
  'piano.Play(0, 8, "A3 C4 E4");',
  'piano.Sidechain = 0.6;',
);
const CONTEXT: CoachContext = { song: SONG, pattern: SONG.patterns[0] };
const TRANSLATED = ['bg', 'es', 'de'] as const satisfies readonly Locale[];
const SONGS = [
  { id: 'warehouse', title: 'Warehouse' },
  { id: 'fur-elise', title: 'За Елиза' },
];

/** The paragraphs of words of a text, without its code. */
const wordsOf = (text: CoachText): string[] =>
  text.filter((paragraph) => typeof paragraph === 'string');

/** Every paragraph of words is said in the language, none left in English, and the code is kept. */
const expectTranslated = (translated: CoachText, english: CoachText): void => {
  expect(translated.length).toBe(english.length);
  expect(wordCountOf(translated)).toBe(wordCountOf(english));
  const englishWords = wordsOf(english);
  wordsOf(translated).forEach((paragraph, index) => {
    expect(paragraph).not.toBe(englishWords[index]);
  });
  english.forEach((paragraph, index) => {
    if (typeof paragraph !== 'string') expect(translated[index]).toEqual(paragraph);
  });
};

describe('the lessons in other languages', () => {
  it.each(TRANSLATED)('says every step and ending of every lesson in %s', (locale) => {
    const lessons = lessonsIn(locale);
    expect(lessons).toHaveLength(LESSONS.length);
    lessons.forEach((lesson, index) => {
      const english = LESSONS[index];
      if (english === undefined) throw new Error(`No lesson ${index}`);
      expect(lesson.title).not.toBe(english.title);
      expect(lesson.steps).toHaveLength(english.steps.length);
      lesson.steps.forEach((step, stepIndex) => {
        const englishStep = english.steps[stepIndex];
        if (englishStep === undefined) throw new Error(`No step ${stepIndex}`);
        expectTranslated(step.say(CONTEXT), englishStep.say(CONTEXT));
        expect(step.goal.kind).toBe(englishStep.goal.kind);
        if (step.goal.kind === 'read') expect(step.goal.label).not.toBe('Got it');
      });
      expectTranslated(lesson.ending, english.ending);
    });
  });

  it('keeps English as it is', () => {
    expect(lessonsIn('en')).toBe(LESSONS);
  });
});

describe('the coach’s topics in other languages', () => {
  it.each(TRANSLATED)('translates every topic into %s, and no topic English lacks', (locale) => {
    expect(Object.keys(TOPIC_TRANSLATIONS[locale]).sort()).toEqual(
      TOPICS.map(({ title }) => title).sort(),
    );
  });

  it.each(TRANSLATED)('answers every topic in %s with the same code and buttons', (locale) => {
    topicsIn(locale).forEach((topic, index) => {
      const english = TOPICS[index];
      if (english === undefined) throw new Error(`No topic ${index}`);
      expect(topic.title).not.toBe('');
      expectTranslated(topic.answer(CONTEXT), english.answer(CONTEXT));
      const buttons = topic.actions?.(CONTEXT) ?? [];
      const englishButtons = english.actions?.(CONTEXT) ?? [];
      expect(buttons.map(({ command }) => command)).toEqual(
        englishButtons.map(({ command }) => command),
      );
      buttons.forEach((button, buttonIndex) => {
        expect(button.label).not.toBe(englishButtons[buttonIndex]?.label);
      });
    });
  });

  it('says the song’s key in the language', () => {
    const keys = topicsIn('bg').find((topic) => topic.keywords.includes('тоналност'));
    expect(plainTextOf(keys?.answer(CONTEXT) ?? [])).toContain('ла минор');
  });
});

describe('findTopic in other languages', () => {
  const titleFor = (question: string, locale: Locale) =>
    findTopic(question, topicsIn(locale), locale)?.title;

  it('finds a question asked in Bulgarian, Spanish or German', () => {
    expect(titleFor('Какво е акорд?', 'bg')).toBe('Акорди');
    expect(titleFor('Как се прави трап бийт?', 'bg')).toBe('Трап бийт');
    expect(titleFor('Какво са хай-хетите?', 'bg')).toBe('Хай-хети');
    expect(titleFor('¿Qué es un acorde?', 'es')).toBe('Acordes');
    expect(titleFor('¿Cómo hago un ritmo de trap?', 'es')).toBe('Un ritmo de trap');
    expect(titleFor('Was ist ein Akkord?', 'de')).toBe('Akkorde');
    expect(titleFor('Wie funktioniert eine Schleife?', 'de')).toBe('Schleifen');
  });

  it('still finds a question asked in English, answered in the language', () => {
    expect(titleFor('What is sidechain?', 'bg')).toBe('Сайдчейн');
    expect(titleFor('What is BPM?', 'de')).toBe('Tempo (BPM)');
  });

  it('finds nothing in words that ask for nothing', () => {
    expect(titleFor('какво е това', 'bg')).toBeUndefined();
  });
});

describe('readCommand in other languages', () => {
  const read = (question: string, locale: Locale) =>
    readCommand(question, { song: SONG, songs: SONGS }, locale);

  it('plays, stops and sets the tempo in Bulgarian, and says so in Bulgarian', () => {
    expect(read('пусни', 'bg')).toEqual({
      command: { kind: 'play' },
      reply: 'Свиря. Кажи „спри“, за да спра.',
    });
    expect(read('спри', 'bg')?.command).toEqual({ kind: 'stop' });
    expect(read('темпо 120', 'bg')).toEqual({
      command: { kind: 'setTempo', bpm: 120 },
      reply: 'Темпото е 120 BPM.',
    });
    expect(read('по-бързо', 'bg')?.reply).toBe('По-бързо: 106 BPM.');
  });

  it('adds a sound by the name the language gives it', () => {
    expect(read('добави флейта', 'bg')?.command).toEqual({ kind: 'addChannel', sound: 'flute' });
    expect(read('añade una flauta', 'es')?.command).toEqual({ kind: 'addChannel', sound: 'flute' });
    expect(read('füge eine Flöte hinzu', 'de')?.reply).toMatch(/^Flöte hinzugefügt\./);
  });

  it('opens a song and starts a lesson, saying its title in the language', () => {
    expect(read('отвори за елиза', 'bg')?.command).toEqual({
      kind: 'openSong',
      presetId: 'fur-elise',
    });
    expect(read('lección 2', 'es')?.reply).toBe('Lección 2: El backbeat.');
  });

  it('still takes a command in English, and answers in the language', () => {
    expect(read('play', 'de')?.reply).toBe('Spiele ab. Sag „stopp“, um anzuhalten.');
  });
});

describe('explainLine in other languages', () => {
  it('explains a line in the language, naming its sound as the language does', () => {
    const said = plainTextOf(explainLine('var kick = song.Drum(Drums.Kick909, "x...X...");', 'bg'));
    expect(said).toContain('Променлива с име kick пази нов канал с барабан, който свири Кик 909.');
    expect(said).toContain('8 стъпки, 2 удара (X е силен удар)');
    expect(plainTextOf(explainLine('kick.Volume = 0.8;', 'de'))).toContain(
      'Die Lautstärke geht von 0 bis 1.',
    );
    expect(plainTextOf(explainLine('', 'es'))).toContain('(una línea vacía)');
  });
});
