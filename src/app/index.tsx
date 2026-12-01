import { Stack, useRouter } from 'expo-router';
import { useCallback, type FC } from 'react';

import { useWelcome } from '@/features/onboarding/useWelcome';
import { WelcomeSheet } from '@/features/onboarding/WelcomeSheet';
import { SongList } from '@/features/songs/SongList';
import { useOpenSong } from '@/features/songs/useOpenSong';
import { HeaderButton } from '@/features/songs/HeaderButton';
import type { Preset } from '@/presets/catalog';

const SongsScreen: FC = () => {
  const router = useRouter();
  const openSongWithId = useOpenSong();
  const openSong = useCallback((preset: Preset) => openSongWithId(preset.id), [openSongWithId]);
  const openDraft = useCallback(() => router.push('/studio/draft'), [router]);
  const welcome = useWelcome({ openSong: openSongWithId });
  const { show } = welcome;
  const learnButton = useCallback(
    () => <HeaderButton label="Learn" spoken="Learn: ways to start" onPress={show} />,
    [show],
  );

  return (
    <>
      <Stack.Screen
        options={{ title: 'PetarByte Beats', headerLargeTitle: true, headerRight: learnButton }}
      />
      <SongList onOpen={openSong} onOpenDraft={openDraft} />
      {welcome.isShown && (
        <WelcomeSheet
          onChoose={welcome.choose}
          onOpenBook={welcome.openBook}
          onClose={welcome.close}
        />
      )}
    </>
  );
};

// Expo Router finds each route by its file's default export.
export default SongsScreen;
