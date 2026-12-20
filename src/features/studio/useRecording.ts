import { useCallback, useRef, useState } from 'react';

import type { HitPlace } from '@/domain/editing/drumStepEdits';
import type { NotePlace } from '@/domain/editing/noteEdits';
import type { MidiNote } from '@/domain/music/notes';
import type { PatternStep } from '@/domain/playback/stepping';
import type { ChannelId } from '@/domain/song/ids';
import { useMessages } from '@/features/language/LanguageProvider';

import { STUDIO_MESSAGES } from './studioMessages';

type RecordingSpec = {
  /** Where a note played now goes, while the song plays. */
  readonly recordingStep: () => PatternStep | undefined;
  /** Records what one take plays; a whole take undoes as one. */
  readonly recordHit: (place: HitPlace, take: number) => void;
  readonly recordNote: (place: NotePlace, take: number) => void;
  readonly tell: (message: string) => void;
};

export type Recording = {
  readonly isRecording: boolean;
  readonly toggleRecording: () => void;
  /** Records a hit of a drum played now, if recording while the song plays. */
  readonly recordDrum: (channelId: ChannelId) => void;
  /** Records a note played now, if recording while the song plays. */
  readonly recordKey: (channelId: ChannelId, midi: MidiNote) => void;
};

/**
 * Recording, as the web studio records the computer keyboard: while it is on and the song plays,
 * a drum's name and the piano roll's keys put what they play on the nearest step. Each time it is
 * switched on starts a take of its own, which undoes as one. Its functions keep their identity,
 * so memoized rows do not redraw when it is switched.
 */
export const useRecording = ({
  recordingStep,
  recordHit,
  recordNote,
  tell,
}: RecordingSpec): Recording => {
  const words = useMessages(STUDIO_MESSAGES);
  const [isRecording, setIsRecording] = useState(false);
  /** The take recording now, or undefined while recording is off; read only by handlers. */
  const take = useRef<number | undefined>(undefined);
  const takes = useRef(0);

  const toggleRecording = useCallback(() => {
    const isOn = take.current === undefined;
    take.current = isOn ? ++takes.current : undefined;
    setIsRecording(isOn);
    tell(isOn ? words.recordingOn : words.recordingOff);
  }, [tell, words]);

  const recordDrum = useCallback(
    (channelId: ChannelId) => {
      const current = take.current;
      const at = current === undefined ? undefined : recordingStep();
      if (current !== undefined && at !== undefined) recordHit({ ...at, channelId }, current);
    },
    [recordingStep, recordHit],
  );

  const recordKey = useCallback(
    (channelId: ChannelId, midi: MidiNote) => {
      const current = take.current;
      const at = current === undefined ? undefined : recordingStep();
      if (current !== undefined && at !== undefined)
        recordNote({ ...at, channelId, midi }, current);
    },
    [recordingStep, recordNote],
  );

  return { isRecording, toggleRecording, recordDrum, recordKey };
};
