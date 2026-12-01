import { useCallback, useState } from 'react';

import type { MidiNote } from '@/domain/music/notes';
import type { PatternStep } from '@/domain/playback/stepping';
import type { ChannelId } from '@/domain/song/ids';

const RECORDING_ON =
  "Recording: press Play, then tap a drum's name or a key of the piano roll in time.";
const RECORDING_OFF = 'Recording off.';

type RecordingSpec = {
  /** Where a note played now goes, while the song plays. */
  readonly recordingStep: () => PatternStep | undefined;
  readonly recordHit: (at: PatternStep, channelId: ChannelId) => void;
  readonly recordNote: (at: PatternStep, channelId: ChannelId, midi: MidiNote) => void;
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
 * a drum's name and the piano roll's keys put what they play on the step sounding.
 */
export const useRecording = ({
  recordingStep,
  recordHit,
  recordNote,
  tell,
}: RecordingSpec): Recording => {
  const [isRecording, setIsRecording] = useState(false);

  const toggleRecording = useCallback(() => {
    setIsRecording(!isRecording);
    tell(isRecording ? RECORDING_OFF : RECORDING_ON);
  }, [isRecording, tell]);

  const recordDrum = useCallback(
    (channelId: ChannelId) => {
      const at = isRecording ? recordingStep() : undefined;
      if (at !== undefined) recordHit(at, channelId);
    },
    [isRecording, recordingStep, recordHit],
  );

  const recordKey = useCallback(
    (channelId: ChannelId, midi: MidiNote) => {
      const at = isRecording ? recordingStep() : undefined;
      if (at !== undefined) recordNote(at, channelId, midi);
    },
    [isRecording, recordingStep, recordNote],
  );

  return { isRecording, toggleRecording, recordDrum, recordKey };
};
