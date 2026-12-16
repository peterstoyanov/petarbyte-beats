import { Redirect, Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useMemo, type FC } from 'react';
import { Alert } from 'react-native';

import type { TakeRecordings } from '@/domain/recording/guidedTakes';
import { parseRecordingName } from '@/domain/song/ids';
import { BeatMakerScreen } from '@/features/beatmaker/BeatMakerScreen';
import { useBeatMaker } from '@/features/beatmaker/useBeatMaker';
import { useDraftActions, useDraftState } from '@/features/draft/DraftProvider';

/** A search parameter, as the router gives it. */
type Param = string | string[] | undefined;

type BeatParams = Partial<Record<keyof TakeRecordings, string | string[]>>;

/** Makes beats of the three sounds just recorded, and opens the one picked as the song in progress. */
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

  return (
    <>
      <Stack.Screen options={{ title: 'Your beat' }} />
      <BeatMakerScreen maker={maker} />
    </>
  );
};

/** The recordings a link names, or undefined if it does not name one of each sound. */
const takeRecordingsFrom = (...params: readonly Param[]): TakeRecordings | undefined => {
  const [low, snap, tick] = params.map(recordingIn);
  return low === undefined || snap === undefined || tick === undefined
    ? undefined
    : { low, snap, tick };
};

const recordingIn = (param: Param) =>
  typeof param === 'string' ? parseRecordingName(param) : undefined;

// Expo Router finds each route by its file's default export.
export default BeatRoute;
