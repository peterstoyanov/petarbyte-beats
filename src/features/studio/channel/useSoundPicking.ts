import { useCallback, useMemo, useState } from 'react';

import type { SoundId } from '@/domain/sounds/catalog';

export type SoundPicking = {
  /** Whether the sound picker is open to add a channel. */
  readonly isPicking: boolean;
  readonly start: () => void;
  readonly cancel: () => void;
  /** Closes the picker and adds a channel with the sound picked. */
  readonly pick: (sound: SoundId) => void;
};

/** The sound picker the rack's Add opens, to add a channel with the sound picked in it. */
export const useSoundPicking = (addChannel: (sound: SoundId) => void): SoundPicking => {
  const [isPicking, setIsPicking] = useState(false);
  const start = useCallback(() => setIsPicking(true), []);
  const cancel = useCallback(() => setIsPicking(false), []);
  const pick = useCallback(
    (sound: SoundId) => {
      setIsPicking(false);
      addChannel(sound);
    },
    [addChannel],
  );
  return useMemo(() => ({ isPicking, start, cancel, pick }), [isPicking, start, cancel, pick]);
};
