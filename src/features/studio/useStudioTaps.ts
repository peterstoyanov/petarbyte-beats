import { useCallback, useMemo } from 'react';

import type { MidiNote } from '@/domain/music/notes';
import type { Channel, InstrumentChannel } from '@/domain/song/types';

import type { Recording } from './useRecording';
import type { StepTap, SongEditor } from './useSongEditor';
import type { StudioPlayback } from './useStudioPlayback';

type StudioTapsSpec = {
  readonly tapStep: SongEditor['tapStep'];
  readonly audition: StudioPlayback['audition'];
  readonly recording: Pick<Recording, 'recordDrum' | 'recordKey'>;
  readonly openInRoll: (channel: Channel) => void;
};

export type StudioTaps = {
  /** A tapped step changes, and a drum plays what the step now holds. */
  readonly onTapStep: (tap: StepTap, channel: Channel) => void;
  /** A drum's name plays it, and records it while recording; an instrument's name opens its notes. */
  readonly onTapName: (channel: Channel) => void;
  /** A key of the piano roll records its note while recording. */
  readonly onPressKey: (channel: InstrumentChannel, midi: MidiNote) => void;
};

/**
 * What a tap on the rack or the roll's keys does, as in the web studio. The rack says which
 * channel was tapped, so these keep their identity when channels change, and a mute does not
 * redraw every step.
 */
export const useStudioTaps = ({
  tapStep,
  audition,
  recording,
  openInRoll,
}: StudioTapsSpec): StudioTaps => {
  const { recordDrum, recordKey } = recording;

  const onTapStep = useCallback(
    (tap: StepTap, channel: Channel) => {
      const value = tapStep(tap);
      if (channel.kind === 'drum') audition(channel, value);
    },
    [tapStep, audition],
  );
  const onTapName = useCallback(
    (channel: Channel) => {
      if (channel.kind === 'drum') {
        audition(channel, 1);
        recordDrum(channel.id);
      } else {
        openInRoll(channel);
      }
    },
    [audition, openInRoll, recordDrum],
  );
  const onPressKey = useCallback(
    (channel: InstrumentChannel, midi: MidiNote) => recordKey(channel.id, midi),
    [recordKey],
  );

  return useMemo(() => ({ onTapStep, onTapName, onPressKey }), [onTapStep, onTapName, onPressKey]);
};
