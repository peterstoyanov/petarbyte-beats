import { useCallback, useMemo, useState } from 'react';

import type { SoundId } from '@/domain/sounds/catalog';
import type { YourSound } from '@/domain/sounds/yourSound';

export type SoundPicking = {
  /** Whether the sound picker is open to add a channel. */
  readonly isPicking: boolean;
  readonly start: () => void;
  readonly cancel: () => void;
  /** Closes the picker and adds a channel with the sound picked. */
  readonly pick: (sound: SoundId) => void;
  /** Closes the picker and adds a channel playing the sound of your own picked. */
  readonly pickYours: (sound: YourSound) => void;
};

/** How a channel is added with what was picked. */
type ChannelAdding = {
  readonly add: (sound: SoundId) => void;
  readonly addYours: (sound: YourSound) => void;
};

/** The sound picker the rack's Add opens, to add a channel with the sound picked in it. */
export const useSoundPicking = ({ add, addYours }: ChannelAdding): SoundPicking => {
  const [isPicking, setIsPicking] = useState(false);
  const start = useCallback(() => setIsPicking(true), []);
  const cancel = useCallback(() => setIsPicking(false), []);
  const pick = useCallback(
    (sound: SoundId) => {
      setIsPicking(false);
      add(sound);
    },
    [add],
  );
  const pickYours = useCallback(
    (sound: YourSound) => {
      setIsPicking(false);
      addYours(sound);
    },
    [addYours],
  );
  return useMemo(
    () => ({ isPicking, start, cancel, pick, pickYours }),
    [isPicking, start, cancel, pick, pickYours],
  );
};
