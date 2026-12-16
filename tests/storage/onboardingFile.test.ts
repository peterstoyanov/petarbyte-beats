import { afterEach, describe, expect, it, jest } from '@jest/globals';

import { fileOnboardingStore, NEW_ONBOARDING, onboardingIn } from '@/storage/onboardingFile';

import { clearDocuments } from '../support/memoryDocuments';

jest.mock('expo-file-system', () => jest.requireActual('../support/memoryDocuments'));

afterEach(clearDocuments);

describe('fileOnboardingStore', () => {
  it('has shown nothing until something is saved, then reads it back', async () => {
    await expect(fileOnboardingStore.load()).resolves.toEqual(NEW_ONBOARDING);
    await fileOnboardingStore.save({ isWelcomed: true, helperAnswer: 'no' });
    await expect(fileOnboardingStore.load()).resolves.toEqual({
      isWelcomed: true,
      helperAnswer: 'no',
    });
  });
});

describe('onboardingIn', () => {
  it('reads anything it does not know as not shown yet', () => {
    expect(onboardingIn('{"isWelcomed": "yes", "helperAnswer": "maybe"}')).toEqual(NEW_ONBOARDING);
    expect(onboardingIn('[true]')).toEqual(NEW_ONBOARDING);
    expect(onboardingIn('{"isWelcomed": tr')).toEqual(NEW_ONBOARDING);
  });
});
