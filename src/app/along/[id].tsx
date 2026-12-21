import { Stack, useLocalSearchParams } from 'expo-router';
import { useCallback, type FC } from 'react';

import { composerOf, findTheme } from '@/domain/classics/classics';
import type { GameScore } from '@/domain/playAlong/game';
import { useLanguage, useMessages } from '@/features/language/LanguageProvider';
import { MissingScreen } from '@/features/missing/MissingScreen';
import { PLAY_ALONG_MESSAGES } from '@/features/playAlong/playAlongMessages';
import { PlayAlongScreen } from '@/features/playAlong/PlayAlongScreen';
import { usePlayAlongBests } from '@/features/playAlong/usePlayAlongBests';

/** One theme to play along with, by its id. A link may start a game at once: `?start=in-time`. */
const PlayAlongThemeScreen: FC = () => {
  const { id, start } = useLocalSearchParams<{ id: string; start?: string }>();
  const words = useMessages(PLAY_ALONG_MESSAGES);
  const { locale } = useLanguage();
  const { bests, keep } = usePlayAlongBests();
  const theme = findTheme(id);
  const keepScore = useCallback(
    (score: GameScore) => (theme === undefined ? false : keep(theme.id, score)),
    [keep, theme],
  );

  if (theme === undefined) {
    return (
      <>
        <Stack.Screen options={{ title: words.title }} />
        <MissingScreen message={words.missing(id)} />
      </>
    );
  }
  return (
    <>
      <Stack.Screen options={{ title: composerOf(theme, locale) }} />
      {/* A new theme starts afresh, with nothing of the one before. */}
      <PlayAlongScreen
        key={theme.id}
        theme={theme}
        best={bests[theme.id]}
        onKeep={keepScore}
        {...(start === 'wait' || start === 'in-time' ? { startsWith: start } : {})}
      />
    </>
  );
};

// Expo Router finds each route by its file's default export.
export default PlayAlongThemeScreen;
