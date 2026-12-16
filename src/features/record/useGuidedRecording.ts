import { useCallback, useEffect, useRef, useState } from 'react';

import { usePlayer } from '@/audio/player/PlayerProvider';
import { askForMicrophone, startTake, type TakeInProgress } from '@/audio/recordings/microphone';
import { writeSongCode } from '@/domain/csharp/writeSongCode';
import {
  nextRecordingName,
  starterBeat,
  TAKE_ROLES,
  takePreview,
  type TakeRole,
} from '@/domain/recording/guidedTakes';
import { shapeTake, waveformBars } from '@/domain/recording/shapeTake';
import type { RecordingName } from '@/domain/song/ids';
import { reportProblem } from '@/platform/reportProblem';
import { fileRecordingStore, type RecordingStore } from '@/storage/recordingFiles';

/** A take stops by itself after this, for a sound is a hit, not a song. */
const AUTO_STOP_MS = 4000;
/** How many bars the take's waveform is drawn with. */
const WAVEFORM_BARS = 32;

/** Where the take of the sound asked for stands. */
export type TakeStatus =
  | { readonly status: 'ready' }
  | { readonly status: 'recording' }
  | {
      readonly status: 'kept';
      readonly recording: RecordingName;
      /** The take's loudness over its length, from 0 to 1, to draw. */
      readonly waveform: readonly number[];
    }
  /** Nothing loud enough was heard. */
  | { readonly status: 'too-quiet' }
  /** The person has not let the app use the microphone. */
  | { readonly status: 'no-microphone' }
  /** The microphone, or the phone's storage, failed. */
  | { readonly status: 'failed' };

type GuidedRecordingSpec = {
  /** Given the code of the beat made of the sounds, once each sound is recorded. */
  readonly onFinish: (code: string) => void;
  readonly store?: RecordingStore;
};

export type GuidedRecording = {
  /** The sound being asked for. */
  readonly role: TakeRole;
  /** Its place among the sounds asked for, from 0. */
  readonly roleIndex: number;
  readonly take: TakeStatus;
  readonly record: () => void;
  readonly stop: () => void;
  /** Plays the take kept, as the beat will play it. */
  readonly listen: () => void;
  /** Throws the take kept away, to record the sound again. */
  readonly redo: () => void;
  /** Keeps the take and asks for the next sound, or makes the beat after the last. */
  readonly next: () => void;
};

/**
 * Records the sounds of a first beat one at a time, as the guided takes ask for them: each take is
 * trimmed to its hit, saved on the phone and played back, and can be done again. With every sound
 * in, the beat made of them is handed on as code.
 */
export const useGuidedRecording = ({
  onFinish,
  store = fileRecordingStore,
}: GuidedRecordingSpec): GuidedRecording => {
  const { getPlayer } = usePlayer();
  const [roleIndex, setRoleIndex] = useState(0);
  const [take, setTake] = useState<TakeStatus>({ status: 'ready' });
  const role = TAKE_ROLES[roleIndex] ?? 'low';

  const inProgress = useRef<Promise<TakeInProgress> | undefined>(undefined);
  const autoStop = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  /** The recordings kept so far, by the sound they are. */
  const kept = useRef<Partial<Record<TakeRole, RecordingName>>>({});
  /**
   * Every name given out here, kept or not: the player holds on to a recording it has read by its
   * name, so a take done again gets a name of its own.
   */
  const named = useRef(new Set<string>());
  const isOnScreen = useRef(true);

  const listenTo = useCallback(
    (recording: RecordingName) => {
      const { song, channel } = takePreview(role, recording);
      getPlayer()
        .audition({ song, channel, velocity: 1 })
        .catch((error: unknown) => reportProblem('The take could not play.', error));
    },
    [getPlayer, role],
  );

  const keep = useCallback(
    async (recorded: TakeInProgress) => {
      const shaped = shapeTake(await recorded.stop());
      if (shaped === undefined) return { status: 'too-quiet' } as const;
      const recording = nextRecordingName(
        role,
        new Set([...(await store.names()), ...named.current]),
      );
      named.current.add(recording);
      await store.save(recording, shaped);
      return {
        status: 'kept',
        recording,
        waveform: waveformBars(shaped.samples, WAVEFORM_BARS),
      } as const;
    },
    [role, store],
  );

  const stop = useCallback(() => {
    clearTimeout(autoStop.current);
    const recording = inProgress.current;
    if (recording === undefined) return;
    inProgress.current = undefined;
    recording.then(keep).then(
      (done) => {
        if (!isOnScreen.current) return;
        if (done.status === 'kept') {
          kept.current[role] = done.recording;
          listenTo(done.recording);
        }
        setTake(done);
      },
      (error: unknown) => {
        reportProblem('The take could not be recorded.', error);
        if (isOnScreen.current) setTake({ status: 'failed' });
      },
    );
  }, [keep, listenTo, role]);

  const record = useCallback(() => {
    if (inProgress.current !== undefined) return;
    const starting = askForMicrophone().then((isAllowed) => {
      if (!isAllowed) throw new MicrophoneRefused();
      return startTake();
    });
    inProgress.current = starting;
    setTake({ status: 'recording' });
    starting.then(
      () => {
        autoStop.current = setTimeout(stop, AUTO_STOP_MS);
      },
      (error: unknown) => {
        inProgress.current = undefined;
        if (error instanceof MicrophoneRefused) {
          if (isOnScreen.current) setTake({ status: 'no-microphone' });
          return;
        }
        reportProblem('The microphone could not start.', error);
        if (isOnScreen.current) setTake({ status: 'failed' });
      },
    );
  }, [stop]);

  const listen = useCallback(() => {
    if (take.status === 'kept') listenTo(take.recording);
  }, [listenTo, take]);

  const redo = useCallback(() => {
    if (take.status === 'kept') {
      delete kept.current[role];
      store.remove(take.recording).catch((error: unknown) => {
        reportProblem('A take done again could not be removed.', error);
      });
    }
    setTake({ status: 'ready' });
  }, [role, store, take]);

  const next = useCallback(() => {
    if (take.status !== 'kept') return;
    const nextIndex = roleIndex + 1;
    if (nextIndex < TAKE_ROLES.length) {
      setRoleIndex(nextIndex);
      setTake({ status: 'ready' });
      return;
    }
    const { low, snap, tick } = kept.current;
    if (low === undefined || snap === undefined || tick === undefined) return;
    onFinish(writeSongCode(starterBeat({ low, snap, tick })));
  }, [onFinish, roleIndex, take]);

  // A take still running when the screen goes is stopped, and thrown away.
  useEffect(() => {
    isOnScreen.current = true;
    return () => {
      isOnScreen.current = false;
      clearTimeout(autoStop.current);
      inProgress.current
        ?.then((recording) => recording.stop())
        .catch(() => {
          // It never started, so there is nothing to stop.
        });
      inProgress.current = undefined;
    };
  }, []);

  return { role, roleIndex, take, record, stop, listen, redo, next };
};

/** The person said no to the microphone: not a failure to report, but something to explain. */
class MicrophoneRefused extends Error {
  override readonly name = 'MicrophoneRefused';
}
