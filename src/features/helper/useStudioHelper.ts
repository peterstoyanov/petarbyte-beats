import { useCallback, useMemo } from 'react';

import { BOOK_URL } from '@/domain/coach/bookLink';
import type { StudioCoach } from '@/features/studio/coach/useStudioCoach';

import { useFloppy, type Floppy } from './useFloppy';

/** The lessons Floppy starts: the first, and "Write it yourself" for writing a beat in code. */
const FIRST_LESSON = 0;
const CODE_LESSON = 7;

type StudioHelperSpec = {
  readonly coach: StudioCoach;
  readonly isPlaying: boolean;
  readonly lessonsDoneCount: number;
};

export type StudioHelper = {
  /** He steps aside while a lesson runs, as the web's Floppy does while the coach is open. */
  readonly isShown: boolean;
  readonly floppy: Floppy;
  readonly firstBeat: () => void;
  readonly writeCode: () => void;
  readonly openBook: () => void;
};

/**
 * Floppy in the studio, as the web's: he offers the first lesson only to someone who has done none
 * while the studio is quiet, and his buttons start lessons, open the coach or the book.
 */
export const useStudioHelper = ({
  coach,
  isPlaying,
  lessonsDoneCount,
}: StudioHelperSpec): StudioHelper => {
  const { start: startLesson } = coach.lesson;
  const isLessonOn = coach.lesson.state.kind !== 'off';
  const firstBeat = useCallback(() => startLesson(FIRST_LESSON), [startLesson]);
  const writeCode = useCallback(() => startLesson(CODE_LESSON), [startLesson]);
  const floppy = useFloppy({
    canOffer: !coach.isOpen && !isLessonOn && !isPlaying && lessonsDoneCount === 0,
    startFirstLesson: firstBeat,
  });
  const { act } = coach;
  const openBook = useCallback(
    () => act({ label: 'Read the book', command: { kind: 'openLink', url: BOOK_URL } }),
    [act],
  );

  return useMemo(
    () => ({ isShown: !isLessonOn, floppy, firstBeat, writeCode, openBook }),
    [isLessonOn, floppy, firstBeat, writeCode, openBook],
  );
};
