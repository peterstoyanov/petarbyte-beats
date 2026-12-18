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

import { THEMES, type ClassicTheme } from '@/domain/classics/classics';
import {
  mergedProgress,
  NO_PROGRESS,
  progressIn,
  withStar,
  type ClassicsProgress,
  type Star,
} from '@/domain/classics/progress';
import { reportProblem } from '@/platform/reportProblem';
import { fileClassicsStore, type ClassicsStore } from '@/storage/classicsFile';

export type ClassicsProgressValue = {
  readonly progress: ClassicsProgress;
  readonly earn: (theme: ClassicTheme, star: Star) => void;
};

const ClassicsContext = createContext<ClassicsProgressValue | undefined>(undefined);

const THEME_IDS: ReadonlySet<string> = new Set(THEMES.map((theme) => theme.id));

type ClassicsProviderProps = PropsWithChildren<{
  /** Where the stars are kept; the app's documents unless a test gives another. */
  readonly store?: ClassicsStore;
}>;

/** The stars earned in Learn the classics, kept between visits. */
export const ClassicsProvider: FC<ClassicsProviderProps> = ({
  store = fileClassicsStore,
  children,
}) => {
  const [progress, setProgress] = useState<ClassicsProgress>(NO_PROGRESS);
  /** Whether the saved stars have been read, before which saving would overwrite them. */
  const [isLoaded, setIsLoaded] = useState(false);
  const hasUnsavedStar = useRef(false);

  useEffect(() => {
    let isCurrent = true;
    store
      .load()
      .then((saved) => {
        if (!isCurrent) return;
        // A star earned while the file was read is kept along with those in it.
        setProgress((shown) => mergedProgress(progressIn(saved, THEME_IDS), shown));
      })
      .catch((error: unknown) => {
        reportProblem('The stars of Learn the classics could not be read.', error);
      })
      .finally(() => {
        if (isCurrent) setIsLoaded(true);
      });
    return () => {
      isCurrent = false;
    };
  }, [store]);

  useEffect(() => {
    if (!isLoaded || !hasUnsavedStar.current) return;
    hasUnsavedStar.current = false;
    store.save(progress).catch((error: unknown) => {
      reportProblem('The stars of Learn the classics could not be saved.', error);
    });
  }, [isLoaded, progress, store]);

  const earn = useCallback((theme: ClassicTheme, star: Star) => {
    setProgress((shown) => {
      const next = withStar(shown, theme, star);
      if (next !== shown) hasUnsavedStar.current = true;
      return next;
    });
  }, []);

  const value = useMemo(() => ({ progress, earn }), [progress, earn]);
  return <ClassicsContext value={value}>{children}</ClassicsContext>;
};

export const useClassicsProgress = (): ClassicsProgressValue => {
  const value = use(ClassicsContext);
  if (value === undefined) {
    throw new Error('useClassicsProgress must be used inside a ClassicsProvider.');
  }
  return value;
};
