import { Stack, useRouter } from 'expo-router';
import { useCallback, type FC } from 'react';

import type { TakeRecordings } from '@/domain/recording/guidedTakes';
import { RecordScreen } from '@/features/record/RecordScreen';
import { useSoundRecording } from '@/features/record/useSoundRecording';
import { openSettings } from '@/platform/openSettings';
import { reportProblem } from '@/platform/reportProblem';

/** Records the person's sounds, then goes on to make beats of them. */
const RecordRoute: FC = () => {
  const router = useRouter();

  const finish = useCallback(
    (recordings: TakeRecordings) => router.replace({ pathname: '/beat', params: recordings }),
    [router],
  );
  const recording = useSoundRecording({ onFinish: finish });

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
