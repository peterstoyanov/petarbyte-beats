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
  readonly markWelcomed: () => void;
  readonly answerHelper: (answer: HelperAnswer) => void;
};

const OnboardingContext = createContext<OnboardingState | undefined>(undefined);

type OnboardingProviderProps = PropsWithChildren<{
  /** Where the onboarding is kept; the app's documents unless a test gives another. */
  readonly store?: OnboardingStore;
}>;

/**
 * What the person has been shown once, as the web studio remembers it in the browser: the welcome,
 * and Floppy's offer. Nothing is offered until it is read, so nothing shows twice.
 */
export const OnboardingProvider: FC<OnboardingProviderProps> = ({
  store = fileOnboardingStore,
  children,
}) => {
  const [onboarding, setOnboarding] = useState<Onboarding>(NEW_ONBOARDING);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let isCurrent = true;
    store
      .load()
      .then((saved) => {
        if (isCurrent) setOnboarding(saved);
      })
      .catch((error: unknown) => {
        console.warn('What was shown before could not be read.', error);
      })
      .finally(() => {
        if (isCurrent) setIsLoaded(true);
      });
    return () => {
      isCurrent = false;
    };
  }, [store]);

  const change = useCallback(
    (next: Onboarding) => {
      setOnboarding(next);
      store.save(next).catch((error: unknown) => {
        console.warn('What was shown could not be saved.', error);
      });
    },
    [store],
  );
  const markWelcomed = useCallback(
    () => change({ ...onboarding, isWelcomed: true }),
    [change, onboarding],
  );
  const answerHelper = useCallback(
    (answer: HelperAnswer) => change({ ...onboarding, helperAnswer: answer }),
    [change, onboarding],
  );

  const value = useMemo(
    () => ({ ...onboarding, isLoaded, markWelcomed, answerHelper }),
    [onboarding, isLoaded, markWelcomed, answerHelper],
  );
  return <OnboardingContext value={value}>{children}</OnboardingContext>;
};

export const useOnboarding = (): OnboardingState => {
  const onboarding = use(OnboardingContext);
  if (onboarding === undefined)
    throw new Error('useOnboarding needs an OnboardingProvider above it.');
  return onboarding;
};
