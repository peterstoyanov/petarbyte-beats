import { useCallback, useMemo, useRef, useState } from 'react';

import { parseSongCode, type SongCode } from '@/domain/csharp/parseSongCode';
import { writeSongCode } from '@/domain/csharp/writeSongCode';
import type { Song } from '@/domain/song/types';

/** Code the user typed, and the song it was read as. */
type TypedCode = {
  readonly song: Song;
  readonly code: SongCode;
};

export type SongCodeState = {
  readonly code: SongCode;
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
 * holds it, so the typed code outlives a switch of tabs.
 */
export const useSongCode = (song: Song): SongCodeState => {
  const [typed, setTyped] = useState<TypedCode | undefined>(undefined);
  const sessions = useRef(0);
  const code = useMemo(
    () => (typed?.song === song ? typed.code : writtenCode(song)),
    [typed, song],
  );
  const keepTyped = useCallback(
    (from: Song, typedCode: SongCode) => setTyped({ song: from, code: typedCode }),
    [],
  );
  const nextSessionKind = useCallback(() => `code:${++sessions.current}`, []);
  return { code, keepTyped, nextSessionKind };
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
