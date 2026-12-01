import { useRouter } from 'expo-router';
import { useCallback } from 'react';

/** Opens a built-in song in a studio of its own, on top of the screen it is opened from. */
export const useOpenSong = (): ((presetId: string) => void) => {
  const router = useRouter();
  return useCallback(
    (presetId: string) => router.push({ pathname: '/studio/[id]', params: { id: presetId } }),
    [router],
  );
};
