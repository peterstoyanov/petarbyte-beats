import { CSHARP_SOUND_NAMES } from '@/domain/csharp/vocabulary';
import { isDrumId, isInstrumentId } from '@/domain/sounds/catalog';

import type { CodeLanguage } from './codeLanguages';
import { soundIn } from './translateCode';

/** A cursor or a selection in a text, as start and end offsets. */
export type TextSelection = {
  readonly start: number;
  readonly end: number;
};

/** The text after an insert, and where the cursor goes: just after what went in. */
export type Inserted = {
  readonly text: string;
  readonly cursor: number;
};

/**
 * Puts text in place of the selection, or at the cursor, as a key would. `replacing` takes that
 * many characters before the selection out as well, so a sound name half typed is finished
 * rather than repeated.
 */
export const insertText = (
  text: string,
  selection: TextSelection,
  inserted: string,
  replacing = 0,
): Inserted => {
  const from = Math.max(0, selection.start - replacing);
  return {
    text: text.slice(0, from) + inserted + text.slice(selection.end),
    cursor: from + inserted.length,
  };
};

/** The characters the code needs most that a phone keyboard hides behind its second page. */
export const codeSymbols = (language: CodeLanguage): readonly string[] =>
  language === 'python' ? PYTHON_SYMBOLS : SYMBOLS;

const SYMBOLS = ['"', 'x', '.', '(', ')', ',', '=', ';', '|'] as const;
const PYTHON_SYMBOLS = SYMBOLS.filter((symbol) => symbol !== ';');

/** Sound names that finish what is typed before the cursor, and how much of it they replace. */
export type SoundSuggestions = {
  readonly names: readonly string[];
  /** The characters of the name already typed. */
  readonly typed: number;
};

const MOST_SUGGESTIONS = 12;
/** A list of sounds and the start of a sound's name: `Drums.Kick`, or `Drums::Kick` in C++. */
const SOUND_MEMBER = /\b(Drums|Instruments)(?:\.|::)(\w*)$/;

/**
 * After `Drums.` or `Instruments.`, the names of the sounds that start with what is typed of one,
 * as the language spells them. Nothing anywhere else.
 */
export const soundSuggestions = (before: string, language: CodeLanguage): SoundSuggestions => {
  const match = SOUND_MEMBER.exec(before);
  if (match === null) return { names: [], typed: 0 };
  const [, list, typed = ''] = match;
  const isWanted = list === 'Drums' ? isDrumId : isInstrumentId;
  const start = typed.toLowerCase();
  const names = Object.entries(CSHARP_SOUND_NAMES)
    .filter(([id]) => isWanted(id))
    .map(([, name]) => soundIn(name, language))
    .filter((name) => name.toLowerCase().startsWith(start))
    .slice(0, MOST_SUGGESTIONS);
  return { names, typed: typed.length };
};
