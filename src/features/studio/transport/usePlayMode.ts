import { useCallback, useState } from 'react';

import type { PlayMode } from '@/domain/playback/scheduleSteps';
import type { Song } from '@/domain/song/types';

export type PlayModeChoice = {
  readonly mode: PlayMode;
  readonly chooseMode: (next: PlayMode) => void;
};

/**
 * Whether the studio loops the pattern on screen or plays the arrangement. A song opens in song
 * mode when it has an arrangement, as in the web studio. Choosing song mode for a song with no
 * arrangement fills it with every pattern once, as the web studio does. The mode stays as chosen
 * even when the arrangement is emptied: song mode then plays the pattern on screen.
 */
export const usePlayMode = (initialSong: Song, fillArrangement: () => void): PlayModeChoice => {
  const [mode, setMode] = useState<PlayMode>(
    initialSong.arrangement.length > 0 ? 'song' : 'pattern',
  );
  const chooseMode = useCallback(
    (next: PlayMode) => {
      if (next === 'song') fillArrangement();
      setMode(next);
    },
    [fillArrangement],
  );
  return { mode, chooseMode };
};
