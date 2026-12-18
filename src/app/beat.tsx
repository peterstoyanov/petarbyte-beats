import { Redirect, Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useMemo, type FC } from 'react';
import { Alert } from 'react-native';

import { TAKE_ROLES, type TakeRecordings, type TakeRole } from '@/domain/recording/guidedTakes';
import { parseRecordingName, type RecordingName } from '@/domain/song/ids';
import { BeatMakerScreen } from '@/features/beatmaker/BeatMakerScreen';
import { useBeatMaker } from '@/features/beatmaker/useBeatMaker';
import { useVideoExport } from '@/features/beatmaker/useVideoExport';
import { useDraftActions, useDraftState } from '@/features/draft/DraftProvider';
import { openSettings } from '@/platform/openSettings';
import { reportProblem } from '@/platform/reportProblem';

/** A search parameter, as the router gives it. */
type Param = string | string[] | undefined;

type BeatParams = Partial<Record<keyof TakeRecordings, string | string[]>>;

/** Makes beats of the sounds just recorded, and opens the one picked as the song in progress. */
const BeatRoute: FC = () => {
  const { low, snap, tick } = useLocalSearchParams<BeatParams>();
  const recordings = useMemo(() => takeRecordingsFrom(low, snap, tick), [low, snap, tick]);
  return recordings === undefined ? (
    <Redirect href="/record" />
  ) : (
    <BeatMaker recordings={recordings} />
  );
};

const BeatMaker: FC<{ readonly recordings: TakeRecordings }> = ({ recordings }) => {
  const router = useRouter();
  const draft = useDraftState();
  const { saveDraft } = useDraftActions();

  const openBeat = useCallback(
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
        'This beat takes the place of the song you were working on.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Replace', style: 'destructive', onPress: open },
        ],
      );
    },
    [draft, router, saveDraft],
  );
  const maker = useBeatMaker({ recordings, onOpen: openBeat });
  const video = useVideoExport({
    song: maker.beat?.song,
    style: maker.beat?.plan.recipe.style,
    hookIndex: maker.beat?.plan.hookIndex,
  });

  const showSettings = useCallback(() => {
    openSettings().catch((error: unknown) => reportProblem('Settings could not be opened.', error));
  }, []);

  return (
    <>
      <Stack.Screen options={{ title: 'Your beat' }} />
      <BeatMakerScreen maker={maker} video={video} onOpenSettings={showSettings} />
    </>
  );
};

/**
 * The recordings a link names, or undefined unless it names at least one, and only recordings.
 * A sound left out plays its drum.
 */
const takeRecordingsFrom = (...params: readonly Param[]): TakeRecordings | undefined => {
  const recordings: Partial<Record<TakeRole, RecordingName>> = {};
  for (const [index, role] of TAKE_ROLES.entries()) {
    const param = params[index];
    if (param === undefined) continue;
    const recording = recordingIn(param);
    if (recording === undefined) return undefined;
    recordings[role] = recording;
  }
  return Object.keys(recordings).length === 0 ? undefined : recordings;
};

const recordingIn = (param: string | string[]) =>
  typeof param === 'string' ? parseRecordingName(param) : undefined;

// Expo Router finds each route by its file's default export.
export default BeatRoute;
