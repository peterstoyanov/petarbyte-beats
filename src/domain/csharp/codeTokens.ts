import type { CodeLanguage } from '@/domain/languages/codeLanguages';

/** What a piece of a code line is, for the code view to color it as the web studio does. */
export type TokenKind = 'comment' | 'string' | 'number' | 'keyword' | 'type' | 'function' | 'plain';

export type CodeToken = {
  readonly kind: TokenKind;
  readonly text: string;
};

const KEYWORDS: ReadonlySet<string> = new Set([
  'var',
  'new',
  'double',
  'int',
  'for',
  'foreach',
  'in',
  'if',
  'true',
  'false',
  'class',
  'void',
  'public',
  'string',
  // JavaScript and Python
  'const',
  'let',
  'True',
  'False',
  'None',
  // C++
  'auto',
]);
const TYPES: ReadonlySet<string> = new Set(['Song', 'Drums', 'Instruments']);
/** What the song makes, which TypeScript names as types; in C# they are methods, as `Drum(`. */
const MADE_TYPES: ReadonlySet<string> = new Set(['Drum', 'Instrument', 'Pattern']);

/**
 * One alternative per kind of token, tried in this order, as the web studio's highlighter: a
 * comment to the end of the line, a string (even one not closed yet), a char, a number, a name
 * called as a function, any other name, spaces, and any other single character.
 */
const TOKEN_PATTERN =
  /(\/\/.*$)|("(?:[^"\\]|\\.)*"?)|('(?:[^'\\]|\\.)')|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)(?=\s*\()|([A-Za-z_]\w*)|(\s+)|(.)/g;
/** The same, for JavaScript and TypeScript, where single quotes hold a whole string. */
const JAVASCRIPT_TOKEN_PATTERN = new RegExp(
  TOKEN_PATTERN.source.replace(String.raw`('(?:[^'\\]|\\.)')`, String.raw`('(?:[^'\\]|\\.)*'?)`),
  TOKEN_PATTERN.flags,
);
/** The same, for Python, whose comments start with #. */
const PYTHON_TOKEN_PATTERN = new RegExp(
  JAVASCRIPT_TOKEN_PATTERN.source.replace(String.raw`(\/\/.*$)`, '(#.*$)'),
  TOKEN_PATTERN.flags,
);
const TOKEN_PATTERNS: Readonly<Record<CodeLanguage, RegExp>> = {
  csharp: TOKEN_PATTERN,
  javascript: JAVASCRIPT_TOKEN_PATTERN,
  typescript: JAVASCRIPT_TOKEN_PATTERN,
  python: PYTHON_TOKEN_PATTERN,
  // Java and C++ write strings and chars as C# does.
  java: TOKEN_PATTERN,
  cpp: TOKEN_PATTERN,
};

/** A line of code split into the pieces the code view colors. */
export const tokenizeLine = (
  line: string,
  language: CodeLanguage = 'csharp',
): readonly CodeToken[] =>
  Array.from(line.matchAll(TOKEN_PATTERNS[language]), tokenOf).reduce(mergePlain, []);

const tokenOf = (match: RegExpMatchArray): CodeToken => {
  const [text, comment, string, char, number, called, name] = match;
  if (comment !== undefined) return { kind: 'comment', text };
  if (string !== undefined || char !== undefined) return { kind: 'string', text };
  if (number !== undefined) return { kind: 'number', text };
  if (called !== undefined) return { kind: nameKind(called, 'function'), text };
  if (name !== undefined)
    return { kind: nameKind(name, MADE_TYPES.has(name) ? 'type' : 'plain'), text };
  return { kind: 'plain', text };
};

/** A keyword or a type keeps its color wherever it is; any other name takes the given kind. */
const nameKind = (name: string, otherwise: TokenKind): TokenKind => {
  if (KEYWORDS.has(name)) return 'keyword';
  if (TYPES.has(name)) return 'type';
  return otherwise;
};

/** A line's tokens either side of one character, and that character as a token of its own. */
export type TokensAround = {
  readonly before: readonly CodeToken[];
  /** The character at the column, with the kind of the token it is in. */
  readonly at: CodeToken | undefined;
  readonly after: readonly CodeToken[];
};

/**
 * Splits a line's tokens around the character at a column, keeping every piece's kind, so one
 * character can be marked without coloring the rest of the line differently.
 */
export const splitTokensAt = (tokens: readonly CodeToken[], column: number): TokensAround => {
  const before: CodeToken[] = [];
  const after: CodeToken[] = [];
  let at: CodeToken | undefined;
  let start = 0;
  for (const token of tokens) {
    const end = start + token.text.length;
    if (end <= column) before.push(token);
    else if (start > column) after.push(token);
    else {
      const offset = column - start;
      pushText(before, token.kind, token.text.slice(0, offset));
      at = { kind: token.kind, text: token.text.charAt(offset) };
      pushText(after, token.kind, token.text.slice(offset + 1));
    }
    start = end;
  }
  return { before, at, after };
};

const pushText = (tokens: CodeToken[], kind: TokenKind, text: string): void => {
  if (text.length > 0) tokens.push({ kind, text });
};

/** Plain pieces in a row become one, so a line is drawn in few pieces. */
const mergePlain = (tokens: CodeToken[], token: CodeToken): CodeToken[] => {
  const last = tokens.at(-1);
  if (last?.kind === 'plain' && token.kind === 'plain') {
    tokens[tokens.length - 1] = { kind: 'plain', text: last.text + token.text };
  } else {
    tokens.push(token);
  }
  return tokens;
};
