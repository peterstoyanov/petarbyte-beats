import { Stack, useRouter } from 'expo-router';
import { useCallback, type FC } from 'react';

import { SongList } from '@/features/songs/SongList';
import { useOpenSong } from '@/features/songs/useOpenSong';
import type { Preset } from '@/presets/catalog';

const SongsScreen: FC = () => {
  const router = useRouter();
  const openSongWithId = useOpenSong();
  const openSong = useCallback((preset: Preset) => openSongWithId(preset.id), [openSongWithId]);
  const openDraft = useCallback(() => router.push('/studio/draft'), [router]);

  return (
    <>
      <Stack.Screen options={{ title: 'PetarByte Beats', headerLargeTitle: true }} />
      <SongList onOpen={openSong} onOpenDraft={openDraft} />
    </>
  );
};

// Expo Router finds each route by its file's default export.
export default SongsScreen;
