import { Stack, useRouter } from 'expo-router';
import { useCallback, type FC } from 'react';

import type { ClassicTheme } from '@/domain/classics/classics';
import { ClassicsHome } from '@/features/classics/ClassicsHome';
import { CLASSICS_MESSAGES } from '@/features/classics/classicsMessages';
import { useMessages } from '@/features/language/LanguageProvider';

const ClassicsScreen: FC = () => {
  const router = useRouter();
  const words = useMessages(CLASSICS_MESSAGES);
  const openTheme = useCallback(
    (theme: ClassicTheme) => router.push({ pathname: '/classics/[id]', params: { id: theme.id } }),
    [router],
  );
  const openQuiz = useCallback(() => router.push('/classics/quiz'), [router]);

  return (
    <>
      <Stack.Screen options={{ title: words.screenTitle, headerLargeTitle: true }} />
      <ClassicsHome onOpenTheme={openTheme} onOpenQuiz={openQuiz} />
    </>
  );
};

// Expo Router finds each route by its file's default export.
export default ClassicsScreen;
