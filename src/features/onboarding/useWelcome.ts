import { openURL } from 'expo-linking';
import { useCallback, useMemo, useState } from 'react';

import { BOOK_URL } from '@/domain/coach/bookLink';
import { CODE_LESSON, FIRST_LESSON } from '@/domain/coach/lessons';
import type { StudioStart } from '@/features/studio/studioStart';

import { useOnboarding } from './OnboardingProvider';
import type { WelcomeChoice } from './WelcomeSheet';

/** Where each start of the welcome opens, as the web studio's welcome does. */
const STARTS = {
  listen: { presetId: 'neon-rooftop', start: { kind: 'listen' } },
  'first-beat': { presetId: 'empty', start: { kind: 'lesson', lesson: FIRST_LESSON } },
  code: { presetId: 'empty', start: { kind: 'lesson', lesson: CODE_LESSON } },
  producer: { presetId: 'neon-rooftop', start: undefined },
} as const satisfies Record<WelcomeChoice, { presetId: string; start: StudioStart | undefined }>;

type WelcomeSpec = {
  readonly openSong: (presetId: string, start?: StudioStart) => void;
};

export type Welcome = {
  readonly isShown: boolean;
  readonly show: () => void;
  readonly choose: (choice: WelcomeChoice) => void;
  readonly openBook: () => void;
  readonly close: () => void;
};

/**
 * The welcome, shown by itself the first time the app opens and again whenever Learn is pressed.
 * Any way out of it counts as seen.
 */
export const useWelcome = ({ openSong }: WelcomeSpec): Welcome => {
  const { isLoaded, isWelcomed, markWelcomed } = useOnboarding();
  const [isAsked, setIsAsked] = useState(false);
  const isShown = isAsked || (isLoaded && !isWelcomed);

  const close = useCallback(() => {
    setIsAsked(false);
    if (!isWelcomed) markWelcomed();
  }, [isWelcomed, markWelcomed]);
  // A quick second tap on the closing welcome opens nothing more.
  const choose = useCallback(
    (choice: WelcomeChoice) => {
      if (!isShown) return;
      close();
      const { presetId, start } = STARTS[choice];
      openSong(presetId, start);
    },
    [isShown, close, openSong],
  );
  const show = useCallback(() => setIsAsked(true), []);
  const openBook = useCallback(() => {
    openURL(BOOK_URL).catch((error: unknown) => {
      if (__DEV__) console.warn('The book could not be opened.', error);
    });
  }, []);

  return useMemo(
    () => ({ isShown, show, choose, openBook, close }),
    [isShown, show, choose, openBook, close],
  );
};
