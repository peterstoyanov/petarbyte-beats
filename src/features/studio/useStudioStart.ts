import { useEffect, useEffectEvent } from 'react';

import type { StudioStart } from './studioStart';

type StudioStarters = {
  readonly play: () => void;
  readonly startLesson: (lesson: number) => void;
};

/** Does what the studio was opened for, once, as it opens: plays its song, or starts a lesson. */
export const useStudioStart = (start: StudioStart | undefined, starters: StudioStarters): void => {
  const begin = useEffectEvent(() => {
    if (start?.kind === 'listen') starters.play();
    if (start?.kind === 'lesson') starters.startLesson(start.lesson);
  });
  useEffect(() => begin(), []);
};
