import { Stack, useLocalSearchParams } from 'expo-router';
import { useMemo, type FC } from 'react';

import { composerOf, findTheme } from '@/domain/classics/classics';
import { themeSong } from '@/domain/classics/themeSong';
import { MissingScreen } from '@/features/missing/MissingScreen';
import { useOpenSong } from '@/features/songs/useOpenSong';
import { Studio } from '@/features/studio/Studio';

/** A theme of Learn the classics as a song in the studio, to change and build on. */
const ClassicStudioScreen: FC = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const openSong = useOpenSong();
  const theme = findTheme(id);
  const initialSong = useMemo(
    () => (theme === undefined ? undefined : themeSong(theme).song),
    [theme],
  );

  if (theme === undefined || initialSong === undefined) {
    return (
      <>
        <Stack.Screen options={{ title: 'Studio' }} />
        <MissingScreen message={`There is no theme called “${id}”.`} />
      </>
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: composerOf(theme) }} />
      <Studio key={theme.id} initialSong={initialSong} onOpenSong={openSong} />
    </>
  );
};

// Expo Router finds each route by its file's default export.
export default ClassicStudioScreen;
