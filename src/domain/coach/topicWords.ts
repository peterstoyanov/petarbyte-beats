import { keyNameIn } from '@/domain/classics/themeWords';
import type { Locale } from '@/domain/i18n/locales';

import { translatedText, type CoachWords } from './coachText';
import { TOPICS, type CoachContext, type Topic } from './topics';
import { TOPIC_WORDS_BG } from './topicWordsBg';
import { TOPIC_WORDS_DE } from './topicWordsDe';
import { TOPIC_WORDS_ES } from './topicWordsEs';

type Translated = Exclude<Locale, 'en'>;

/** What an answer in another language can name: the beat, and its key said in the language. */
export type TopicFacts = CoachContext & { readonly key: string };

/** One topic in another language. */
export type TopicWords = {
  /** The words that ask for it in the language; English's still ask for it too. */
  readonly keywords: readonly string[];
  readonly title: string;
  /** The answer's paragraphs of words; its code stays as English writes it. */
  readonly answer: CoachWords | ((facts: TopicFacts) => CoachWords);
  /** The labels of its buttons, in English's order. */
  readonly actions?: readonly string[];
};

/** A language's topics, each found by the title English gives it. */
export type LanguageTopics = Readonly<Record<string, TopicWords>>;

const TOPIC_WORDS: Readonly<Record<Translated, LanguageTopics>> = {
  bg: TOPIC_WORDS_BG,
  es: TOPIC_WORDS_ES,
  de: TOPIC_WORDS_DE,
};

const translatedTopic = (topic: Topic, words: TopicWords | undefined, locale: Locale): Topic => {
  if (words === undefined) return topic;
  const { answer, actions } = words;
  return {
    keywords: [...words.keywords, ...topic.keywords],
    title: words.title,
    answer: (context) => {
      const english = topic.answer(context);
      const said =
        typeof answer === 'function'
          ? answer({ ...context, key: keyNameIn(context.song.key, locale) })
          : answer;
      return translatedText(english, said);
    },
    ...(topic.actions && {
      actions: (context) =>
        (topic.actions?.(context) ?? []).map((action, index) => ({
          ...action,
          label: actions?.[index] ?? action.label,
        })),
    }),
  };
};

const topicsInWords = (locale: Translated): readonly Topic[] =>
  TOPICS.map((topic) => translatedTopic(topic, TOPIC_WORDS[locale][topic.title], locale));

const TRANSLATED_TOPICS: Readonly<Record<Translated, readonly Topic[]>> = {
  bg: topicsInWords('bg'),
  es: topicsInWords('es'),
  de: topicsInWords('de'),
};

/**
 * What the coach can answer in a language: the same topics as English's, asked for in the
 * language's words or in English's, and answered in the language with the same code and buttons.
 */
export const topicsIn = (locale: Locale): readonly Topic[] =>
  locale === 'en' ? TOPICS : TRANSLATED_TOPICS[locale];

/** Every language's topics by English title, for the test that each topic is translated. */
export const TOPIC_TRANSLATIONS = TOPIC_WORDS;
