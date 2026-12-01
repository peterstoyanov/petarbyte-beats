import { useCallback, useEffect, useRef, useState } from 'react';

import { parseSongCode, type CodeProblem } from '@/domain/csharp/parseSongCode';
import type { Song } from '@/domain/song/types';

import type { SongCode } from './useSongCode';

/** How long typing pauses before the code is read, as in the web studio. */
export const READ_DELAY_MS = 250;

/** Phone keyboards turn quotes curly; C# needs them straight. */
const CURLY_QUOTES = [
  [/[“”„‟]/g, '"'],
  [/[‘’‚‛]/g, "'"],
] as const;

type CodeEditingSpec = {
  readonly initialText: string;
  /** Told of every song the code is read as, with the code it was read from. */
  readonly onRead: (song: Song, code: SongCode) => void;
};

export type CodeEditing = {
  readonly text: string;
  /** The first mistake in the code as typed, until it is put right. */
  readonly problem: CodeProblem | undefined;
  readonly change: (text: string) => void;
  /**
   * Reads at once any code typed since the last read, rather than after the pause, and says
   * whether the code reads, so editing can end.
   */
  readonly finish: () => boolean;
};

/**
 * Editing a song's code: it is read once typing pauses, and a song it reads as is passed on, as
 * the web studio's code changes the beat. Code with a mistake leaves the song as it was and says
 * what is wrong.
 */
export const useCodeEditing = ({ initialText, onRead }: CodeEditingSpec): CodeEditing => {
  const [text, setText] = useState(initialText);
  const [problem, setProblem] = useState<CodeProblem | undefined>(undefined);
  const latest = useRef({ text: initialText, onRead });
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  /** How the code read last time; code not edited yet is the song's own, which reads. */
  const lastRead = useRef<'parsed' | 'failed'>('parsed');

  useEffect(() => {
    latest.current.onRead = onRead;
  }, [onRead]);

  /** Reads the code typed last, and says whether it reads. */
  const read = useCallback((): boolean => {
    clearTimeout(timer.current);
    timer.current = undefined;
    const { text: code, onRead: tell } = latest.current;
    const parsed = parseSongCode(code);
    lastRead.current = parsed.status;
    if (parsed.status === 'failed') {
      setProblem(parsed.problem);
      return false;
    }
    setProblem(undefined);
    tell(parsed.song, { text: code, lines: parsed.lines });
    return true;
  }, []);

  const change = useCallback(
    (typed: string) => {
      const next = straightenQuotes(typed);
      latest.current.text = next;
      setText(next);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => read(), READ_DELAY_MS);
    },
    [read],
  );

  const finish = useCallback(
    (): boolean => (timer.current === undefined ? lastRead.current === 'parsed' : read()),
    [read],
  );

  useEffect(() => () => clearTimeout(timer.current), []);

  return { text, problem, change, finish };
};

const straightenQuotes = (text: string): string =>
  CURLY_QUOTES.reduce((straight, [curly, plain]) => straight.replace(curly, plain), text);
