import { useCallback, useMemo, useState } from 'react';

import { parseSongCode, type LineInfo } from '@/domain/csharp/parseSongCode';
import { writeSongCode } from '@/domain/csharp/writeSongCode';
import type { Song } from '@/domain/song/types';

/** A song's code, and what each of its lines plays, for lighting it up. */
export type SongCode = {
  readonly text: string;
  readonly lines: readonly (LineInfo | undefined)[];
};

/** Code the user typed, and the song it was read as. */
type TypedCode = {
  readonly song: Song;
  readonly code: SongCode;
};

export type SongCodeState = {
  readonly code: SongCode;
  /** Keeps the code as typed, for as long as the song is the one read from it. */
  readonly keepTyped: (song: Song, code: SongCode) => void;
};

/**
 * The code shown for a song: as the user typed it, while the song is the one read from it, and
 * otherwise as the studio writes it, as the web studio does after an edit on the grid.
 */
export const useSongCode = (song: Song): SongCodeState => {
  const [typed, setTyped] = useState<TypedCode | undefined>(undefined);
  const code = useMemo(
    () => (typed?.song === song ? typed.code : writtenCode(song)),
    [typed, song],
  );
  const keepTyped = useCallback(
    (from: Song, typedCode: SongCode) => setTyped({ song: from, code: typedCode }),
    [],
  );
  return { code, keepTyped };
};

const writtenCode = (song: Song): SongCode => {
  const text = writeSongCode(song);
  const parsed = parseSongCode(text);
  return { text, lines: parsed.status === 'parsed' ? parsed.lines : [] };
};
