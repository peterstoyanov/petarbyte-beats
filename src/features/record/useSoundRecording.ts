import { useCallback, useRef, useState } from 'react';

import { usePlayer } from '@/audio/player/PlayerProvider';
import {
  nextRecordingName,
  TAKE_ROLES,
  takePreview,
  type TakeRecordings,
  type TakeRole,
} from '@/domain/recording/guidedTakes';
import { shapeTake, waveformBars, type Take } from '@/domain/recording/shapeTake';
import { roleOf, traitsOf } from '@/domain/recording/soundRole';
import type { RecordingName } from '@/domain/song/ids';
import { reportProblem } from '@/platform/reportProblem';
import { fileRecordingStore, type RecordingStore } from '@/storage/recordingFiles';

import { useMicrophoneTake } from './useMicrophoneTake';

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
  /** What became of the last take, shown while the microphone is idle. */
  const [result, setResult] = useState<TakeStatus>({ status: 'ready' });

  /** The slots as last changed, for a take that ends before the screen shows the change. */
  const latestSlots = useRef<Slots>({});
  /**
   * Every name given out here, kept or not: the player holds on to a recording it has read by its
   * name, so a new take gets a name of its own.
   */
  const named = useRef(new Set<string>());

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
    async (recorded: Take) => {
      const shaped = shapeTake(recorded);
      if (shaped === undefined) {
        setResult({ status: 'too-quiet' });
        return;
      }
      const role = roleOf(traitsOf(shaped));
      const recording = nextRecordingName(
        role,
        new Set([...(await store.names()), ...named.current]),
      );
      named.current.add(recording);
      await store.save(recording, shaped);
      const replaced = latestSlots.current[role];
      if (replaced !== undefined) forget(replaced.recording);
      changeSlots({
        ...latestSlots.current,
        [role]: { recording, waveform: waveformBars(shaped.samples, WAVEFORM_BARS) },
      });
      setResult({ status: 'kept', role });
      listenTo(role, recording);
    },
    [changeSlots, forget, listenTo, store],
  );
  const microphone = useMicrophoneTake({ autoStopMs: AUTO_STOP_MS, onTake: keep });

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
      setResult({ status: 'ready' });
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

  const take: TakeStatus = microphone.state === 'idle' ? result : { status: microphone.state };
  const canMakeBeats = TAKE_ROLES.some((role) => slots[role] !== undefined);
  return {
    slots,
    take,
    record: microphone.record,
    stop: microphone.stop,
    listen,
    move,
    remove,
    canMakeBeats,
    makeBeats,
  };
};
