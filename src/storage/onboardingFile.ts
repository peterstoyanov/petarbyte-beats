import { isMakerPath, type MakerPath } from '@/domain/start/makerPath';

import { documentFile, parseJson } from './documentFile';

/** How the person answered Floppy's offer to show how a beat is made, if they have. */
export type HelperAnswer = 'yes' | 'no';

export type Onboarding = {
  /** What the person said they came to make, which the start screen asks until it is answered. */
  readonly path: MakerPath | undefined;
  readonly helperAnswer: HelperAnswer | undefined;
};

export const NEW_ONBOARDING: Onboarding = { path: undefined, helperAnswer: undefined };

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

/** The onboarding a saved file holds; anything it does not say reads as not asked yet. */
export const onboardingIn = (text: string): Onboarding => {
  const saved = parseJson(text);
  if (typeof saved !== 'object' || saved === null) return NEW_ONBOARDING;
  const path = 'path' in saved && isMakerPath(saved.path) ? saved.path : undefined;
  const answer = 'helperAnswer' in saved ? saved.helperAnswer : undefined;
  return { path, helperAnswer: answer === 'yes' || answer === 'no' ? answer : undefined };
};
