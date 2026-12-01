import { useCallback, useRef } from 'react';

import { addTap, tempoOfTaps, type Taps } from '@/domain/playback/tapTempo';

/**
 * The TAP button: tapped along with the beat a few times, it sets the tempo, as in the web
 * studio. The taps are kept between draws, so tapping never redraws anything by itself.
 */
export const useTapTempo = (onTempoChange: (bpm: number) => void): (() => void) => {
  const taps = useRef<Taps>([]);
  return useCallback(() => {
    taps.current = addTap(taps.current, performance.now());
    const bpm = tempoOfTaps(taps.current);
    if (bpm !== undefined) onTempoChange(bpm);
  }, [onTempoChange]);
};
