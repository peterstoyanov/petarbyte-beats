import { afterEach, describe, expect, it, jest } from '@jest/globals';

import { fileOnboardingStore, NEW_ONBOARDING, onboardingIn } from '@/storage/onboardingFile';

/** The app's documents, in memory: one file name to its text. */
const mockFiles = new Map<string, string>();

jest.mock('expo-file-system', () => ({
  Paths: { document: 'documents' },
  File: class {
    private readonly path: string;
    constructor(directory: string, name: string) {
      this.path = `${directory}/${name}`;
    }
    get exists() {
      return mockFiles.has(this.path);
    }
    create() {
      mockFiles.set(this.path, '');
    }
    async text() {
      return mockFiles.get(this.path) ?? '';
    }
    async write(content: string) {
      mockFiles.set(this.path, content);
    }
  },
}));

afterEach(() => {
  mockFiles.clear();
});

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
