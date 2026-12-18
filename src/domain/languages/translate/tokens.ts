import { COMMENT_START, type CodeLanguage } from '@/domain/languages/codeLanguages';

/**
 * The pieces every translator works on. Code is cut into comments, strings, names, spaces, line
 * breaks and single other characters; a translator changes, adds or leaves out pieces, and never
 * a line break, so a line keeps its number in every language.
 */
export type TokenKind = 'comment' | 'string' | 'name' | 'space' | 'newline' | 'other';

export type Token = {
  readonly kind: TokenKind;
  readonly text: string;
};

/** How one language is written from C# and read back into it. */
export type Translator = {
  readonly fromCSharp: (tokens: readonly Token[]) => Token[];
  readonly toCSharp: (tokens: readonly Token[]) => Token[];
  /** A member of the song or a channel, `Play` or `ReleaseSeconds` in C#, in the language. */
  readonly member: (name: string) => string;
  /** A sound of Drums or Instruments, `Kick808` in C#, in the language. */
  readonly sound: (name: string) => string;
};

/** The lists of sounds, whose members are named as the sounds are. */
export const ENUMS: ReadonlySet<string> = new Set(['Drums', 'Instruments']);

const DOUBLE_QUOTED = String.raw`"(?:[^"\\\n]|\\.)*"?`;
const SINGLE_QUOTED = String.raw`'(?:[^'\\\n]|\\.)*'?`;

/** Languages where a single quote holds a whole string; in the others it holds one character. */
const SINGLE_QUOTE_STRINGS: ReadonlySet<CodeLanguage> = new Set([
  'javascript',
  'typescript',
  'python',
]);

export const tokenize = (code: string, language: CodeLanguage): Token[] => {
  const comment = COMMENT_START[language] === '#' ? '#' : String.raw`\/\/`;
  const string = SINGLE_QUOTE_STRINGS.has(language)
    ? `${DOUBLE_QUOTED}|${SINGLE_QUOTED}`
    : DOUBLE_QUOTED;
  const pattern = new RegExp(
    String.raw`(${comment}[^\n]*)|(${string})|([A-Za-z_]\w*)|(\n)|([ \t\r]+)|(.)`,
    'g',
  );
  return Array.from(code.matchAll(pattern), (match): Token => {
    const [text, isComment, isString, isName, isNewline, isSpace] = match;
    if (isComment !== undefined) return { kind: 'comment', text };
    if (isString !== undefined) return { kind: 'string', text };
    if (isName !== undefined) return { kind: 'name', text };
    if (isNewline !== undefined) return { kind: 'newline', text };
    if (isSpace !== undefined) return { kind: 'space', text };
    return { kind: 'other', text };
  });
};

/** A string in single quotes, `'x...'`, in the double quotes C# reads, `"x..."`. */
export const doubleQuoted = (token: Token): Token => {
  if (token.kind !== 'string' || !token.text.startsWith("'")) return token;
  const isClosed = token.text.length > 1 && /(?<!\\)(?:\\\\)*'$/.test(token.text);
  const inside = token.text.slice(1, isClosed ? -1 : undefined);
  const text = inside.replace(/\\(.)|"/g, (found, escaped?: string) =>
    escaped === undefined ? '\\"' : escaped === "'" ? "'" : found,
  );
  return { ...token, text: `"${text}${isClosed ? '"' : ''}` };
};

export const joinTokens = (tokens: readonly Token[]): string =>
  tokens.map((token) => token.text).join('');

export const isBlank = (token: Token | undefined): boolean =>
  token?.kind === 'space' || token?.kind === 'newline' || token?.kind === 'comment';

/** The index of the next token that is not space or a comment, from an index on. */
export const nextSolid = (tokens: readonly Token[], from: number): number => {
  let index = from;
  while (index < tokens.length && isBlank(tokens[index])) index += 1;
  return index;
};

/** The index of the last token before an index that is not space or a comment, or -1. */
export const previousSolid = (tokens: readonly Token[], before: number): number => {
  let index = before - 1;
  while (index >= 0 && isBlank(tokens[index])) index -= 1;
  return index;
};

/** The name a member belongs to, when the name at an index comes straight after a dot. */
export const memberOf = (tokens: readonly Token[], index: number): string | undefined => {
  const owner = tokens[index - 2];
  return tokens[index - 1]?.text === '.' && owner?.kind === 'name' ? owner.text : undefined;
};

/** Whether the name at an index names a sound: a member of Drums or Instruments. */
export const isSound = (tokens: readonly Token[], index: number): boolean =>
  ENUMS.has(memberOf(tokens, index) ?? '');

/** A member to rename: a name after a dot, unless it names a sound. */
const isRenamedMember = (tokens: readonly Token[], index: number): boolean =>
  memberOf(tokens, index) !== undefined && !isSound(tokens, index);

/** Whether the name at an index is a named argument: a name followed by the given sign. */
export const isNamedArgument = (tokens: readonly Token[], index: number, sign: string): boolean =>
  tokens[index]?.kind === 'name' && tokens[nextSolid(tokens, index + 1)]?.text === sign;

export const keepName = (name: string): string => name;
export const lowerFirst = (name: string): string => name.charAt(0).toLowerCase() + name.slice(1);
export const upperFirst = (name: string): string => name.charAt(0).toUpperCase() + name.slice(1);
export const snakeCase = (name: string): string =>
  name.replace(/(?<=[a-z0-9])([A-Z])/g, '_$1').toLowerCase();
export const pascalCase = (name: string): string => name.split('_').map(upperFirst).join('');

/** Rewrites each name token that is a member to rename. */
export const renameMembers = (
  tokens: readonly Token[],
  rename: (name: string) => string,
): Token[] =>
  tokens.map((token, index) =>
    token.kind === 'name' && isRenamedMember(tokens, index)
      ? { ...token, text: rename(token.text) }
      : token,
  );

export const replaceName = (tokens: readonly Token[], from: string, to: string): Token[] =>
  tokens.map((token) =>
    token.kind === 'name' && token.text === from ? { ...token, text: to } : token,
  );

export const renameWord = (token: Token, words: ReadonlyMap<string, string>): Token =>
  token.kind === 'name' ? { ...token, text: words.get(token.text) ?? token.text } : token;

/**
 * The braces that gather named arguments, `{ bpm: 120 }`, left out with the spaces just inside
 * them, so the arguments are the call's own again.
 */
export const unwrapBraces = (tokens: readonly Token[]): Token[] =>
  tokens.filter((token, index) => {
    if (token.text === '{') return false;
    if (token.text === '}') return false;
    if (token.kind === 'space' && tokens[index - 1]?.text === '{') return false;
    if (token.kind === 'space' && tokens[index + 1]?.text === '}') return false;
    return true;
  });

const CLOSING_BRACKETS: ReadonlySet<string> = new Set([')', '}']);

/**
 * A comma just before a closing bracket, as Prettier and Black write the last argument, left out:
 * C# allows none there.
 */
export const dropTrailingCommas = (tokens: readonly Token[]): Token[] =>
  tokens.filter(
    (token, index) =>
      token.text !== ',' || !CLOSING_BRACKETS.has(tokens[nextSolid(tokens, index + 1)]?.text ?? ''),
  );

/**
 * A semicolon after every statement that has none, as Python never writes them and JavaScript
 * need not: a statement ends with its line, unless a bracket is still open.
 */
export const terminateStatements = (tokens: readonly Token[]): Token[] => {
  const result: Token[] = [];
  let depth = 0;
  /** Whether the statement now open has any code yet, so it needs a semicolon to end it. */
  let isStatementOpen = false;

  const endStatement = () => {
    if (!isStatementOpen || depth > 0) return;
    // The semicolon goes straight after the statement's last piece, before any space or comment.
    result.splice(previousSolid(result, result.length) + 1, 0, { kind: 'other', text: ';' });
    isStatementOpen = false;
  };

  for (const token of tokens) {
    if (token.kind === 'newline') endStatement();
    result.push(token);
    if (isBlank(token)) continue;
    if (token.text === '(') depth += 1;
    if (token.text === ')') depth = Math.max(0, depth - 1);
    isStatementOpen = token.text !== ';';
  }
  endStatement();
  return result;
};

/** `Song(...)`, which C# makes with `new`. */
export const isSongMade = (tokens: readonly Token[], index: number): boolean => {
  const token = tokens[index];
  return (
    token?.kind === 'name' &&
    token.text === 'Song' &&
    tokens[nextSolid(tokens, index + 1)]?.text === '(' &&
    tokens[previousSolid(tokens, index)]?.text !== 'new'
  );
};
