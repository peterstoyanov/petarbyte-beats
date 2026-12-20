import { useCallback, useMemo } from 'react';

import type { PatternName } from '@/domain/song/ids';
import { SONG_LIMITS } from '@/domain/song/limits';
import { useMessages } from '@/features/language/LanguageProvider';
import type { Notice } from '@/features/notice/useNotice';
import type { SongEditor } from '@/features/studio/useSongEditor';

import { PATTERN_MESSAGES } from './patternMessages';
import type { RenameRefusal } from './RenameDialog';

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
  const words = useMessages(PATTERN_MESSAGES);

  // A song with as many patterns as it can have says so, as the web studio does.
  const tellIfFull = useCallback(
    (isMade: boolean) => (isMade ? clear() : tell(words.full(SONG_LIMITS.maxPatterns))),
    [tell, clear, words],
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
