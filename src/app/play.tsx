import { Stack, useRouter } from 'expo-router';
import { useCallback, type FC } from 'react';
import { Alert } from 'react-native';

import { writeSongCode } from '@/domain/csharp/writeSongCode';
import { takeSong, type PlayedNote } from '@/domain/play/take';
import type { InstrumentChannel } from '@/domain/song/types';
import { useDraftActions, useDraftState } from '@/features/draft/DraftProvider';
import { useMessages } from '@/features/language/LanguageProvider';
import { PLAY_MESSAGES } from '@/features/play/playMessages';
import { PlayScreen } from '@/features/play/PlayScreen';

/**
 * Only the keys, on any instrument, and a take of what is played. The take opens in the studio as
 * the song in progress, after asking before it takes the place of another.
 */
const PlayRoute: FC = () => {
  const router = useRouter();
  const draft = useDraftState();
  const { saveDraft } = useDraftActions();
  const words = useMessages(PLAY_MESSAGES);

  const openInStudio = useCallback(
    (channel: InstrumentChannel, notes: readonly PlayedNote[]) => {
      const open = () => {
        saveDraft(writeSongCode(takeSong(channel, notes)));
        router.push('/studio/draft');
      };
      if (draft.status === 'ready' && draft.code === undefined) {
        open();
        return;
      }
      Alert.alert(words.replace, words.replaceAbout, [
        { text: words.cancel, style: 'cancel' },
        { text: words.replaceButton, style: 'destructive', onPress: open },
      ]);
    },
    [draft, router, saveDraft, words],
  );

  return (
    <>
      <Stack.Screen options={{ title: words.title }} />
      <PlayScreen onOpenInStudio={openInStudio} onPlayAlong={() => router.push('/along')} />
    </>
  );
};

// Expo Router finds each route by its file's default export.
export default PlayRoute;
