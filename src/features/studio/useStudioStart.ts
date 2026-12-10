import { useEffect, useEffectEvent, useRef } from 'react';

import type { StudioStart } from './studioStart';

type StudioStarters = {
  readonly play: () => void;
  readonly startLesson: (lesson: number) => void;
};

/** Does what the studio was opened for, once, as it opens: plays its song, or starts a lesson. */
export const useStudioStart = (start: StudioStart | undefined, starters: StudioStarters): void => {
  // Effects may run twice while developing; the studio still starts once.
  const hasStarted = useRef(false);
  const begin = useEffectEvent(() => {
    if (hasStarted.current) return;
    hasStarted.current = true;
    if (start?.kind === 'listen') starters.play();
    if (start?.kind === 'lesson') starters.startLesson(start.lesson);
  });
  useEffect(() => begin(), []);
};
