import type { Locale } from '@/domain/i18n/locales';

import type { Topic } from './topics';

/** How each language asks: words that say nothing about what is asked, and endings to drop. */
type AskingWords = {
  readonly filler: ReadonlySet<string>;
  readonly endings: RegExp;
};

const fillerOf = (words: string): ReadonlySet<string> => new Set(words.split(' '));

/*
 * English's filler words and endings are always left out too, as English's keywords still ask
 * for every topic in every language. An ending is dropped only from a word long enough to keep a
 * stem, so "bass" stays "bass".
 */
const ASKING_WORDS: Readonly<Record<Locale, AskingWords>> = {
  en: {
    filler: fillerOf(
      'a an the is are am do does did how what why when where which who to of in on for and or with my me i it this that can you your there here be please make made about',
    ),
    endings: /(ing|ed|es|s)$/,
  },
  bg: {
    filler: fillerOf(
      'какво как защо кога къде кой коя кое кои е са съм да на в във за и или с със моят моя мой ми ме аз то това онова може мога ли ти твоят там тук бъде моля направя направи прави един една едно се ще',
    ),
    endings: /(ите|ове|ата|ият|ът|та|то|те|ия|а|я|и|о|е)$/,
  },
  es: {
    filler: fillerOf(
      'un una unos unas el la los las lo es son soy qué que cómo como por por qué cuándo dónde cuál quién a de del en para y o con mi me yo esto eso esta este puedes puedo tu tú hay aquí ser favor hacer hago haz sobre se al',
    ),
    endings: /(es|s)$/,
  },
  de: {
    filler: fillerOf(
      'ein eine einen einem einer der die das den dem des ist sind bin was wie warum wann wo welche welcher welches wer zu von in im an auf für und oder mit mein meine mich mir ich es dies diese kann kannst du dein deine da hier sein bitte machen mache mach über man',
    ),
    endings: /(en|er|es|e|n|s)$/,
  },
};

/** A word, as much of it as a question in any of the languages is matched on. */
const SHORTEST_STEM = 3;
/** Letters of every language, digits and the marks a keyword can hold, as in "c#" or "hi-hat". */
const NOT_ASKED = /[^\p{L}\p{N}#+\- ]/gu;
const WORD_EDGE = '[^\\p{L}\\p{N}#]';
/** Each word a keyword has beyond the first counts once more, so a phrase beats a word. */
const PHRASE_SCORE = 3;
const WORD_SCORE = 2;
/** A topic needs at least one word of it in the question. */
const MIN_SCORE = WORD_SCORE;

/**
 * The topic a question asks about, as the web studio's coach finds it: a keyword written in the
 * question scores most, longer phrases more, and the same word with another ending less. A
 * question in another language is read with that language's filler words and endings.
 */
export const findTopic = (
  question: string,
  topics: readonly Topic[],
  locale: Locale = 'en',
): Topic | undefined => {
  const asking = ASKING_WORDS[locale];
  const stem = stemmerOf(asking);
  const text = question.toLowerCase().replace(NOT_ASKED, ' ');
  const words = text
    .split(/\s+/)
    .filter((word) => word.length > 0 && !isFiller(word, asking))
    .map(stem);
  let best: Topic | undefined;
  let bestScore = 0;
  for (const topic of topics) {
    const score = topic.keywords.reduce(
      (sum, keyword) => sum + keywordScore(keyword, text, words, stem),
      0,
    );
    if (score > bestScore) {
      best = topic;
      bestScore = score;
    }
  }
  return bestScore >= MIN_SCORE ? best : undefined;
};

const isFiller = (word: string, asking: AskingWords): boolean =>
  asking.filler.has(word) || ASKING_WORDS.en.filler.has(word);

const stemmerOf =
  ({ endings }: AskingWords) =>
  (word: string): string => {
    const stemmed = word.replace(endings, '');
    return stemmed.length >= SHORTEST_STEM ? stemmed : word;
  };

const keywordScore = (
  keyword: string,
  text: string,
  words: readonly string[],
  stem: (word: string) => string,
): number => {
  const lowered = keyword.toLowerCase();
  if (isWritten(lowered, text)) return PHRASE_SCORE + lowered.split(' ').length;
  return words.includes(stem(lowered)) ? WORD_SCORE : 0;
};

/** A phrase anywhere in the question, or a word standing on its own in it. */
const isWritten = (keyword: string, text: string): boolean => {
  if (keyword.includes(' ')) return text.includes(keyword);
  return new RegExp(`(^|${WORD_EDGE})${escapeRegExp(keyword)}($|${WORD_EDGE})`, 'u').test(text);
};

const escapeRegExp = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
