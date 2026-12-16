import { useCallback, useMemo, useRef, useState } from 'react';

import { parseSongCode, type SongCode } from '@/domain/csharp/parseSongCode';
import { writeSongCode } from '@/domain/csharp/writeSongCode';
import { codeIn } from '@/domain/languages/codeIn';
import type { CodeLanguage } from '@/domain/languages/codeLanguages';
import type { Song } from '@/domain/song/types';

/** Code the user typed, the song it was read as, and the language it was typed in. */
type TypedCode = {
  readonly song: Song;
  readonly code: SongCode;
  readonly language: CodeLanguage;
};

export type SongCodeState = {
  /** The code in the language the person reads it in. */
  readonly code: SongCode;
  readonly language: CodeLanguage;
  /** Keeps the code as typed, for as long as the song is the one read from it. */
  readonly keepTyped: (song: Song, code: SongCode) => void;
  /**
   * A merging kind of its own for a new session of editing the code, so the songs one session
   * reads undo as one, and never together with another session's.
   */
  readonly nextSessionKind: () => string;
};

/**
 * The code shown for a song: as the user typed it, while the song is the one read from it, and
 * otherwise as the studio writes it, as the web studio does after an edit on the grid. The studio
 * holds it, so the typed code outlives a switch of tabs. Code typed in another language than the
 * one now chosen is written anew in the new one.
 */
export const useSongCode = (song: Song, language: CodeLanguage): SongCodeState => {
  const [typed, setTyped] = useState<TypedCode | undefined>(undefined);
  const sessions = useRef(0);
  const code = useMemo(
    () =>
      typed?.song === song && typed.language === language
        ? typed.code
        : codeIn(writtenCode(song), language),
    [typed, song, language],
  );
  const keepTyped = useCallback(
    (from: Song, typedCode: SongCode) => setTyped({ song: from, code: typedCode, language }),
    [language],
  );
  const nextSessionKind = useCallback(() => `code:${++sessions.current}`, []);
  return { code, language, keepTyped, nextSessionKind };
};

/** The code the studio writes for a song, which always reads; anything else is a writer bug. */
const writtenCode = (song: Song): SongCode => {
  const text = writeSongCode(song);
  const parsed = parseSongCode(text);
  if (parsed.status === 'failed') {
    const { line, message } = parsed.problem;
    throw new Error(`The written code does not read, on line ${line}: ${message}`);
  }
  return { text, lines: parsed.lines };
};
