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
 * and Floppy's offer. Nothing is offered until it is read, so nothing shows twice. What happens
 * while it is read is kept along with what was saved, and saved once it is in.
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
  const markWelcomed = useCallback(() => change({ isWelcomed: true }), [change]);
  const answerHelper = useCallback(
    (answer: HelperAnswer) => change({ helperAnswer: answer }),
    [change],
  );

  const value = useMemo(
    () => ({ ...onboarding, isLoaded, markWelcomed, answerHelper }),
    [onboarding, isLoaded, markWelcomed, answerHelper],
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
