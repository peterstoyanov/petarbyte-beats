import { useCallback, useEffect, useRef, useState } from 'react';

import type { CodeProblem, SongCode } from '@/domain/csharp/parseSongCode';
import { parseCodeIn } from '@/domain/languages/codeIn';
import type { CodeLanguage } from '@/domain/languages/codeLanguages';
import type { Song } from '@/domain/song/types';

/** How long typing pauses before the code is read, as in the web studio. */
export const READ_DELAY_MS = 250;

/** Phone keyboards turn quotes curly; the code needs them straight. */
const CURLY_QUOTES = [
  [/[“”„‟]/g, '"'],
  [/[‘’‚‛]/g, "'"],
] as const;

/** How editing can end: the code reads, or it has a mistake to put right first. */
export type FinishOutcome = 'finished' | 'has-mistake';

type CodeEditingSpec = {
  readonly initialText: string;
  /** The language the code is typed in. */
  readonly language: CodeLanguage;
  /** Told of every song the code is read as, with the code it was read from. */
  readonly onRead: (song: Song, code: SongCode) => void;
};

export type CodeEditing = {
  readonly text: string;
  /** The first mistake in the code as typed, until it is put right. */
  readonly problem: CodeProblem | undefined;
  readonly change: (text: string) => void;
  /** Reads at once any code typed since the last read, and says whether editing can end. */
  readonly tryFinish: () => FinishOutcome;
};

/**
 * Editing a song's code: it is read once typing pauses, and a song it reads as is passed on, as
 * the web studio's code changes the beat. Code with a mistake leaves the song as it was and says
 * what is wrong. Code typed just before the editor closes is still read.
 */
export const useCodeEditing = ({ initialText, language, onRead }: CodeEditingSpec): CodeEditing => {
  const [text, setText] = useState(initialText);
  const [problem, setProblem] = useState<CodeProblem | undefined>(undefined);
  const latest = useRef({ text: initialText, language, onRead });
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  /** How the code read last time; code not edited yet is the song's own, which reads. */
  const lastOutcome = useRef<FinishOutcome>('finished');

  useEffect(() => {
    latest.current.onRead = onRead;
    latest.current.language = language;
  }, [onRead, language]);

  const readNow = useCallback((): FinishOutcome => {
    clearTimeout(timer.current);
    timer.current = undefined;
    const { text: code, language: typedIn } = latest.current;
    // The text stays as typed, so the cursor never jumps; only the copy read is straightened.
    const parsed = parseCodeIn(straightenQuotes(code), typedIn);
    if (parsed.status === 'failed') {
      setProblem(parsed.problem);
      lastOutcome.current = 'has-mistake';
      return lastOutcome.current;
    }
    setProblem(undefined);
    lastOutcome.current = 'finished';
    latest.current.onRead(parsed.song, { text: code, lines: parsed.lines });
    return lastOutcome.current;
  }, []);

  const change = useCallback(
    (typed: string) => {
      latest.current.text = typed;
      setText(typed);
      clearTimeout(timer.current);
      timer.current = setTimeout(readNow, READ_DELAY_MS);
    },
    [readNow],
  );

  const tryFinish = useCallback(
    (): FinishOutcome => (timer.current === undefined ? lastOutcome.current : readNow()),
    [readNow],
  );

  // Leaving the editor, as by switching tabs, still reads what was typed last.
  useEffect(
    () => () => {
      if (timer.current !== undefined) readNow();
    },
    [readNow],
  );

  return { text, problem, change, tryFinish };
};

const straightenQuotes = (text: string): string =>
  CURLY_QUOTES.reduce((straight, [curly, plain]) => straight.replace(curly, plain), text);
