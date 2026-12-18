import {
  dropTrailingCommas,
  isNamedArgument,
  keepName,
  lowerFirst,
  nextSolid,
  previousSolid,
  renameMembers,
  replaceName,
  terminateStatements,
  upperFirst,
  type Token,
  type Translator,
} from './tokens';

/**
 * JavaScript writes `const` for `var`, members in lower camel case, `drum`, and gathers the named
 * arguments into one object, `{ bpm: 120 }`. It reads code without semicolons too, and with a
 * comma after the last argument, as Prettier writes it.
 */
export const JAVASCRIPT: Translator = {
  fromCSharp: (source) =>
    wrapNamedArguments(replaceName(renameMembers(source, lowerFirst), 'var', 'const')),
  toCSharp: (source) => {
    const renamed = renameMembers(
      replaceName(replaceName(dropTrailingCommas(source), 'const', 'var'), 'let', 'var'),
      upperFirst,
    );
    return terminateStatements(unwrapNamedArguments(renamed));
  },
  member: lowerFirst,
  sound: keepName,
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

/**
 * TypeScript is JavaScript that names the type of what each line makes, `const kick: Drum =
 * song.drum(...)`, so the reader sees a song, its drums, instruments and patterns for what they
 * are. It reads code that leaves the types out too, as TypeScript itself would.
 */
export const TYPESCRIPT: Translator = {
  fromCSharp: (source) => annotate(JAVASCRIPT.fromCSharp(source)),
  toCSharp: (source) => JAVASCRIPT.toCSharp(dropAnnotations(source)),
  member: lowerFirst,
  sound: keepName,
};

/** The type of what each of the song's makers makes: `song.drum(...)` makes a Drum. */
const MADE_TYPES: ReadonlyMap<string, string> = new Map([
  ['drum', 'Drum'],
  ['instrument', 'Instrument'],
  ['pattern', 'Pattern'],
]);

const DECLARATIONS: ReadonlySet<string> = new Set(['const', 'let']);

/** The type after each declared name that is given something made, `const kick: Drum = ...`. */
const annotate = (tokens: readonly Token[]): Token[] =>
  tokens.flatMap((token, index) => {
    const type = isDeclared(tokens, index) ? madeType(tokens, index) : undefined;
    if (type === undefined) return [token];
    return [
      token,
      { kind: 'other', text: ':' },
      { kind: 'space', text: ' ' },
      { kind: 'name', text: type },
    ];
  });

/** Whether the name at an index is the one a declaration declares, as `kick` in `const kick`. */
const isDeclared = (tokens: readonly Token[], index: number): boolean =>
  tokens[index]?.kind === 'name' &&
  DECLARATIONS.has(tokens[previousSolid(tokens, index)]?.text ?? '');

/**
 * The type of what a declared name is given: a `new Song(...)` is a Song, a `song.drum(...)` a
 * Drum. Anything else has none to write.
 */
const madeType = (tokens: readonly Token[], name: number): string | undefined => {
  const sign = nextSolid(tokens, name + 1);
  if (tokens[sign]?.text !== '=') return undefined;
  const start = nextSolid(tokens, sign + 1);
  if (tokens[start]?.text === 'new') {
    const made = tokens[nextSolid(tokens, start + 1)];
    return made?.kind === 'name' ? made.text : undefined;
  }
  const maker = tokens[start + 2];
  const isCalled =
    tokens[start]?.kind === 'name' &&
    tokens[start + 1]?.text === '.' &&
    tokens[nextSolid(tokens, start + 3)]?.text === '(';
  return isCalled && maker !== undefined ? MADE_TYPES.get(maker.text) : undefined;
};

/** The type after a declared name, `: Drum`, left out with the space inside it. */
const dropAnnotations = (tokens: readonly Token[]): Token[] => {
  const result: Token[] = [];
  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index];
    if (token === undefined) break;
    result.push(token);
    const colon = nextSolid(tokens, index + 1);
    const type = nextSolid(tokens, colon + 1);
    if (isDeclared(tokens, index) && tokens[colon]?.text === ':' && tokens[type]?.kind === 'name') {
      index = type;
    }
  }
  return result;
};
