import { useRouter } from 'expo-router';
import { useCallback } from 'react';

import { useOpenSong } from '@/features/songs/useOpenSong';

import { LESSON_PRESET_ID, type TourAction } from './tourFeatures';

type TourActionSpec = {
  /** Opens the looks, which each screen shows in a sheet of its own. */
  readonly onChangeLook: () => void;
};

/** Takes the person to what a feature of the tour, or one of Floppy's tips, is about. */
export const useTourAction = ({ onChangeLook }: TourActionSpec): ((action: TourAction) => void) => {
  const router = useRouter();
  const openSong = useOpenSong();
  return useCallback(
    (action: TourAction) => {
      switch (action.kind) {
        case 'record':
          return router.push('/record');
        case 'classics':
          return router.push('/classics');
        case 'songs':
          return router.push('/songs');
        case 'tour':
          return router.push('/tour');
        case 'looks':
          return onChangeLook();
        case 'listen':
          return openSong(action.presetId, { kind: 'listen' });
        case 'lesson':
          return openSong(LESSON_PRESET_ID, { kind: 'lesson', lesson: action.lesson });
      }
    },
    [router, openSong, onChangeLook],
  );
};
