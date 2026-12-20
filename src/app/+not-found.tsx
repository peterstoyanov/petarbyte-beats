import { Stack } from 'expo-router';
import type { FC } from 'react';

import { useMessages } from '@/features/language/LanguageProvider';
import { MISSING_MESSAGES } from '@/features/missing/missingMessages';
import { MissingScreen } from '@/features/missing/MissingScreen';

/** Any address the app has no screen for, as from an old or mistyped link. */
const NotFoundScreen: FC = () => {
  const words = useMessages(MISSING_MESSAGES);
  return (
    <>
      <Stack.Screen options={{ title: words.notFound }} />
      <MissingScreen message={words.nothingHere} />
    </>
  );
};

// Expo Router finds each route by its file's default export.
export default NotFoundScreen;
