import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, type FC } from 'react';

import { composerOf, findTheme, type ClassicTheme } from '@/domain/classics/classics';
import { ThemeScreen } from '@/features/classics/ThemeScreen';
import { MissingScreen } from '@/features/missing/MissingScreen';

const ClassicThemeScreen: FC = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const theme = findTheme(id);
  const openInStudio = useCallback(
    (opened: ClassicTheme) =>
      router.push({ pathname: '/studio/classic/[id]', params: { id: opened.id } }),
    [router],
  );

  if (theme === undefined) {
    return (
      <>
        <Stack.Screen options={{ title: 'Learn the classics' }} />
        <MissingScreen message={`There is no theme called “${id}”.`} />
      </>
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: composerOf(theme) }} />
      {/* A new theme starts afresh, with nothing of the one before. */}
      <ThemeScreen key={theme.id} theme={theme} onOpenInStudio={openInStudio} />
    </>
  );
};

// Expo Router finds each route by its file's default export.
export default ClassicThemeScreen;
