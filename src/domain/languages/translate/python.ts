import {
  dropTrailingCommas,
  isBlank,
  isNamedArgument,
  isSongMade,
  keepName,
  nextSolid,
  pascalCase,
  previousSolid,
  renameMembers,
  renameWord,
  snakeCase,
  terminateStatements,
  type Token,
  type Translator,
} from './tokens';

/**
 * Python leaves out `var`, `new` and the semicolons, names members in snake case,
 * `release_seconds`, gives named arguments with `=`, writes `True` and `False`, and comments
 * with `#`. It reads a comma after the last argument too, as Black writes it.
 */
export const PYTHON: Translator = {
  fromCSharp: (source) => csharpToPython(source),
  toCSharp: (source) => pythonToCSharp(source),
  member: snakeCase,
  sound: keepName,
};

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

/** A plain name given a value, `kick = ...`, which C# declares with `var`. */
const isNewVariable = (tokens: readonly Token[], index: number): boolean => {
  if (tokens[index]?.kind !== 'name') return false;
  const sign = nextSolid(tokens, index + 1);
  return tokens[sign]?.text === '=' && tokens[sign + 1]?.text !== '=';
};
