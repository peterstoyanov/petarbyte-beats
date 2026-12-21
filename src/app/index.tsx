import { Stack, useRouter } from 'expo-router';
import { useCallback, useState, type FC } from 'react';

import { useDraftState } from '@/features/draft/DraftProvider';
import { useMessages } from '@/features/language/LanguageProvider';
import { LanguageSheet } from '@/features/language/LanguageSheet';
import { ThemeSheet } from '@/features/look/ThemeSheet';
import { useThemeSheet } from '@/features/look/useThemeSheet';
import { useOnboarding } from '@/features/onboarding/OnboardingProvider';
import { useWelcome } from '@/features/onboarding/useWelcome';
import { WelcomeSheet } from '@/features/onboarding/WelcomeSheet';
import { useOpenSong } from '@/features/songs/useOpenSong';
import { FloppyMoment } from '@/features/start/FloppyMoment';
import { Overture } from '@/features/start/Overture';
import { PathChoice } from '@/features/start/PathChoice';
import { StartMenu } from '@/features/start/StartMenu';
import { START_MESSAGES } from '@/features/start/startMessages';
import { useFloppyMoment } from '@/features/start/useFloppyMoment';
import { useTourAction } from '@/features/tour/useTourAction';

/** The empty song a new beat starts from. */
const NEW_BEAT_PRESET_ID = 'empty';

const StartScreen: FC = () => {
  const router = useRouter();
  const words = useMessages(START_MESSAGES);
  const openSong = useOpenSong();
  const draft = useDraftState();
  const welcome = useWelcome({ openSong });
  const looks = useThemeSheet();
  const { isLoaded, path, choosePath } = useOnboarding();
  // The first screen of a first launch, until Begin is pressed. Asked again later, the question
  // comes on its own.
  const [isOvertureOpen, setIsOvertureOpen] = useState(true);
  const [isLanguageOpen, setIsLanguageOpen] = useState(false);
  const openLanguages = useCallback(() => setIsLanguageOpen(true), []);
  const closeLanguages = useCallback(() => setIsLanguageOpen(false), []);

  const openDraft = useCallback(() => router.push('/studio/draft'), [router]);
  const openRecord = useCallback(() => router.push('/record'), [router]);
  const openNewBeat = useCallback(() => openSong(NEW_BEAT_PRESET_ID), [openSong]);
  const openSongs = useCallback(() => router.push('/songs'), [router]);
  const openClassics = useCallback(() => router.push('/classics'), [router]);
  const openPlay = useCallback(() => router.push('/play'), [router]);
  const openTour = useCallback(() => router.push('/tour'), [router]);
  const openManifesto = useCallback(() => router.push('/manifesto'), [router]);
  const floppy = useFloppyMoment();
  const runAction = useTourAction({ onChangeLook: looks.show });
  const { tip, dismiss } = floppy;
  const showFloppysTip = useCallback(() => {
    if (tip === undefined) return;
    dismiss();
    runAction(tip.action);
  }, [tip, dismiss, runAction]);
  const openAbout = useCallback(() => router.push('/about'), [router]);
  const begin = useCallback(() => setIsOvertureOpen(false), []);
  const askPathAgain = useCallback(() => {
    setIsOvertureOpen(false);
    choosePath(undefined);
  }, [choosePath]);

  // Until the answer and the song in progress are read, nothing is drawn, so the question never
  // flashes past and no card arrives after the others.
  if (!isLoaded || draft.status === 'loading') {
    return <Stack.Screen options={{ title: words.screenTitle, headerShown: false }} />;
  }
  if (path === undefined) {
    return (
      <>
        <Stack.Screen options={{ title: words.screenTitle, headerShown: false }} />
        {isOvertureOpen ? <Overture onBegin={begin} /> : <PathChoice onChoose={choosePath} />}
      </>
    );
  }

  return (
    <>
      {/* The menu draws its own headline; the title names this screen in the back button. */}
      <Stack.Screen options={{ title: words.screenTitle, headerShown: false }} />
      <StartMenu
        path={path}
        hasDraft={draft.code !== undefined}
        onContinue={openDraft}
        onRecord={openRecord}
        onNewBeat={openNewBeat}
        onPlay={openPlay}
        onOpenSongs={openSongs}
        onLearn={welcome.show}
        onOpenClassics={openClassics}
        onOpenTour={openTour}
        onOpenManifesto={openManifesto}
        floppy={
          tip === undefined ? undefined : (
            <FloppyMoment tip={tip} onShowMe={showFloppysTip} onDismiss={dismiss} />
          )
        }
        onChangePath={askPathAgain}
        onChangeLook={looks.show}
        onChangeLanguage={openLanguages}
        onOpenAbout={openAbout}
      />
      <WelcomeSheet
        isVisible={welcome.isShown}
        onChoose={welcome.choose}
        onOpenBook={welcome.openBook}
        onClose={welcome.close}
      />
      <LanguageSheet isVisible={isLanguageOpen} onClose={closeLanguages} />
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
