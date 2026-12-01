import { useCallback, useRef } from 'react';

import { addTap, tempoOfTaps, type Taps } from '@/domain/playback/tapTempo';

/**
 * The TAP button: tapped along with the beat a few times, it sets the tempo, as in the web
 * studio. A round of tapping is one gesture, so its tempos undo as one; a tap after the earlier
 * ones were forgotten starts a new round. The taps are kept between draws, so tapping never
 * redraws anything by itself.
 */
export const useTapTempo = (
  onTempoChange: (bpm: number, gesture: number) => void,
): ((timeMs: number) => void) => {
  const taps = useRef<Taps>([]);
  const rounds = useRef(0);
  return useCallback(
    (timeMs: number) => {
      taps.current = addTap(taps.current, timeMs);
      if (taps.current.length === 1) rounds.current++;
      const bpm = tempoOfTaps(taps.current);
      if (bpm !== undefined) onTempoChange(bpm, rounds.current);
    },
    [onTempoChange],
  );
};
