import { useCallback, useEffect, useRef, useState } from 'react';

import { usePlayer } from '@/audio/player/PlayerProvider';
import { askForMicrophone, startTake, type TakeInProgress } from '@/audio/recordings/microphone';
import {
  nextRecordingName,
  TAKE_ROLES,
  takePreview,
  type TakeRecordings,
  type TakeRole,
} from '@/domain/recording/guidedTakes';
import { shapeTake, waveformBars } from '@/domain/recording/shapeTake';
import { roleOf, traitsOf } from '@/domain/recording/soundRole';
import type { RecordingName } from '@/domain/song/ids';
import { reportProblem } from '@/platform/reportProblem';
import { fileRecordingStore, type RecordingStore } from '@/storage/recordingFiles';

/** A take stops by itself after this, for a sound is a hit, not a song. */
const AUTO_STOP_MS = 4000;
/** How many bars a take's waveform is drawn with. */
const WAVEFORM_BARS = 32;

/** A take kept for a role. */
export type KeptTake = {
  readonly recording: RecordingName;
  /** The take's loudness over its length, from 0 to 1, to draw. */
  readonly waveform: readonly number[];
};

/** The take kept for each role so far. */
export type Slots = Readonly<Partial<Record<TakeRole, KeptTake>>>;

/** Where the take being made stands. */
export type TakeStatus =
  | { readonly status: 'ready' }
  | { readonly status: 'recording' }
  /** The last take was kept, in the role it sounded like. */
  | { readonly status: 'kept'; readonly role: TakeRole }
  /** Nothing loud enough was heard. */
  | { readonly status: 'too-quiet' }
  /** The person has not let the app use the microphone. */
  | { readonly status: 'no-microphone' }
  /** The microphone, or the phone's storage, failed. */
  | { readonly status: 'failed' };

type SoundRecordingSpec = {
  /** Given the recordings kept, once the person asks for beats of them. */
  readonly onFinish: (recordings: TakeRecordings) => void;
  readonly store?: RecordingStore;
};

export type SoundRecording = {
  readonly slots: Slots;
  readonly take: TakeStatus;
  readonly record: () => void;
  readonly stop: () => void;
  /** Plays a role's take, as the beat will play it. */
  readonly listen: (role: TakeRole) => void;
  /** Moves a role's take to the next role, trading places with any take there. */
  readonly move: (role: TakeRole) => void;
  /** Throws a role's take away. */
  readonly remove: (role: TakeRole) => void;
  /** Whether there is a take to make beats of. */
  readonly canMakeBeats: boolean;
  readonly makeBeats: () => void;
};

/**
 * Records sounds in any order. Each take is trimmed to its hit, sorted into the role it sounds
 * like, a low thump, a sharp crack or a short tick, saved on the phone and played back. A take
 * in a role already filled takes its place, and a take sorted wrongly can be moved. Any sound
 * recorded is enough for beats: a role with none plays its drum.
 */
export const useSoundRecording = ({
  onFinish,
  store = fileRecordingStore,
}: SoundRecordingSpec): SoundRecording => {
  const { getPlayer } = usePlayer();
  const [slots, setSlots] = useState<Slots>({});
  const [take, setTake] = useState<TakeStatus>({ status: 'ready' });

  /** The slots as last changed, for a take that ends before the screen shows the change. */
  const latestSlots = useRef<Slots>({});
  const inProgress = useRef<Promise<TakeInProgress> | undefined>(undefined);
  const autoStop = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  /**
   * Every name given out here, kept or not: the player holds on to a recording it has read by its
   * name, so a new take gets a name of its own.
   */
  const named = useRef(new Set<string>());
  const isOnScreen = useRef(true);

  const changeSlots = useCallback((changed: Slots) => {
    latestSlots.current = changed;
    setSlots(changed);
  }, []);

  const forget = useCallback(
    (recording: RecordingName) => {
      store.remove(recording).catch((error: unknown) => {
        reportProblem('A take thrown away could not be removed.', error);
      });
    },
    [store],
  );

  const listenTo = useCallback(
    (role: TakeRole, recording: RecordingName) => {
      const { song, channel } = takePreview(role, recording);
      getPlayer()
        .audition({ song, channel, velocity: 1 })
        .catch((error: unknown) => reportProblem('The take could not play.', error));
    },
    [getPlayer],
  );

  const keep = useCallback(
    async (recorded: TakeInProgress) => {
      const shaped = shapeTake(await recorded.stop());
      if (shaped === undefined) return undefined;
      const role = roleOf(traitsOf(shaped));
      const recording = nextRecordingName(
        role,
        new Set([...(await store.names()), ...named.current]),
      );
      named.current.add(recording);
      await store.save(recording, shaped);
      return { role, recording, waveform: waveformBars(shaped.samples, WAVEFORM_BARS) };
    },
    [store],
  );

  const stop = useCallback(() => {
    clearTimeout(autoStop.current);
    const recording = inProgress.current;
    if (recording === undefined) return;
    inProgress.current = undefined;
    recording.then(keep).then(
      (kept) => {
        if (!isOnScreen.current) return;
        if (kept === undefined) {
          setTake({ status: 'too-quiet' });
          return;
        }
        const { role, ...keptTake } = kept;
        const replaced = latestSlots.current[role];
        if (replaced !== undefined) forget(replaced.recording);
        changeSlots({ ...latestSlots.current, [role]: keptTake });
        setTake({ status: 'kept', role });
        listenTo(role, keptTake.recording);
      },
      (error: unknown) => {
        reportProblem('The take could not be recorded.', error);
        if (isOnScreen.current) setTake({ status: 'failed' });
      },
    );
  }, [changeSlots, forget, keep, listenTo]);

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

  const listen = useCallback(
    (role: TakeRole) => {
      const kept = slots[role];
      if (kept !== undefined) listenTo(role, kept.recording);
    },
    [listenTo, slots],
  );

  const move = useCallback(
    (role: TakeRole) => {
      const moving = latestSlots.current[role];
      if (moving === undefined) return;
      const target = TAKE_ROLES[(TAKE_ROLES.indexOf(role) + 1) % TAKE_ROLES.length] ?? role;
      const { [role]: _moved, [target]: displaced, ...others } = latestSlots.current;
      changeSlots({
        ...others,
        [target]: moving,
        ...(displaced === undefined ? {} : { [role]: displaced }),
      });
    },
    [changeSlots],
  );

  const remove = useCallback(
    (role: TakeRole) => {
      const { [role]: removed, ...others } = latestSlots.current;
      if (removed === undefined) return;
      forget(removed.recording);
      changeSlots(others);
      setTake({ status: 'ready' });
    },
    [changeSlots, forget],
  );

  const makeBeats = useCallback(() => {
    const recordings = Object.fromEntries(
      TAKE_ROLES.flatMap((role) => {
        const kept = latestSlots.current[role];
        return kept === undefined ? [] : [[role, kept.recording]];
      }),
    );
    if (Object.keys(recordings).length > 0) onFinish(recordings);
  }, [onFinish]);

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

  const canMakeBeats = TAKE_ROLES.some((role) => slots[role] !== undefined);
  return { slots, take, record, stop, listen, move, remove, canMakeBeats, makeBeats };
};

/** The person said no to the microphone: not a failure to report, but something to explain. */
class MicrophoneRefused extends Error {
  override readonly name = 'MicrophoneRefused';
}
