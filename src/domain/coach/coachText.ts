/**
 * What the coach says, written as the web studio writes it: paragraphs of plain words with
 * **bold** for a term and `backticks` for code in a sentence, and blocks of code on their own.
 */
export type CoachParagraph = string | { readonly code: string };
export type CoachText = readonly CoachParagraph[];

export type SpanStyle = 'plain' | 'bold' | 'code';
export type Span = {
  readonly text: string;
  readonly style: SpanStyle;
};

/** A bold term or a bit of code; whatever lies between them is plain. */
const MARKED = /\*\*([^*]+)\*\*|`([^`]+)`/g;

/** A paragraph's words in the order they are read, each with its style. */
export const spansOf = (paragraph: string): Span[] => {
  const spans: Span[] = [];
  let plainFrom = 0;
  for (const match of paragraph.matchAll(MARKED)) {
    pushPlain(spans, paragraph.slice(plainFrom, match.index));
    const [whole, bold, code] = match;
    spans.push(
      bold === undefined ? { text: code ?? '', style: 'code' } : { text: bold, style: 'bold' },
    );
    plainFrom = match.index + whole.length;
  }
  pushPlain(spans, paragraph.slice(plainFrom));
  return spans;
};

const pushPlain = (spans: Span[], text: string): void => {
  if (text.length > 0) spans.push({ text, style: 'plain' });
};

/** The coach's words as plain text, as a screen reader or a test reads them. */
export const plainTextOf = (text: CoachText): string =>
  text
    .map((paragraph) =>
      typeof paragraph === 'string'
        ? spansOf(paragraph)
            .map((span) => span.text)
            .join('')
        : paragraph.code,
    )
    .join('\n');

/** The coach's words in another language: its paragraphs of words, its code as English has it. */
export type CoachWords = readonly string[];

/**
 * English's text with each paragraph of words taken in turn from a translation, and its blocks of
 * code kept, since code reads the same in every language. A translation with a paragraph too few
 * keeps English's there, so the coach never falls silent.
 */
export const translatedText = (english: CoachText, words: CoachWords): CoachText => {
  let next = 0;
  return english.map((paragraph) => {
    if (typeof paragraph !== 'string') return paragraph;
    const translated = words[next] ?? paragraph;
    next += 1;
    return translated;
  });
};

/** How many paragraphs of words a text has, which its translation must match. */
export const wordCountOf = (text: CoachText): number =>
  text.filter((paragraph) => typeof paragraph === 'string').length;
