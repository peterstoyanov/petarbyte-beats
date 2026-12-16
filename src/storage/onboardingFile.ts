import { documentFile, parseJson } from './documentFile';

/** How the person answered Floppy's offer to show how a beat is made, if they have. */
export type HelperAnswer = 'yes' | 'no';

export type Onboarding = {
  /** Whether the welcome has been shown, so it is not shown again by itself. */
  readonly isWelcomed: boolean;
  readonly helperAnswer: HelperAnswer | undefined;
};

export const NEW_ONBOARDING: Onboarding = { isWelcomed: false, helperAnswer: undefined };

/** Where the onboarding is read and written; the app uses a file, tests a stand-in. */
export type OnboardingStore = {
  readonly load: () => Promise<Onboarding>;
  readonly save: (onboarding: Onboarding) => Promise<void>;
};

/** What the person has been shown once already, kept in the app's own documents. */
const onboardingFile = documentFile('onboarding.json');

export const fileOnboardingStore: OnboardingStore = {
  load: async () => {
    const text = await onboardingFile.read();
    return text === undefined ? NEW_ONBOARDING : onboardingIn(text);
  },
  save: (onboarding) => onboardingFile.write(JSON.stringify(onboarding)),
};

/** The onboarding a saved file holds; anything it does not say reads as not shown yet. */
export const onboardingIn = (text: string): Onboarding => {
  const saved = parseJson(text);
  if (typeof saved !== 'object' || saved === null) return NEW_ONBOARDING;
  const isWelcomed = 'isWelcomed' in saved && saved.isWelcomed === true;
  const answer = 'helperAnswer' in saved ? saved.helperAnswer : undefined;
  return { isWelcomed, helperAnswer: answer === 'yes' || answer === 'no' ? answer : undefined };
};
