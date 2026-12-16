import { useCallback, useMemo } from 'react';

import type { PatternName } from '@/domain/song/ids';
import { SONG_LIMITS } from '@/domain/song/limits';
import type { Notice } from '@/features/notice/useNotice';
import type { SongEditor } from '@/features/studio/useSongEditor';

import type { RenameRefusal } from './RenameDialog';

/** What the studio says when a song has as many patterns as it can, as the web studio does. */
export const PATTERNS_FULL = `${SONG_LIMITS.maxPatterns} patterns at most.`;

type PatternActionsSpec = {
  readonly editor: Pick<SongEditor, 'addPattern' | 'duplicatePattern' | 'renamePattern'>;
  readonly notice: Pick<Notice, 'tell' | 'clear'>;
};

export type PatternActions = {
  readonly add: () => void;
  readonly duplicate: () => void;
  readonly rename: (patternName: PatternName, text: string) => RenameRefusal | undefined;
};

/**
 * The studio's answers to making and renaming a pattern. A pattern made clears the last notice;
 * one past the limit is refused, and says why.
 */
export const usePatternActions = ({ editor, notice }: PatternActionsSpec): PatternActions => {
  const { addPattern, duplicatePattern, renamePattern } = editor;
  const { tell, clear } = notice;

  const tellIfFull = useCallback(
    (isMade: boolean) => (isMade ? clear() : tell(PATTERNS_FULL)),
    [tell, clear],
  );
  const add = useCallback(() => tellIfFull(addPattern()), [tellIfFull, addPattern]);
  const duplicate = useCallback(
    () => tellIfFull(duplicatePattern()),
    [tellIfFull, duplicatePattern],
  );
  const rename = useCallback(
    (patternName: PatternName, text: string) => {
      const status = renamePattern(patternName, text);
      return status === 'renamed' ? undefined : status;
    },
    [renamePattern],
  );

  return useMemo(() => ({ add, duplicate, rename }), [add, duplicate, rename]);
};
