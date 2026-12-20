import { Stack } from 'expo-router';
import { useCallback, type FC } from 'react';

import { useMessages } from '@/features/language/LanguageProvider';
import { SongList } from '@/features/songs/SongList';
import { SONGS_MESSAGES } from '@/features/songs/songsMessages';
import { useMakeWithMySounds } from '@/features/songs/useMakeWithMySounds';
import { useOpenSong } from '@/features/songs/useOpenSong';
import type { Preset } from '@/presets/catalog';

const SongsScreen: FC = () => {
  const openSongWithId = useOpenSong();
  const openSong = useCallback((preset: Preset) => openSongWithId(preset.id), [openSongWithId]);
  const makeWithMySounds = useMakeWithMySounds();
  const words = useMessages(SONGS_MESSAGES);

  return (
    <>
      <Stack.Screen options={{ title: words.title, headerLargeTitle: true }} />
      <SongList onOpen={openSong} onMakeWithMySounds={makeWithMySounds} />
    </>
  );
};

// Expo Router finds each route by its file's default export.
export default SongsScreen;
