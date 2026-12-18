import { LANGUAGE_DETAILS, type CodeLanguage } from './codeLanguages';
import { CPP } from './translate/cpp';
import { JAVA } from './translate/java';
import { JAVASCRIPT, TYPESCRIPT } from './translate/javaScript';
import { PYTHON } from './translate/python';
import {
  doubleQuoted,
  joinTokens,
  tokenize,
  upperFirst,
  type Token,
  type Translator,
} from './translate/tokens';

/**
 * A song's code moves between C# and the other languages piece by piece, and never across a line
 * break: line 7 in Python is line 7 in C#, so a mistake, a lit step or a question about a line
 * points at the same line in every language. Names, numbers and strings are kept as they are; the
 * sounds keep their names too, as the members of the Drums and Instruments a library would offer.
 *
 * Only what differs is changed, each language in its own translator; a comment that names C# code
 * names the language it is now in.
 */

type OtherLanguage = Exclude<CodeLanguage, 'csharp'>;

const TRANSLATORS: Readonly<Record<OtherLanguage, Translator>> = {
  javascript: JAVASCRIPT,
  typescript: TYPESCRIPT,
  python: PYTHON,
  java: JAVA,
  cpp: CPP,
};

/** A song's code in another language, from the C# the app keeps. */
export const fromCSharp = (code: string, language: CodeLanguage): string => {
  if (language === 'csharp') return code;
  const translated = TRANSLATORS[language].fromCSharp(tokenize(code, 'csharp'));
  const comments = renameInComments(translated, CSHARP_CODE, codeNamed(language)).map((token) =>
    token.kind === 'comment'
      ? {
          ...token,
          text: token.text.replace(
            METHOD_CALL,
            (_call, name: string) => `${memberIn(name, language)}(`,
          ),
        }
      : token,
  );
  return joinTokens(comments);
};

/** A song's code in C#, for the app to read, from code in any language. */
export const toCSharp = (code: string, language: CodeLanguage): string => {
  if (language === 'csharp') return code;
  const tokens = tokenize(code, language).map(doubleQuoted);
  const translated = TRANSLATORS[language].toCSharp(tokens);
  const comments = renameInComments(translated, codeNamed(language), CSHARP_CODE).map((token) =>
    token.kind === 'comment'
      ? { ...token, text: token.text.replace(methodCallIn(language), (call) => upperFirst(call)) }
      : token,
  );
  return joinTokens(comments);
};

/** A member of the song or a channel, `Play` or `Volume` in C#, as the language spells it. */
export const memberIn = (name: string, language: CodeLanguage): string =>
  language === 'csharp' ? name : TRANSLATORS[language].member(name);

/** A sound of Drums or Instruments, `Kick808` in C#, as the language spells it. */
export const soundIn = (name: string, language: CodeLanguage): string =>
  language === 'csharp' ? name : TRANSLATORS[language].sound(name);

const CSHARP_CODE = 'C# code';

const codeNamed = (language: CodeLanguage): string => `${LANGUAGE_DETAILS[language].label} code`;

/** The song's methods, which the comments the studio writes name, such as `Play(step, ...)`. */
const METHODS = ['Drum', 'Instrument', 'Pattern', 'Hits', 'Play', 'Arrange'];
const METHOD_CALL = new RegExp(String.raw`\b(${METHODS.join('|')})\(`, 'g');

/** The song's methods called in a comment, as the language spells them, such as `play(`. */
const methodCallIn = (language: CodeLanguage): RegExp =>
  new RegExp(String.raw`\b(${METHODS.map((name) => memberIn(name, language)).join('|')})\(`, 'g');

const renameInComments = (tokens: readonly Token[], from: string, to: string): Token[] =>
  tokens.map((token) =>
    token.kind === 'comment' ? { ...token, text: token.text.replaceAll(from, to) } : token,
  );
