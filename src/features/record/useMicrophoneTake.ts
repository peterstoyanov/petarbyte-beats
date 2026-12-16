import { useCallback, useEffect, useRef, useState } from 'react';

import { askForMicrophone, startTake, type TakeInProgress } from '@/audio/recordings/microphone';
import type { Take } from '@/domain/recording/shapeTake';
import { reportProblem } from '@/platform/reportProblem';

/** Where the microphone stands. */
export type MicrophoneState =
  | 'idle'
  | 'recording'
  /** The person has not let the app use the microphone. */
  | 'no-microphone'
  /** The microphone failed, or what was done with the take did. */
  | 'failed';

type MicrophoneTakeSpec = {
  /** A take stops by itself after this long. */
  readonly autoStopMs: number;
  /** Given each take once it stops, while the screen is still there. */
  readonly onTake: (take: Take) => Promise<void> | void;
};

export type MicrophoneTake = {
  readonly state: MicrophoneState;
  readonly record: () => void;
  readonly stop: () => void;
};

/**
 * Records one take at a time from the microphone: asks for it first, stops by itself after a
 * while, and stops and throws away a take still running when the screen goes.
 */
export const useMicrophoneTake = ({ autoStopMs, onTake }: MicrophoneTakeSpec): MicrophoneTake => {
  const [state, setState] = useState<MicrophoneState>('idle');
  const inProgress = useRef<Promise<TakeInProgress> | undefined>(undefined);
  const autoStop = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const isOnScreen = useRef(true);

  const stop = useCallback(() => {
    clearTimeout(autoStop.current);
    const recording = inProgress.current;
    if (recording === undefined) return;
    inProgress.current = undefined;
    recording
      .then((recorded) => recorded.stop())
      .then(async (take) => {
        if (!isOnScreen.current) return;
        await onTake(take);
        setState('idle');
      })
      .catch((error: unknown) => {
        reportProblem('The take could not be recorded.', error);
        if (isOnScreen.current) setState('failed');
      });
  }, [onTake]);

  const record = useCallback(() => {
    if (inProgress.current !== undefined) return;
    const starting = askForMicrophone().then((isAllowed) => {
      if (!isAllowed) throw new MicrophoneRefused();
      return startTake();
    });
    inProgress.current = starting;
    setState('recording');
    starting.then(
      () => {
        autoStop.current = setTimeout(stop, autoStopMs);
      },
      (error: unknown) => {
        inProgress.current = undefined;
        if (error instanceof MicrophoneRefused) {
          if (isOnScreen.current) setState('no-microphone');
          return;
        }
        reportProblem('The microphone could not start.', error);
        if (isOnScreen.current) setState('failed');
      },
    );
  }, [autoStopMs, stop]);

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

  return { state, record, stop };
};

/** The person said no to the microphone: not a failure to report, but something to explain. */
class MicrophoneRefused extends Error {
  override readonly name = 'MicrophoneRefused';
}
