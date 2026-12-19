import { Stack, useRouter } from 'expo-router';
import { useCallback, type FC } from 'react';

import type { ClassicTheme } from '@/domain/classics/classics';
import { CLASSICS_MESSAGES } from '@/features/classics/classicsMessages';
import { NameThatSymphony } from '@/features/classics/NameThatSymphony';
import { useMessages } from '@/features/language/LanguageProvider';

const QuizScreen: FC = () => {
  const router = useRouter();
  const words = useMessages(CLASSICS_MESSAGES);
  const openTheme = useCallback(
    (theme: ClassicTheme) => router.push({ pathname: '/classics/[id]', params: { id: theme.id } }),
    [router],
  );

  return (
    <>
      <Stack.Screen options={{ title: words.quizTitle }} />
      <NameThatSymphony onOpenTheme={openTheme} />
    </>
  );
};

// Expo Router finds each route by its file's default export.
export default QuizScreen;
