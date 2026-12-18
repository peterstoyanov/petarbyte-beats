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

import type { CodeLanguage } from '@/domain/languages/codeLanguages';
import type { MakerPath } from '@/domain/start/makerPath';
import { reportProblem } from '@/platform/reportProblem';
import {
  fileOnboardingStore,
  NEW_ONBOARDING,
  type HelperAnswer,
  type Onboarding,
  type OnboardingStore,
} from '@/storage/onboardingFile';

export type OnboardingState = Onboarding & {
  /** Whether what was shown before has been read, before which nothing is offered. */
  readonly isLoaded: boolean;
  /** Keeps what the person came to make; none asks them again. */
  readonly choosePath: (path: MakerPath | undefined) => void;
  readonly answerHelper: (answer: HelperAnswer) => void;
  readonly chooseLanguage: (language: CodeLanguage) => void;
  /** Counts one more visit to the start screen, once what was saved is read. */
  readonly countVisit: () => void;
};

const OnboardingContext = createContext<OnboardingState | undefined>(undefined);

/** The onboarding shown, and how many changes have been made to it here. */
type Shown = {
  readonly onboarding: Onboarding;
  readonly revision: number;
};

const NOTHING_SHOWN: Shown = { onboarding: NEW_ONBOARDING, revision: 0 };

type OnboardingProviderProps = PropsWithChildren<{
  /** Where the onboarding is kept; the app's documents unless a test gives another. */
  readonly store?: OnboardingStore;
}>;

/**
 * What the person has answered: what they came to make, the language of the code, and Floppy's
 * offer. Nothing is offered until it is read, so nothing shows twice. What happens while it is
 * read is kept along with what was saved, and saved once it is in.
 */
export const OnboardingProvider: FC<OnboardingProviderProps> = ({
  store = fileOnboardingStore,
  children,
}) => {
  const [{ onboarding, revision }, setShown] = useState<Shown>(NOTHING_SHOWN);
  const [isLoaded, setIsLoaded] = useState(false);
  /** What changed here: applied over what was saved, and saved again once that is read. */
  const changes = useRef<Partial<Onboarding>>({});
  /**
   * The revision saved last. A change counts a new revision along with the onboarding it makes,
   * so a change made in the moment the saved onboarding is read is saved as it is, not as it was.
   */
  const savedRevision = useRef(0);

  useEffect(() => {
    let isCurrent = true;
    const show = (saved: Onboarding) => {
      if (!isCurrent) return;
      setShown((shown) => ({ ...shown, onboarding: { ...saved, ...changes.current } }));
      setIsLoaded(true);
    };
    store.load().then(show, (error: unknown) => {
      reportProblem('What was shown before could not be read.', error);
      show(NEW_ONBOARDING);
    });
    return () => {
      isCurrent = false;
    };
  }, [store]);

  useEffect(() => {
    if (!isLoaded || revision === savedRevision.current) return;
    savedRevision.current = revision;
    store.save(onboarding).catch((error: unknown) => {
      reportProblem('What was shown could not be saved.', error);
    });
  }, [isLoaded, onboarding, revision, store]);

  const change = useCallback((change: Partial<Onboarding>) => {
    changes.current = { ...changes.current, ...change };
    setShown((shown) => ({
      onboarding: { ...shown.onboarding, ...change },
      revision: shown.revision + 1,
    }));
  }, []);
  const choosePath = useCallback((path: MakerPath | undefined) => change({ path }), [change]);
  const answerHelper = useCallback(
    (answer: HelperAnswer) => change({ helperAnswer: answer }),
    [change],
  );

  const chooseLanguage = useCallback((language: CodeLanguage) => change({ language }), [change]);
  // Counted from what was read, so it is asked for only once it is loaded.
  const countVisit = useCallback(
    () => change({ visits: onboarding.visits + 1 }),
    [change, onboarding.visits],
  );

  const value = useMemo(
    () => ({ ...onboarding, isLoaded, choosePath, answerHelper, chooseLanguage, countVisit }),
    [onboarding, isLoaded, choosePath, answerHelper, chooseLanguage, countVisit],
  );
  return <OnboardingContext value={value}>{children}</OnboardingContext>;
};

export const useOnboarding = (): OnboardingState => {
  const onboarding = use(OnboardingContext);
  if (onboarding === undefined) {
    throw new Error('useOnboarding needs an OnboardingProvider above it.');
  }
  return onboarding;
};
