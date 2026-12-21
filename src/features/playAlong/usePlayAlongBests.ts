import { useCallback, useEffect, useRef, useState } from 'react';

import { THEMES } from '@/domain/classics/classics';
import { bestsIn, NO_BESTS, withScore, type PlayAlongBests } from '@/domain/playAlong/bests';
import type { GameScore } from '@/domain/playAlong/game';
import { reportProblem } from '@/platform/reportProblem';
import { filePlayAlongStore, type PlayAlongStore } from '@/storage/playAlongFile';

const THEME_IDS: ReadonlySet<string> = new Set(THEMES.map((theme) => theme.id));

export type PlayAlongBestsValue = {
  readonly bests: PlayAlongBests;
  /** Keeps a game played in time when it beats the theme's best, and says whether it did. */
  readonly keep: (themeId: string, score: GameScore) => boolean;
};

/**
 * The best of each theme played along in time, read as the screen opens and saved as one is
 * beaten. A best kept before the file was read is kept along with what it holds.
 */
export const usePlayAlongBests = (
  store: PlayAlongStore = filePlayAlongStore,
): PlayAlongBestsValue => {
  const [bests, setBests] = useState<PlayAlongBests>(NO_BESTS);
  const latest = useRef<PlayAlongBests>(NO_BESTS);

  useEffect(() => {
    let isCurrent = true;
    store
      .load()
      .then((saved) => {
        if (!isCurrent) return;
        const read = bestsIn(saved, THEME_IDS);
        const merged = Object.entries(latest.current).reduce(
          (all, [id, best]) => withScore(all, id, best),
          read,
        );
        latest.current = merged;
        setBests(merged);
      })
      .catch((error: unknown) =>
        reportProblem('The bests of Play along could not be read.', error),
      );
    return () => {
      isCurrent = false;
    };
  }, [store]);

  const keep = useCallback(
    (themeId: string, score: GameScore) => {
      const next = withScore(latest.current, themeId, score);
      if (next === latest.current) return false;
      latest.current = next;
      setBests(next);
      store
        .save(next)
        .catch((error: unknown) =>
          reportProblem('The bests of Play along could not be saved.', error),
        );
      return true;
    },
    [store],
  );

  return { bests, keep };
};
