import {
  dropTrailingCommas,
  isNamedArgument,
  lowerFirst,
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
