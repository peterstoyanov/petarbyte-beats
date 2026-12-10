import { Stack, useRouter } from 'expo-router';
import { useCallback, useMemo, type FC } from 'react';

import { ThemeSheet } from '@/features/look/ThemeSheet';
import { useThemeSheet } from '@/features/look/useThemeSheet';
import { useWelcome } from '@/features/onboarding/useWelcome';
import { WelcomeSheet } from '@/features/onboarding/WelcomeSheet';
import { SongList } from '@/features/songs/SongList';
import { useOpenSong } from '@/features/songs/useOpenSong';
import { HeaderButton } from '@/features/songs/HeaderButton';
import { ownHeaderItems } from '@/features/songs/headerItems';
import type { Preset } from '@/presets/catalog';

const SongsScreen: FC = () => {
  const router = useRouter();
  const openSongWithId = useOpenSong();
  const openSong = useCallback((preset: Preset) => openSongWithId(preset.id), [openSongWithId]);
  const openDraft = useCallback(() => router.push('/studio/draft'), [router]);
  const openAbout = useCallback(() => router.push('/about'), [router]);
  const welcome = useWelcome({ openSong: openSongWithId });
  const { show } = welcome;
  const learnButton = useMemo(
    () => <HeaderButton label="Learn" spoken="Learn: ways to start" onPress={show} />,
    [show],
  );
  const looks = useThemeSheet();
  const showLooks = looks.show;
  const lookButton = useMemo(
    () => <HeaderButton label="Look" spoken="Change the look" onPress={showLooks} />,
    [showLooks],
  );
  // iOS 26+ draws the header items, without the glass capsule; Android draws headerLeft and
  // headerRight.
  const renderLook = useCallback(() => lookButton, [lookButton]);
  const renderLearn = useCallback(() => learnButton, [learnButton]);
  const lookItems = useCallback(() => ownHeaderItems(lookButton), [lookButton]);
  const learnItems = useCallback(() => ownHeaderItems(learnButton), [learnButton]);

  return (
    <>
      <Stack.Screen
        options={{
          title: 'PetarByte Beats',
          headerLargeTitle: true,
          headerLeft: renderLook,
          headerRight: renderLearn,
          unstable_headerLeftItems: lookItems,
          unstable_headerRightItems: learnItems,
        }}
      />
      <SongList onOpen={openSong} onOpenDraft={openDraft} onOpenAbout={openAbout} />
      <WelcomeSheet
        isVisible={welcome.isShown}
        onChoose={welcome.choose}
        onOpenBook={welcome.openBook}
        onClose={welcome.close}
      />
      <ThemeSheet
        isVisible={looks.isShown}
        currentId={looks.currentId}
        onPick={looks.pick}
        onClose={looks.close}
      />
    </>
  );
};

// Expo Router finds each route by its file's default export.
export default SongsScreen;
