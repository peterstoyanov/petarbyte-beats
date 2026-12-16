import { Stack, useRouter } from 'expo-router';
import { useCallback, type FC } from 'react';

import { useDraftState } from '@/features/draft/DraftProvider';
import { ThemeSheet } from '@/features/look/ThemeSheet';
import { useThemeSheet } from '@/features/look/useThemeSheet';
import { useWelcome } from '@/features/onboarding/useWelcome';
import { WelcomeSheet } from '@/features/onboarding/WelcomeSheet';
import { useOpenSong } from '@/features/songs/useOpenSong';
import { StartMenu } from '@/features/start/StartMenu';

/** The empty song a new beat starts from. */
const NEW_BEAT_PRESET_ID = 'empty';

const StartScreen: FC = () => {
  const router = useRouter();
  const openSong = useOpenSong();
  const draft = useDraftState();
  const welcome = useWelcome({ openSong });
  const looks = useThemeSheet();

  const openDraft = useCallback(() => router.push('/studio/draft'), [router]);
  const openRecord = useCallback(() => router.push('/record'), [router]);
  const openNewBeat = useCallback(() => openSong(NEW_BEAT_PRESET_ID), [openSong]);
  const openSongs = useCallback(() => router.push('/songs'), [router]);
  const openAbout = useCallback(() => router.push('/about'), [router]);

  return (
    <>
      {/* The menu draws its own headline; the title names this screen in the back button. */}
      <Stack.Screen options={{ title: 'Start', headerShown: false }} />
      <StartMenu
        hasDraft={draft.status === 'ready' && draft.code !== undefined}
        onContinue={openDraft}
        onRecord={openRecord}
        onNewBeat={openNewBeat}
        onOpenSongs={openSongs}
        onLearn={welcome.show}
        onChangeLook={looks.show}
        onOpenAbout={openAbout}
      />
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
export default StartScreen;
