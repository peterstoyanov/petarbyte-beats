import { Stack, useRouter } from 'expo-router';
import { useCallback, type FC } from 'react';
import { Alert } from 'react-native';

import { useDraftActions, useDraftState } from '@/features/draft/DraftProvider';
import { RecordScreen } from '@/features/record/RecordScreen';
import { useGuidedRecording } from '@/features/record/useGuidedRecording';
import { openSettings } from '@/platform/openSettings';
import { reportProblem } from '@/platform/reportProblem';

/** Records three sounds and opens the beat made of them as the song in progress. */
const RecordRoute: FC = () => {
  const router = useRouter();
  const draft = useDraftState();
  const { saveDraft } = useDraftActions();

  const finish = useCallback(
    (code: string) => {
      const open = () => {
        saveDraft(code);
        router.replace('/studio/draft');
      };
      if (draft.status === 'ready' && draft.code === undefined) {
        open();
        return;
      }
      Alert.alert(
        'Replace your song?',
        'The beat of your sounds takes the place of the song you were working on.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Replace', style: 'destructive', onPress: open },
        ],
      );
    },
    [draft, router, saveDraft],
  );
  const recording = useGuidedRecording({ onFinish: finish });

  const showSettings = useCallback(() => {
    openSettings().catch((error: unknown) => reportProblem('Settings could not be opened.', error));
  }, []);

  return (
    <>
      <Stack.Screen options={{ title: 'Your sounds' }} />
      <RecordScreen recording={recording} onOpenSettings={showSettings} />
    </>
  );
};

// Expo Router finds each route by its file's default export.
export default RecordRoute;
