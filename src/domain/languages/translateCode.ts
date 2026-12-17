import { COMMENT_START, LANGUAGE_DETAILS, type CodeLanguage } from './codeLanguages';

/**
 * A song's code moves between C# and the other languages piece by piece, and never across a line
 * break: line 7 in Python is line 7 in C#, so a mistake, a lit step or a question about a line
 * points at the same line in every language. Names, numbers and strings are kept as they are; the
 * sounds keep their names too, as the members of the Drums and Instruments a library would offer.
 *
 * Only what differs is changed:
 * - `var` is `const` in JavaScript and left out in Python;
 * - named arguments, `bpm: 120`, are an object, `{ bpm: 120 }`, in JavaScript and `bpm=120` in
 *   Python;
 * - members are `Drum` in C#, `drum` in JavaScript and Python, and `release_seconds` in Python
 *   for a longer one;
 * - Python leaves out `new` and the semicolons, writes `True` and `False`, and comments with `#`;
 * - JavaScript and Python may put a string in single quotes, which C# reads in double quotes;
 * - a comment that names C# code names the language it is now in.
 */

type TokenKind = 'comment' | 'string' | 'name' | 'space' | 'newline' | 'other';

type Token = {
  readonly kind: TokenKind;
  readonly text: string;
};

/** A song's code in another language, from the C# the app keeps. */
export const fromCSharp = (code: string, language: CodeLanguage): string => {
  if (language === 'csharp') return code;
  const tokens = tokenize(code, 'csharp');
  const translated =
    language === 'javascript' ? csharpToJavaScript(tokens) : csharpToPython(tokens);
  const comments = renameInComments(
    translated,
    CSHARP_CODE,
    `${LANGUAGE_DETAILS[language].label} code`,
  ).map((token) =>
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
  const translated =
    language === 'javascript' ? javaScriptToCSharp(tokens) : pythonToCSharp(tokens);
  const comments = renameInComments(
    translated,
    `${LANGUAGE_DETAILS[language].label} code`,
    CSHARP_CODE,
  ).map((token) =>
    token.kind === 'comment'
      ? { ...token, text: token.text.replace(methodCallIn(language), (call) => upperFirst(call)) }
      : token,
  );
  return joinTokens(comments);
};

const CSHARP_CODE = 'C# code';

/** The song's methods, which the comments the studio writes name, such as `Play(step, ...)`. */
const METHODS = ['Drum', 'Instrument', 'Pattern', 'Hits', 'Play', 'Arrange'];
const METHOD_CALL = new RegExp(String.raw`\b(${METHODS.join('|')})\(`, 'g');

/** The song's methods called in a comment, as the language spells them, such as `play(`. */
const methodCallIn = (language: CodeLanguage): RegExp =>
  new RegExp(String.raw`\b(${METHODS.map((name) => memberIn(name, language)).join('|')})\(`, 'g');

/** A member of the song or a channel, `Play` or `Volume` in C#, as the language spells it. */
export const memberIn = (name: string, language: CodeLanguage): string => {
  if (language === 'javascript') return lowerFirst(name);
  if (language === 'python') return snakeCase(name);
  return name;
};

const renameInComments = (tokens: readonly Token[], from: string, to: string): Token[] =>
  tokens.map((token) =>
    token.kind === 'comment' ? { ...token, text: token.text.replaceAll(from, to) } : token,
  );

const ENUMS: ReadonlySet<string> = new Set(['Drums', 'Instruments']);

const DOUBLE_QUOTED = String.raw`"(?:[^"\\\n]|\\.)*"?`;
const SINGLE_QUOTED = String.raw`'(?:[^'\\\n]|\\.)*'?`;

const tokenize = (code: string, language: CodeLanguage): Token[] => {
  const comment = COMMENT_START[language] === '#' ? '#' : String.raw`\/\/`;
  // In C# a single quote holds one character, which a song has no use for.
  const string = language === 'csharp' ? DOUBLE_QUOTED : `${DOUBLE_QUOTED}|${SINGLE_QUOTED}`;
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
const doubleQuoted = (token: Token): Token => {
  if (token.kind !== 'string' || !token.text.startsWith("'")) return token;
  const isClosed = token.text.length > 1 && /(?<!\\)(?:\\\\)*'$/.test(token.text);
  const inside = token.text.slice(1, isClosed ? -1 : undefined);
  const text = inside.replace(/\\(.)|"/g, (found, escaped?: string) =>
    escaped === undefined ? '\\"' : escaped === "'" ? "'" : found,
  );
  return { ...token, text: `"${text}${isClosed ? '"' : ''}` };
};

const joinTokens = (tokens: readonly Token[]): string => tokens.map((token) => token.text).join('');

const isBlank = (token: Token | undefined): boolean =>
  token?.kind === 'space' || token?.kind === 'newline' || token?.kind === 'comment';

/** The index of the next token that is not space or a comment, from an index on. */
const nextSolid = (tokens: readonly Token[], from: number): number => {
  let index = from;
  while (index < tokens.length && isBlank(tokens[index])) index += 1;
  return index;
};

/** The index of the last token before an index that is not space or a comment, or -1. */
const previousSolid = (tokens: readonly Token[], before: number): number => {
  let index = before - 1;
  while (index >= 0 && isBlank(tokens[index])) index -= 1;
  return index;
};

/** The name a member belongs to, when the name at an index comes straight after a dot. */
const memberOf = (tokens: readonly Token[], index: number): string | undefined => {
  const owner = tokens[index - 2];
  return tokens[index - 1]?.text === '.' && owner?.kind === 'name' ? owner.text : undefined;
};

/** A member to rename: a name after a dot, unless it names a sound of Drums or Instruments. */
const isRenamedMember = (tokens: readonly Token[], index: number): boolean => {
  const owner = memberOf(tokens, index);
  return owner !== undefined && !ENUMS.has(owner);
};

/** Whether the name at an index is a named argument: a name followed by the given sign. */
const isNamedArgument = (tokens: readonly Token[], index: number, sign: string): boolean =>
  tokens[index]?.kind === 'name' && tokens[nextSolid(tokens, index + 1)]?.text === sign;

const lowerFirst = (name: string): string => name.charAt(0).toLowerCase() + name.slice(1);
const upperFirst = (name: string): string => name.charAt(0).toUpperCase() + name.slice(1);
const snakeCase = (name: string): string =>
  name.replace(/(?<=[a-z0-9])([A-Z])/g, '_$1').toLowerCase();
const pascalCase = (name: string): string => name.split('_').map(upperFirst).join('');

/** Rewrites each name token that is a member to rename. */
const renameMembers = (tokens: readonly Token[], rename: (name: string) => string): Token[] =>
  tokens.map((token, index) =>
    token.kind === 'name' && isRenamedMember(tokens, index)
      ? { ...token, text: rename(token.text) }
      : token,
  );

const replaceName = (tokens: readonly Token[], from: string, to: string): Token[] =>
  tokens.map((token) =>
    token.kind === 'name' && token.text === from ? { ...token, text: to } : token,
  );

const csharpToJavaScript = (source: readonly Token[]): Token[] => {
  const tokens = replaceName(renameMembers(source, lowerFirst), 'var', 'const');
  return wrapNamedArguments(tokens);
};

/**
 * Named arguments, which come last in a call, gathered into one object: `Play(0, 4, "C4",
 * velocity: 0.5)` becomes `play(0, 4, "C4", { velocity: 0.5 })`.
 */
const wrapNamedArguments = (tokens: readonly Token[]): Token[] => {
  const result: Token[] = [];
  /** For each open parenthesis, whether its named arguments have been opened as an object. */
  const calls: boolean[] = [];
  tokens.forEach((token, index) => {
    if (token.text === '(') calls.push(false);
    if (token.text === ')') {
      if (calls.pop() === true) result.push({ kind: 'other', text: ' }' });
    }
    if (calls.length > 0 && calls.at(-1) === false && isNamedArgument(tokens, index, ':')) {
      calls[calls.length - 1] = true;
      result.push({ kind: 'other', text: '{ ' });
    }
    result.push(token);
  });
  return result;
};

const javaScriptToCSharp = (source: readonly Token[]): Token[] => {
  const renamed = renameMembers(
    replaceName(replaceName(dropTrailingCommas(source), 'const', 'var'), 'let', 'var'),
    upperFirst,
  );
  return terminateStatements(unwrapNamedArguments(renamed));
};

/** The object of named arguments opened again into the call's own arguments. */
const unwrapNamedArguments = (tokens: readonly Token[]): Token[] =>
  tokens.filter((token, index) => {
    if (token.text === '{') return false;
    if (token.text === '}') return false;
    // The space just inside the braces goes with them.
    if (token.kind === 'space' && tokens[index - 1]?.text === '{') return false;
    if (token.kind === 'space' && tokens[index + 1]?.text === '}') return false;
    return true;
  });

/** Words Python spells its own way. */
const PYTHON_WORDS: ReadonlyMap<string, string> = new Map([
  ['true', 'True'],
  ['false', 'False'],
]);
const CSHARP_WORDS: ReadonlyMap<string, string> = new Map(
  Array.from(PYTHON_WORDS, ([csharp, python]) => [python, csharp]),
);
/** What C# writes that Python leaves out, with the space after it. */
const LEFT_OUT_IN_PYTHON: ReadonlySet<string> = new Set(['var', 'new']);

const csharpToPython = (source: readonly Token[]): Token[] => {
  const tokens = renameMembers(source, snakeCase);
  const result: Token[] = [];
  let depth = 0;
  tokens.forEach((token, index) => {
    const previous = tokens[index - 1];
    if (token.text === '(') depth += 1;
    if (token.text === ')') depth = Math.max(0, depth - 1);
    if (token.kind === 'comment') {
      result.push({ kind: 'comment', text: `#${token.text.slice(2)}` });
    } else if (token.kind === 'name' && LEFT_OUT_IN_PYTHON.has(token.text)) {
      // Left out.
    } else if (
      token.kind === 'space' &&
      previous !== undefined &&
      LEFT_OUT_IN_PYTHON.has(previous.text)
    ) {
      // The space after what was left out goes with it.
    } else if (token.text === ';') {
      // Python ends a statement with its line.
    } else if (
      token.text === ':' &&
      depth > 0 &&
      isNamedArgument(tokens, previousSolid(tokens, index), ':')
    ) {
      // A named argument's colon, and the space after it, become an equals sign.
      result.push({ kind: 'other', text: '=' });
    } else if (token.kind === 'space' && previous?.text === ':' && result.at(-1)?.text === '=') {
      // The space after the colon went with it.
    } else {
      result.push(renameWord(token, PYTHON_WORDS));
    }
  });
  return result;
};

const renameWord = (token: Token, words: ReadonlyMap<string, string>): Token =>
  token.kind === 'name' ? { ...token, text: words.get(token.text) ?? token.text } : token;

const pythonToCSharp = (source: readonly Token[]): Token[] => {
  const tokens = renameMembers(dropTrailingCommas(source), pascalCase);
  const result: Token[] = [];
  let depth = 0;
  /** Whether no code has come yet in the statement now starting, where `var` may go. */
  let isStatementStart = true;

  tokens.forEach((token, index) => {
    if (token.kind === 'newline' && depth === 0) isStatementStart = true;
    if (token.kind === 'comment') {
      result.push({ kind: 'comment', text: `//${token.text.slice(1)}` });
      return;
    }
    if (isBlank(token)) {
      result.push(token);
      return;
    }
    if (isStatementStart && isNewVariable(tokens, index)) {
      result.push({ kind: 'name', text: 'var' }, { kind: 'space', text: ' ' });
    }
    isStatementStart = false;
    if (token.text === '(') depth += 1;
    if (token.text === ')') depth = Math.max(0, depth - 1);

    if (isSongMade(tokens, index)) {
      result.push({ kind: 'name', text: 'new' }, { kind: 'space', text: ' ' });
    }
    if (
      token.text === '=' &&
      depth > 0 &&
      isNamedArgument(tokens, previousSolid(tokens, index), '=')
    ) {
      // A named argument's equals sign becomes a colon and a space.
      result.push({ kind: 'other', text: ':' }, { kind: 'space', text: ' ' });
    } else {
      result.push(renameWord(token, CSHARP_WORDS));
    }
  });
  return terminateStatements(result);
};

/**
 * A comma just before a closing bracket, as Prettier and Black write the last argument, left out:
 * C# allows none there.
 */
const dropTrailingCommas = (tokens: readonly Token[]): Token[] =>
  tokens.filter(
    (token, index) =>
      token.text !== ',' || !CLOSING_BRACKETS.has(tokens[nextSolid(tokens, index + 1)]?.text ?? ''),
  );

const CLOSING_BRACKETS: ReadonlySet<string> = new Set([')', '}']);

/**
 * A semicolon after every statement that has none, as Python never writes them and JavaScript
 * need not: a statement ends with its line, unless a bracket is still open.
 */
const terminateStatements = (tokens: readonly Token[]): Token[] => {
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

/** A plain name given a value, `kick = ...`, which C# declares with `var`. */
const isNewVariable = (tokens: readonly Token[], index: number): boolean => {
  if (tokens[index]?.kind !== 'name') return false;
  const sign = nextSolid(tokens, index + 1);
  return tokens[sign]?.text === '=' && tokens[sign + 1]?.text !== '=';
};

/** `Song(...)`, which C# makes with `new`. */
const isSongMade = (tokens: readonly Token[], index: number): boolean => {
  const token = tokens[index];
  return (
    token?.kind === 'name' &&
    token.text === 'Song' &&
    tokens[nextSolid(tokens, index + 1)]?.text === '(' &&
    tokens[previousSolid(tokens, index)]?.text !== 'new'
  );
};
