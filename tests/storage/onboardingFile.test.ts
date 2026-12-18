import { afterEach, describe, expect, it, jest } from '@jest/globals';

import { fileOnboardingStore, NEW_ONBOARDING, onboardingIn } from '@/storage/onboardingFile';

import { clearDocuments } from '../support/memoryDocuments';

jest.mock('expo-file-system', () => jest.requireActual('../support/memoryDocuments'));

afterEach(clearDocuments);

describe('fileOnboardingStore', () => {
  it('has been told nothing until something is saved, then reads it back', async () => {
    await expect(fileOnboardingStore.load()).resolves.toEqual(NEW_ONBOARDING);
    await fileOnboardingStore.save({
      path: 'code-only',
      helperAnswer: 'no',
      language: 'python',
      visits: 4,
    });
    await expect(fileOnboardingStore.load()).resolves.toEqual({
      path: 'code-only',
      helperAnswer: 'no',
      language: 'python',
      visits: 4,
    });
  });
});

describe('onboardingIn', () => {
  it('reads anything it does not know as not asked yet', () => {
    expect(onboardingIn('{"path": "music", "helperAnswer": "maybe", "language": "ruby"}')).toEqual(
      NEW_ONBOARDING,
    );
    expect(onboardingIn('[true]')).toEqual(NEW_ONBOARDING);
    // A welcome seen by an earlier version asks nothing of this one.
    expect(onboardingIn('{"isWelcomed": true}')).toEqual(NEW_ONBOARDING);
    expect(onboardingIn('{"path": "co')).toEqual(NEW_ONBOARDING);
    expect(onboardingIn('{"visits": -2}')).toEqual(NEW_ONBOARDING);
    expect(onboardingIn('{"visits": 1.5}')).toEqual(NEW_ONBOARDING);
  });
});
