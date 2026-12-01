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
]);
const TYPES: ReadonlySet<string> = new Set(['Song', 'Drums', 'Instruments']);

/**
 * One alternative per kind of token, tried in this order, as the web studio's highlighter: a
 * comment to the end of the line, a string (even one not closed yet), a char, a number, a name
 * called as a function, any other name, spaces, and any other single character.
 */
const TOKEN_PATTERN =
  /(\/\/.*$)|("(?:[^"\\]|\\.)*"?)|('(?:[^'\\]|\\.)')|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)(?=\s*\()|([A-Za-z_]\w*)|(\s+)|(.)/g;

/** A line of C# code split into the pieces the code view colors. */
export const tokenizeLine = (line: string): readonly CodeToken[] =>
  Array.from(line.matchAll(TOKEN_PATTERN), tokenOf).reduce(mergePlain, []);

const tokenOf = (match: RegExpMatchArray): CodeToken => {
  const [text, comment, string, char, number, called, name] = match;
  if (comment !== undefined) return { kind: 'comment', text };
  if (string !== undefined || char !== undefined) return { kind: 'string', text };
  if (number !== undefined) return { kind: 'number', text };
  if (called !== undefined) return { kind: nameKind(called, 'function'), text };
  if (name !== undefined) return { kind: nameKind(name, 'plain'), text };
  return { kind: 'plain', text };
};

/** A keyword or a type keeps its color wherever it is; any other name takes the given kind. */
const nameKind = (name: string, otherwise: TokenKind): TokenKind => {
  if (KEYWORDS.has(name)) return 'keyword';
  if (TYPES.has(name)) return 'type';
  return otherwise;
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
