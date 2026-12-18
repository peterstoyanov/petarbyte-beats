import {
  isBlank,
  isNamedArgument,
  isSound,
  lowerFirst,
  nextSolid,
  renameMembers,
  upperFirst,
  type Token,
  type Translator,
} from './tokens';

/**
 * Java keeps C#'s `var`, `new`, semicolons, comments and double quotes. It names members in lower
 * camel case, `drum`, and the sounds as constants, `Drums.KICK_808`. Java has no named arguments,
 * so they are chained after the call they belong to, as a builder takes them:
 * `song.pattern().bars(4)`.
 */
export const JAVA: Translator = {
  fromCSharp: (source) =>
    chainNamedArguments(spellSounds(renameMembers(source, lowerFirst), constantCase)),
  toCSharp: (source) =>
    spellSounds(renameMembers(unchainNamedArguments(source), upperFirst), pascalFromConstant),
  member: lowerFirst,
  sound: (name) => constantCase(name),
};

/** A sound's name as a Java constant: `OpenHat808` is `OPEN_HAT_808`. */
const constantCase = (name: string): string =>
  name.replace(/(?<=[a-z])(?=[A-Z0-9])|(?<=[0-9])(?=[A-Z])/g, '_').toUpperCase();

/** A constant's name as C# spells the sound, `OPEN_HAT_808` as `OpenHat808`; others as they are. */
const pascalFromConstant = (name: string): string =>
  /^[A-Z][A-Z0-9_]*$/.test(name)
    ? name
        .split('_')
        .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
        .join('')
    : name;

const COMMA: Token = { kind: 'other', text: ',' };
const COLON: Token = { kind: 'other', text: ':' };
const DOT: Token = { kind: 'other', text: '.' };
const OPEN: Token = { kind: 'other', text: '(' };
const CLOSE: Token = { kind: 'other', text: ')' };
const SPACE: Token = { kind: 'space', text: ' ' };

/**
 * The sounds spelt another way, `Kick808` as `KICK_808`. Drums written in a column, each with its
 * steps after the sound, keep their steps lined up: in a run of such lines, every line's steps
 * move as far as the most any sound grew or shrank, so the move back is the same in reverse.
 */
const spellSounds = (tokens: readonly Token[], spell: (name: string) => string): Token[] => {
  const spelt = tokens.map((token, index) =>
    token.kind === 'name' && isSound(tokens, index) ? { ...token, text: spell(token.text) } : token,
  );
  const spacing = stepSpacing(tokens, spelt);
  return spelt.flatMap((token, index) => {
    // The space after a sound's comma is written again below, as wide as its column needs.
    if (token.kind === 'space' && spacing.has(index - 1)) return [];
    const spaces = spacing.get(index) ?? 0;
    return spaces > 0 ? [token, { kind: 'space', text: ' '.repeat(spaces) }] : [token];
  });
};

/** A sound followed by its steps: where its comma is, the spaces after it and how much it grew. */
type SoundWithSteps = {
  readonly comma: number;
  readonly spaces: number;
  readonly growth: number;
};

/** For the comma after each sound that has steps, the spaces to put after it. */
const stepSpacing = (tokens: readonly Token[], spelt: readonly Token[]): Map<number, number> => {
  const runs: SoundWithSteps[][] = [[]];
  let hasSteps = false;
  tokens.forEach((token, index) => {
    if (token.kind === 'newline') {
      if (!hasSteps) runs.push([]);
      hasSteps = false;
      return;
    }
    const found = soundWithSteps(tokens, index);
    if (found === undefined) return;
    const growth = (spelt[index]?.text.length ?? 0) - token.text.length;
    runs.at(-1)?.push({ ...found, growth });
    hasSteps = true;
  });
  const spacing = new Map<number, number>();
  for (const run of runs) {
    const move = run.reduce(
      (most, { growth }) => (Math.abs(growth) > Math.abs(most) ? growth : most),
      0,
    );
    for (const { comma, spaces, growth } of run) {
      spacing.set(comma, Math.max(0, spaces - growth + move));
    }
  }
  return spacing;
};

/** The sound at an index, when its steps come next: `Drums.Kick808,   "x..."`. */
const soundWithSteps = (
  tokens: readonly Token[],
  index: number,
): Omit<SoundWithSteps, 'growth'> | undefined => {
  if (tokens[index]?.kind !== 'name' || !isSound(tokens, index)) return undefined;
  const comma = index + 1;
  if (tokens[comma]?.text !== ',') return undefined;
  const space = tokens[comma + 1];
  const spaces = space?.kind === 'space' ? space.text.length : 0;
  const steps = tokens[comma + (spaces > 0 ? 2 : 1)];
  return steps?.kind === 'string' ? { comma, spaces } : undefined;
};

/**
 * Named arguments, which come last in a call, chained after it: `Play(0, 4, "C4",
 * velocity: 0.5)` becomes `play(0, 4, "C4").velocity(0.5)`.
 */
const chainNamedArguments = (tokens: readonly Token[]): Token[] => {
  const result: Token[] = [];
  /** For each open parenthesis, the calls chained after it, once its named arguments start. */
  const calls: (Token[] | undefined)[] = [];
  /** Where a token goes: into the innermost chain being written, or into the code itself. */
  const output = (): Token[] => calls.findLast((chain) => chain !== undefined) ?? result;

  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index];
    if (token === undefined) break;
    if (token.text === ')' && calls.length > 0) {
      const chain = calls.pop();
      output().push(token, ...(chain === undefined ? [] : closeLink(chain)));
    } else if (calls.length > 0 && isNamedArgument(tokens, index, ':')) {
      const chain = calls.at(-1);
      const blanks = takeSeparator(chain ?? output());
      const links = chain ?? [];
      if (chain !== undefined) links.push(CLOSE);
      links.push(...blanks, DOT, token, OPEN);
      calls[calls.length - 1] = links;
      // The colon goes, and the space after it.
      index = nextSolid(tokens, index + 1);
      if (tokens[index + 1]?.kind === 'space') index += 1;
    } else {
      output().push(token);
      if (token.text === '(') calls.push(undefined);
    }
  }
  return result;
};

/**
 * Takes the comma that ends an argument off the end of the code, with the blanks after it. The
 * blanks are given back when they hold a line break, which must stay; spaces alone go.
 */
const takeSeparator = (code: Token[]): Token[] => {
  const blanks: Token[] = [];
  while (isBlank(code.at(-1))) {
    const blank = code.pop();
    if (blank !== undefined) blanks.unshift(blank);
  }
  if (code.at(-1)?.text === ',') code.pop();
  return blanks.some((blank) => blank.kind === 'newline') ? blanks : [];
};

/** The last chained call closed, before any blanks that ended the call. */
const closeLink = (chain: Token[]): Token[] => {
  const blanks = takeSeparator(chain);
  return [...chain, CLOSE, ...blanks];
};

/**
 * Calls chained after a call, `play(0, 4, "C4").velocity(0.5)`, read back as its named
 * arguments: `play(0, 4, "C4", velocity: 0.5)`.
 */
const unchainNamedArguments = (tokens: readonly Token[]): Token[] => {
  const result: Token[] = [];
  /** For each open parenthesis, whether its call has any arguments yet. */
  const calls: boolean[] = [];

  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index];
    if (token === undefined) break;
    const link = nextSolid(tokens, index + 1);
    const name = tokens[link + 1];
    if (
      token.text === ')' &&
      calls.length > 0 &&
      tokens[link]?.text === '.' &&
      name?.kind === 'name' &&
      tokens[link + 2]?.text === '('
    ) {
      const blanks = tokens.slice(index + 1, link);
      if (calls.at(-1) === true) result.push(COMMA, ...(blanks.length > 0 ? blanks : [SPACE]));
      else result.push(...blanks);
      result.push(name, COLON, SPACE);
      // The call goes on past the chained one's parenthesis, now with an argument.
      calls[calls.length - 1] = true;
      index = link + 2;
      continue;
    }
    if (token.text === ')') calls.pop();
    else if (calls.length > 0 && !isBlank(token)) calls[calls.length - 1] = true;
    if (token.text === '(') calls.push(false);
    result.push(token);
  }
  return result;
};
