import {
  ENUMS,
  isNamedArgument,
  isSongMade,
  keepName,
  pascalCase,
  previousSolid,
  renameMembers,
  replaceName,
  snakeCase,
  unwrapBraces,
  type Token,
  type Translator,
} from './tokens';

/**
 * C++ declares with `auto`, makes the song by calling it, without `new`, names members in snake
 * case, `release_seconds`, and reaches the sounds through their enum's scope, `Drums::Kick808`.
 * Named arguments are a designated initializer, as C++20 writes them: `{.bpm = 144}`.
 */
export const CPP: Translator = {
  fromCSharp: (source) =>
    designate(scopeSounds(dropNew(replaceName(renameMembers(source, snakeCase), 'var', 'auto')))),
  toCSharp: (source) =>
    addNew(
      replaceName(renameMembers(unscopeSounds(undesignate(source)), pascalCase), 'auto', 'var'),
    ),
  member: snakeCase,
  sound: keepName,
};

const NEW = 'new';
const SCOPE: Token = { kind: 'other', text: '::' };
const DOT: Token = { kind: 'other', text: '.' };
const COLON: Token = { kind: 'other', text: ':' };
const EQUALS: Token = { kind: 'other', text: '=' };
const SPACE: Token = { kind: 'space', text: ' ' };

/** C#'s `new` and the space after it, left out. */
const dropNew = (tokens: readonly Token[]): Token[] =>
  tokens.filter(
    (token, index) =>
      !(token.kind === 'name' && token.text === NEW) &&
      !(token.kind === 'space' && tokens[index - 1]?.text === NEW),
  );

/** `Song(...)` given C#'s `new` back. */
const addNew = (tokens: readonly Token[]): Token[] =>
  tokens.flatMap((token, index) =>
    isSongMade(tokens, index) ? [{ kind: 'name', text: NEW }, SPACE, token] : [token],
  );

/** Whether the token at an index is a list of sounds, `Drums` or `Instruments`. */
const isEnum = (tokens: readonly Token[], index: number): boolean => {
  const token = tokens[index];
  return token?.kind === 'name' && ENUMS.has(token.text);
};

/** `Drums.Kick808` as `Drums::Kick808`. */
const scopeSounds = (tokens: readonly Token[]): Token[] =>
  tokens.map((token, index) => (token.text === '.' && isEnum(tokens, index - 1) ? SCOPE : token));

/** `Drums::Kick808` as `Drums.Kick808`. */
const unscopeSounds = (tokens: readonly Token[]): Token[] =>
  tokens.flatMap((token, index) => {
    if (token.text !== ':') return [token];
    if (tokens[index - 1]?.text === ':' && isEnum(tokens, index - 2)) return [];
    if (tokens[index + 1]?.text === ':' && isEnum(tokens, index - 1)) return [DOT];
    return [token];
  });

/**
 * Named arguments, which come last in a call, as one designated initializer: `Play(0, 4, "C4",
 * velocity: 0.5)` becomes `play(0, 4, "C4", {.velocity = 0.5})`.
 */
const designate = (tokens: readonly Token[]): Token[] => {
  const result: Token[] = [];
  /** For each open parenthesis, whether its named arguments have been opened in braces. */
  const calls: boolean[] = [];
  tokens.forEach((token, index) => {
    if (token.text === '(') calls.push(false);
    if (token.text === ')' && calls.pop() === true) result.push({ kind: 'other', text: '}' });
    if (calls.length > 0 && isNamedArgument(tokens, index, ':')) {
      if (calls.at(-1) === false) result.push({ kind: 'other', text: '{' });
      calls[calls.length - 1] = true;
      result.push(DOT, token);
    } else if (
      token.text === ':' &&
      calls.at(-1) === true &&
      isNamedArgument(tokens, previousSolid(tokens, index), ':')
    ) {
      result.push(SPACE, EQUALS);
    } else {
      result.push(token);
    }
  });
  return result;
};

/** A designated initializer opened again into the call's own arguments. */
const undesignate = (tokens: readonly Token[]): Token[] => {
  const result: Token[] = [];
  tokens.forEach((token, index) => {
    if (isDesignator(tokens, index)) return;
    if (token.text === '=' && isDesignated(tokens, previousSolid(tokens, index))) {
      // The space before the equals sign goes with it.
      if (result.at(-1)?.kind === 'space') result.pop();
      result.push(COLON);
      return;
    }
    result.push(token);
  });
  return unwrapBraces(result);
};

/** What a designator's dot comes after: the brace that opens the initializer, or a comma. */
const DESIGNATOR_AFTER: ReadonlySet<string> = new Set(['{', ',', '(']);

/** Whether the token at an index is a designator's dot: the `.` of `{.bpm = 144}`. */
const isDesignator = (tokens: readonly Token[], index: number): boolean =>
  tokens[index]?.text === '.' &&
  tokens[index + 1]?.kind === 'name' &&
  DESIGNATOR_AFTER.has(tokens[previousSolid(tokens, index)]?.text ?? '');

/** Whether the name at an index is a designator's, given its value: the `bpm` of `.bpm =`. */
const isDesignated = (tokens: readonly Token[], index: number): boolean =>
  isNamedArgument(tokens, index, '=') && isDesignator(tokens, index - 1);
