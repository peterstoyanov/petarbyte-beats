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
};

const OnboardingContext = createContext<OnboardingState | undefined>(undefined);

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
  const [onboarding, setOnboarding] = useState<Onboarding>(NEW_ONBOARDING);
  const [isLoaded, setIsLoaded] = useState(false);
  /** What changed here: applied over what was saved, and saved again once that is read. */
  const changes = useRef<Partial<Onboarding>>({});
  const hasUnsavedChange = useRef(false);

  useEffect(() => {
    let isCurrent = true;
    const show = (saved: Onboarding) => {
      if (!isCurrent) return;
      setOnboarding({ ...saved, ...changes.current });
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
    if (!isLoaded || !hasUnsavedChange.current) return;
    hasUnsavedChange.current = false;
    store.save(onboarding).catch((error: unknown) => {
      reportProblem('What was shown could not be saved.', error);
    });
  }, [isLoaded, onboarding, store]);

  const change = useCallback((change: Partial<Onboarding>) => {
    changes.current = { ...changes.current, ...change };
    hasUnsavedChange.current = true;
    setOnboarding((current) => ({ ...current, ...change }));
  }, []);
  const choosePath = useCallback((path: MakerPath | undefined) => change({ path }), [change]);
  const answerHelper = useCallback(
    (answer: HelperAnswer) => change({ helperAnswer: answer }),
    [change],
  );

  const chooseLanguage = useCallback((language: CodeLanguage) => change({ language }), [change]);

  const value = useMemo(
    () => ({ ...onboarding, isLoaded, choosePath, answerHelper, chooseLanguage }),
    [onboarding, isLoaded, choosePath, answerHelper, chooseLanguage],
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
