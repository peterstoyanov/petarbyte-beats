import { useCallback, useState } from 'react';

import { trackPitch } from '@/domain/melody/pitchTrack';
import { sungNotesOf, type SungNote } from '@/domain/melody/sungNotes';
import type { Take } from '@/domain/recording/shapeTake';
import { useMicrophoneTake } from '@/features/record/useMicrophoneTake';

/** A tune is at most as long as a take: two bars at most tempos. */
const AUTO_STOP_MS = 6000;
/** Fewer notes than this is not a tune. */
const FEWEST_NOTES = 2;

/** Where the tune stands. */
export type TuneStatus =
  | 'none'
  | 'recording'
  | 'kept'
  /** Something was heard, but not notes: a word, a noise. */
  | 'no-tune'
  | 'no-microphone'
  | 'failed';

type TuneTakeSpec = {
  /** Told when a tune is kept. */
  readonly onKept: () => void;
};

export type TuneTake = {
  /** The notes of the tune kept, or none. */
  readonly tune: readonly SungNote[];
  readonly status: TuneStatus;
  readonly record: () => void;
  readonly stop: () => void;
  /** Lets the tune go, so the beats play without one. */
  readonly clear: () => void;
};

/**
 * Records a tune hummed or whistled, and keeps its notes. Only the notes are kept, in memory: the
 * sound itself is never saved.
 */
export const useTuneTake = ({ onKept }: TuneTakeSpec): TuneTake => {
  const [tune, setTune] = useState<readonly SungNote[]>([]);
  const [result, setResult] = useState<'none' | 'kept' | 'no-tune'>('none');

  const keep = useCallback(
    (take: Take) => {
      const notes = sungNotesOf(trackPitch(take));
      if (notes.length < FEWEST_NOTES) {
        setResult('no-tune');
        return;
      }
      setTune(notes);
      setResult('kept');
      onKept();
    },
    [onKept],
  );
  const microphone = useMicrophoneTake({ autoStopMs: AUTO_STOP_MS, onTake: keep });

  const clear = useCallback(() => {
    setTune([]);
    setResult('none');
  }, []);

  const status = microphone.state === 'idle' ? result : microphone.state;
  return { tune, status, record: microphone.record, stop: microphone.stop, clear };
};
