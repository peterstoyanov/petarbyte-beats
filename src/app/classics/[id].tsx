import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, type FC } from 'react';

import { composerOf, findTheme, type ClassicTheme } from '@/domain/classics/classics';
import type { InstrumentId } from '@/domain/sounds/catalog';
import { CLASSICS_MESSAGES } from '@/features/classics/classicsMessages';
import { ThemeScreen } from '@/features/classics/ThemeScreen';
import { useLanguage } from '@/features/language/LanguageProvider';
import { MissingScreen } from '@/features/missing/MissingScreen';

const ClassicThemeScreen: FC = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { locale } = useLanguage();
  const words = CLASSICS_MESSAGES[locale];
  const theme = findTheme(id);
  const openInStudio = useCallback(
    (opened: ClassicTheme, instrument: InstrumentId) =>
      router.push({
        pathname: '/studio/classic/[id]',
        params: { id: opened.id, instrument },
      }),
    [router],
  );

  const openPlayAlong = useCallback(
    (opened: ClassicTheme) => router.push({ pathname: '/along/[id]', params: { id: opened.id } }),
    [router],
  );

  if (theme === undefined) {
    return (
      <>
        <Stack.Screen options={{ title: words.screenTitle }} />
        <MissingScreen message={words.missing(id)} />
      </>
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: composerOf(theme, locale) }} />
      {/* A new theme starts afresh, with nothing of the one before. */}
      <ThemeScreen
        key={theme.id}
        theme={theme}
        onOpenInStudio={openInStudio}
        onPlayAlong={openPlayAlong}
      />
    </>
  );
};

// Expo Router finds each route by its file's default export.
export default ClassicThemeScreen;
