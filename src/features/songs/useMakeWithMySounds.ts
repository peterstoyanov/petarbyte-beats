import { useRouter } from 'expo-router';
import { useCallback } from 'react';

import type { SongRecipe } from '@/domain/composer/composeSong';
import { latestTakes } from '@/domain/recording/guidedTakes';
import { reportProblem } from '@/platform/reportProblem';
import { fileRecordingStore, type RecordingStore } from '@/storage/recordingFiles';

/**
 * Hears a composed song with the person's own sounds: the beat maker makes that song first, its
 * drums played by their latest recording of each sound. Someone who has recorded nothing yet, or
 * whose recordings cannot be read, records first, and the song waits for them on the other side.
 */
export const useMakeWithMySounds = (
  store: RecordingStore = fileRecordingStore,
): ((recipe: SongRecipe) => void) => {
  const router = useRouter();
  return useCallback(
    (recipe: SongRecipe) => {
      const song = { style: recipe.genre, seed: String(recipe.seed) };
      const recordFirst = () => router.push({ pathname: '/record', params: song });
      store
        .names()
        .then((names) => {
          const takes = latestTakes(names);
          if (Object.keys(takes).length === 0) recordFirst();
          else router.push({ pathname: '/beat', params: { ...takes, ...song } });
        })
        .catch((error: unknown) => {
          reportProblem('Your sounds could not be read.', error);
          recordFirst();
        });
    },
    [router, store],
  );
};
