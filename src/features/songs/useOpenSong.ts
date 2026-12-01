import { useRouter } from 'expo-router';
import { useCallback } from 'react';

import { studioStartParam, type StudioStart } from '@/features/studio/studioStart';

/**
 * Opens a built-in song in a studio of its own, on top of the screen it is opened from, and maybe
 * with something to do as it opens.
 */
export const useOpenSong = (): ((presetId: string, start?: StudioStart) => void) => {
  const router = useRouter();
  return useCallback(
    (presetId: string, start?: StudioStart) =>
      router.push({
        pathname: '/studio/[id]',
        params:
          start === undefined ? { id: presetId } : { id: presetId, start: studioStartParam(start) },
      }),
    [router],
  );
};
