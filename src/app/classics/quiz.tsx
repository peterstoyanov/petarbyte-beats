import { Stack, useRouter } from 'expo-router';
import { useCallback, type FC } from 'react';

import type { ClassicTheme } from '@/domain/classics/classics';
import { NameThatSymphony } from '@/features/classics/NameThatSymphony';

const QuizScreen: FC = () => {
  const router = useRouter();
  const openTheme = useCallback(
    (theme: ClassicTheme) => router.push({ pathname: '/classics/[id]', params: { id: theme.id } }),
    [router],
  );

  return (
    <>
      <Stack.Screen options={{ title: 'Name that symphony' }} />
      <NameThatSymphony onOpenTheme={openTheme} />
    </>
  );
};

// Expo Router finds each route by its file's default export.
export default QuizScreen;
