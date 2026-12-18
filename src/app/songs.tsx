import { Stack } from 'expo-router';
import { useCallback, type FC } from 'react';

import { SongList } from '@/features/songs/SongList';
import { useMakeWithMySounds } from '@/features/songs/useMakeWithMySounds';
import { useOpenSong } from '@/features/songs/useOpenSong';
import type { Preset } from '@/presets/catalog';

const SongsScreen: FC = () => {
  const openSongWithId = useOpenSong();
  const openSong = useCallback((preset: Preset) => openSongWithId(preset.id), [openSongWithId]);
  const makeWithMySounds = useMakeWithMySounds();

  return (
    <>
      <Stack.Screen options={{ title: 'Songs', headerLargeTitle: true }} />
      <SongList onOpen={openSong} onMakeWithMySounds={makeWithMySounds} />
    </>
  );
};

// Expo Router finds each route by its file's default export.
export default SongsScreen;
