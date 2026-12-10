import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FC,
  type PropsWithChildren,
} from 'react';

import { reportProblem } from '@/platform/reportProblem';
import { fileLessonsStore, type LessonsStore } from '@/storage/lessonsFile';

export type LessonsDone = {
  /** The numbers of the lessons done, from 0. */
  readonly done: ReadonlySet<number>;
  readonly markDone: (lesson: number) => void;
};

const LessonsContext = createContext<LessonsDone | undefined>(undefined);

type LessonsProviderProps = PropsWithChildren<{
  /** Where the lessons done are kept; the app's documents unless a test gives another. */
  readonly store?: LessonsStore;
}>;

/** The lessons done, kept between visits as the web studio keeps them in the browser. */
export const LessonsProvider: FC<LessonsProviderProps> = ({
  store = fileLessonsStore,
  children,
}) => {
  const [done, setDone] = useState<ReadonlySet<number>>(new Set());
  /** Whether the saved list has been read, before which saving would overwrite it. */
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let isCurrent = true;
    store
      .load()
      .then((saved) => {
        // A lesson finished while this loaded is kept along with those on disk.
        if (isCurrent) setDone((shown) => new Set([...saved, ...shown]));
      })
      .catch((error: unknown) => {
        reportProblem('The lessons done could not be read.', error);
      })
      .finally(() => {
        if (isCurrent) setIsLoaded(true);
      });
    return () => {
      isCurrent = false;
    };
  }, [store]);

  // A lesson finished before the saved list is in waits for it, so saving loses no other lesson.
  const hasUnsavedLesson = useRef(false);
  useEffect(() => {
    if (!isLoaded || !hasUnsavedLesson.current) return;
    hasUnsavedLesson.current = false;
    store.save([...done]).catch((error: unknown) => {
      reportProblem('The lessons done could not be saved.', error);
    });
  }, [isLoaded, done, store]);

  const markDone = useCallback((lesson: number) => {
    hasUnsavedLesson.current = true;
    setDone((shown) => (shown.has(lesson) ? shown : new Set(shown).add(lesson)));
  }, []);

  const value = useMemo(() => ({ done, markDone }), [done, markDone]);
  return <LessonsContext value={value}>{children}</LessonsContext>;
};

export const useLessonsDone = (): LessonsDone => {
  const lessons = use(LessonsContext);
  if (lessons === undefined) throw new Error('useLessonsDone needs a LessonsProvider above it.');
  return lessons;
};
