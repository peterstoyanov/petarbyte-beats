import { RECORDING_SETTING } from '@/domain/csharp/parse/readRecording';
import {
  parseSongCode,
  type LineInfo,
  type ParseResult,
  type SongCode,
} from '@/domain/csharp/parseSongCode';
import { CHANNEL_SETTINGS, MASTER_SETTINGS } from '@/domain/csharp/vocabulary';

import type { CodeLanguage } from './codeLanguages';
import { fromCSharp, memberIn, toCSharp } from './translateCode';

/**
 * The song's code as shown in a language. The lines stay where they were; a line's steps may
 * start further left or right, so the columns of its steps move with them.
 */
export const codeIn = (code: SongCode, language: CodeLanguage): SongCode => {
  if (language === 'csharp') return code;
  const text = fromCSharp(code.text, language);
  return { text, lines: moveStepColumns(code.lines, code.text, text) };
};

/** Code typed in a language, read as a song, with what each line does and any mistake. */
export const parseCodeIn = (text: string, language: CodeLanguage): ParseResult => {
  if (language === 'csharp') return parseSongCode(text);
  const csharp = toCSharp(text, language);
  const parsed = parseSongCode(csharp);
  if (parsed.status === 'failed') {
    const { line, message } = parsed.problem;
    return { status: 'failed', problem: { line, message: messageIn(message, language) } };
  }
  return { ...parsed, lines: moveStepColumns(parsed.lines, csharp, text) };
};

/**
 * A message about the code, with the code in it written in the language, and the settings it
 * names, such as `Volume`, spelt as the language spells them.
 */
export const messageIn = (message: string, language: CodeLanguage): string =>
  fromCSharp(message, language).replace(SETTING_WORD, (name) => memberIn(name, language));

const SETTING_WORD = new RegExp(
  String.raw`\b(${[
    ...new Set([
      ...CHANNEL_SETTINGS.map((setting) => setting.name),
      ...MASTER_SETTINGS.map((setting) => setting.name),
      RECORDING_SETTING,
    ]),
  ].join('|')})\b`,
  'g',
);

/** How far a line's steps moved between two languages, for every line that has steps. */
const moveStepColumns = (
  lines: readonly (LineInfo | undefined)[],
  fromText: string,
  toText: string,
): (LineInfo | undefined)[] => {
  const fromLines = fromText.split('\n');
  const toLines = toText.split('\n');
  return lines.map((info, index) => {
    if (info?.kind !== 'hits') return info;
    const shift = stepsStart(toLines[index]) - stepsStart(fromLines[index]);
    return { ...info, stepColumns: info.stepColumns.map((column) => column + shift) };
  });
};

/** Where a line's steps open: the first quote after its first comma, as the reader finds them. */
const stepsStart = (line = ''): number => line.indexOf('"', line.indexOf(','));
