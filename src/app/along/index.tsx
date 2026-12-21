import { Stack, useRouter } from 'expo-router';
import { useCallback, type FC } from 'react';

import type { ClassicTheme } from '@/domain/classics/classics';
import { useMessages } from '@/features/language/LanguageProvider';
import { PlayAlongHome } from '@/features/playAlong/PlayAlongHome';
import { PLAY_ALONG_MESSAGES } from '@/features/playAlong/playAlongMessages';
import { usePlayAlongBests } from '@/features/playAlong/usePlayAlongBests';

/** The themes to play along with. */
const PlayAlongHomeScreen: FC = () => {
  const router = useRouter();
  const words = useMessages(PLAY_ALONG_MESSAGES);
  const { bests } = usePlayAlongBests();
  const openTheme = useCallback(
    (theme: ClassicTheme) => router.push({ pathname: '/along/[id]', params: { id: theme.id } }),
    [router],
  );
  return (
    <>
      <Stack.Screen options={{ title: words.title }} />
      <PlayAlongHome bests={bests} onOpenTheme={openTheme} />
    </>
  );
};

// Expo Router finds each route by its file's default export.
export default PlayAlongHomeScreen;
