import type { Topic } from './topics';

/** Words that say nothing about what is asked, left out of matching. */
const FILLER_WORDS = new Set(
  'a an the is are am do does did how what why when where which who to of in on for and or with my me i it this that can you your there here be please make made about'.split(
    ' ',
  ),
);
const ENDINGS = /(ing|ed|es|s)$/;
/** Each word a keyword has beyond the first counts once more, so a phrase beats a word. */
const PHRASE_SCORE = 3;
const WORD_SCORE = 2;
/** A topic needs at least one word of it in the question. */
const MIN_SCORE = WORD_SCORE;

/**
 * The topic a question asks about, as the web studio's coach finds it: a keyword written in the
 * question scores most, longer phrases more, and the same word with another ending less.
 */
export const findTopic = (question: string, topics: readonly Topic[]): Topic | undefined => {
  const text = question.toLowerCase().replace(/[^a-z0-9#+\- ]/g, ' ');
  const words = text
    .split(/\s+/)
    .filter((word) => word.length > 0 && !FILLER_WORDS.has(word))
    .map(stem);
  let best: Topic | undefined;
  let bestScore = 0;
  for (const topic of topics) {
    const score = topic.keywords.reduce(
      (sum, keyword) => sum + keywordScore(keyword, text, words),
      0,
    );
    if (score > bestScore) {
      best = topic;
      bestScore = score;
    }
  }
  return bestScore >= MIN_SCORE ? best : undefined;
};

const keywordScore = (keyword: string, text: string, words: readonly string[]): number => {
  const lowered = keyword.toLowerCase();
  if (isWritten(lowered, text)) return PHRASE_SCORE + lowered.split(' ').length;
  return words.includes(stem(lowered)) ? WORD_SCORE : 0;
};

/** A phrase anywhere in the question, or a word standing on its own in it. */
const isWritten = (keyword: string, text: string): boolean => {
  if (keyword.includes(' ')) return text.includes(keyword);
  return new RegExp(`(^|[^a-z0-9#])${escapeRegExp(keyword)}($|[^a-z0-9#])`).test(text);
};

const stem = (word: string): string => word.replace(ENDINGS, '');

const escapeRegExp = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
