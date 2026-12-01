import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FC,
  type PropsWithChildren,
} from 'react';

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

  useEffect(() => {
    let isCurrent = true;
    store
      .load()
      .then((saved) => {
        // A lesson finished while this loaded is kept along with those on disk.
        if (isCurrent) setDone((shown) => new Set([...saved, ...shown]));
      })
      .catch((error: unknown) => {
        console.warn('The lessons done could not be read.', error);
      });
    return () => {
      isCurrent = false;
    };
  }, [store]);

  const markDone = useCallback(
    (lesson: number) => {
      if (done.has(lesson)) return;
      const next = new Set(done).add(lesson);
      setDone(next);
      store.save([...next]).catch((error: unknown) => {
        console.warn('The lessons done could not be saved.', error);
      });
    },
    [done, store],
  );

  const value = useMemo(() => ({ done, markDone }), [done, markDone]);
  return <LessonsContext value={value}>{children}</LessonsContext>;
};

export const useLessonsDone = (): LessonsDone => {
  const lessons = use(LessonsContext);
  if (lessons === undefined) throw new Error('useLessonsDone needs a LessonsProvider above it.');
  return lessons;
};
