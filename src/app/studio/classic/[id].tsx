import { Stack, useLocalSearchParams } from 'expo-router';
import { useMemo, type FC } from 'react';

import { composerOf, findTheme } from '@/domain/classics/classics';
import { themeSong } from '@/domain/classics/themeSong';
import { isInstrumentId } from '@/domain/sounds/catalog';
import { CLASSICS_MESSAGES } from '@/features/classics/classicsMessages';
import { useLanguage } from '@/features/language/LanguageProvider';
import { MissingScreen } from '@/features/missing/MissingScreen';
import { useOpenSong } from '@/features/songs/useOpenSong';
import { Studio } from '@/features/studio/Studio';

/**
 * A theme of Learn the classics as a song in the studio, to change and build on, on the
 * instrument it was last heard on, or its own when the link names none or one that is not.
 */
const ClassicStudioScreen: FC = () => {
  const { id, instrument } = useLocalSearchParams<{ id: string; instrument?: string }>();
  const openSong = useOpenSong();
  const { locale } = useLanguage();
  const words = CLASSICS_MESSAGES[locale];
  const theme = findTheme(id);
  const initialSong = useMemo(
    () =>
      theme === undefined
        ? undefined
        : themeSong(
            theme,
            instrument !== undefined && isInstrumentId(instrument) ? instrument : theme.instrument,
          ).song,
    [theme, instrument],
  );

  if (theme === undefined || initialSong === undefined) {
    return (
      <>
        <Stack.Screen options={{ title: words.studioTitle }} />
        <MissingScreen message={words.missing(id)} />
      </>
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: composerOf(theme, locale) }} />
      <Studio key={theme.id} initialSong={initialSong} onOpenSong={openSong} />
    </>
  );
};

// Expo Router finds each route by its file's default export.
export default ClassicStudioScreen;
