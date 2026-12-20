import { Redirect, Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useMemo, type FC } from 'react';
import { Alert } from 'react-native';

import { parseBeatRecipe, type BeatRecipe } from '@/domain/beatmaker/makeBeat';
import { TAKE_ROLES, type TakeRecordings, type TakeRole } from '@/domain/recording/guidedTakes';
import { parseRecordingName, type RecordingName } from '@/domain/song/ids';
import { BEAT_MAKER_MESSAGES } from '@/features/beatmaker/beatMakerMessages';
import { BeatMakerScreen } from '@/features/beatmaker/BeatMakerScreen';
import { useBeatMaker } from '@/features/beatmaker/useBeatMaker';
import { useVideoExport } from '@/features/beatmaker/useVideoExport';
import { useDraftActions, useDraftState } from '@/features/draft/DraftProvider';
import { useMessages } from '@/features/language/LanguageProvider';
import { openSettings } from '@/platform/openSettings';
import { reportProblem } from '@/platform/reportProblem';

/** A search parameter, as the router gives it. */
type Param = string | string[] | undefined;

type BeatParams = Partial<Record<keyof TakeRecordings | keyof BeatRecipe, string | string[]>>;

/**
 * Makes beats of the sounds just recorded, and opens the one picked as the song in progress. A
 * link may name a song's style and seed, as the song list does for a song to hear with the
 * person's sounds; that beat comes first.
 */
const BeatRoute: FC = () => {
  const { low, snap, tick, style, seed } = useLocalSearchParams<BeatParams>();
  const recordings = useMemo(() => takeRecordingsFrom(low, snap, tick), [low, snap, tick]);
  const first = useMemo(() => parseBeatRecipe(style, seed), [style, seed]);
  return recordings === undefined ? (
    <Redirect href="/record" />
  ) : (
    <BeatMaker recordings={recordings} first={first} />
  );
};

type BeatMakerProps = {
  readonly recordings: TakeRecordings;
  readonly first: BeatRecipe | undefined;
};

const BeatMaker: FC<BeatMakerProps> = ({ recordings, first }) => {
  const router = useRouter();
  const draft = useDraftState();
  const { saveDraft } = useDraftActions();
  const words = useMessages(BEAT_MAKER_MESSAGES);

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
      Alert.alert(words.replace, words.replaceAbout, [
        { text: words.cancel, style: 'cancel' },
        { text: words.replaceButton, style: 'destructive', onPress: open },
      ]);
    },
    [draft, router, saveDraft, words],
  );
  const maker = useBeatMaker({ recordings, onOpen: openBeat, ...(first && { first }) });
  const video = useVideoExport({
    song: maker.beat?.song,
    recipe: maker.beat?.plan.recipe,
    hookIndex: maker.beat?.plan.hookIndex,
  });

  const showSettings = useCallback(() => {
    openSettings().catch((error: unknown) => reportProblem('Settings could not be opened.', error));
  }, []);

  return (
    <>
      <Stack.Screen options={{ title: words.title }} />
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
