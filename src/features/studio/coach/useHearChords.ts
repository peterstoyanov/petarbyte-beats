import { useCallback, useEffect, useRef } from 'react';

import type { MidiNote } from '@/domain/music/notes';
import { createInstrumentChannel } from '@/domain/song/channels';
import { requireChannelId } from '@/domain/song/ids';
import type { InstrumentChannel } from '@/domain/song/types';

/** The piano the coach plays its examples on, which is not one of the song's channels. */
const COACH_PIANO = createInstrumentChannel(requireChannelId('coach'), 'piano');
const VELOCITY = 0.8;
const MILLISECONDS_PER_SECOND = 1000;

type PlayNote = (channel: InstrumentChannel, midi: MidiNote, velocity: number) => void;

/**
 * Plays the coach's examples: chords one after another on a piano, the notes of each together.
 * Hearing another example stops the one still playing, and so does leaving the studio.
 */
export const useHearChords = (
  playNote: PlayNote,
): ((chords: readonly (readonly MidiNote[])[], gapSeconds: number) => void) => {
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const cancel = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }, []);
  useEffect(() => cancel, [cancel]);

  return useCallback(
    (chords, gapSeconds) => {
      cancel();
      timers.current = chords.map((chord, index) =>
        setTimeout(
          () => {
            for (const midi of chord) playNote(COACH_PIANO, midi, VELOCITY);
          },
          index * gapSeconds * MILLISECONDS_PER_SECOND,
        ),
      );
    },
    [cancel, playNote],
  );
};
