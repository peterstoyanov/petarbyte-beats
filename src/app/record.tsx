import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, type FC } from 'react';

import { parseBeatRecipe } from '@/domain/beatmaker/makeBeat';
import type { TakeRecordings } from '@/domain/recording/guidedTakes';
import { RecordScreen } from '@/features/record/RecordScreen';
import { useSoundRecording } from '@/features/record/useSoundRecording';
import { openSettings } from '@/platform/openSettings';
import { reportProblem } from '@/platform/reportProblem';

type RecordParams = { style?: string | string[]; seed?: string | string[] };

/**
 * Records the person's sounds, then goes on to make beats of them. A link that names a song's
 * style and seed hands them on, so that song is the first beat of the sounds.
 */
const RecordRoute: FC = () => {
  const router = useRouter();
  const { style, seed } = useLocalSearchParams<RecordParams>();

  const finish = useCallback(
    (recordings: TakeRecordings) => {
      const first = parseBeatRecipe(style, seed);
      const song = first === undefined ? {} : { style: first.style, seed: String(first.seed) };
      router.replace({ pathname: '/beat', params: { ...recordings, ...song } });
    },
    [router, seed, style],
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
