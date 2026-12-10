import { NEW_ONBOARDING, type Onboarding, type OnboardingStore } from '@/storage/onboardingFile';

/** An onboarding store in memory, which keeps everything saved to it. */
export const memoryOnboardingStore = (initial: Onboarding = NEW_ONBOARDING) => {
  const saved: Onboarding[] = [];
  const store: OnboardingStore = {
    load: async () => initial,
    save: async (onboarding) => {
      saved.push(onboarding);
    },
  };
  return { store, saved };
};
