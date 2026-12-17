import { describe, expect, it } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import type { FC, PropsWithChildren } from 'react';

import { OnboardingProvider, useOnboarding } from '@/features/onboarding/OnboardingProvider';
import type { Onboarding, OnboardingStore } from '@/storage/onboardingFile';

import { memoryOnboardingStore } from '../../support/memoryOnboardingStore';

const renderOnboarding = async (store: OnboardingStore) => {
  const Wrapper: FC<PropsWithChildren> = ({ children }) => {
    return <OnboardingProvider store={store}>{children}</OnboardingProvider>;
  };
  return renderHook(() => useOnboarding(), { wrapper: Wrapper });
};

describe('OnboardingProvider', () => {
  it('reads what was answered before, and saves the path, the answer to Floppy and the language', async () => {
    const { store, saved } = memoryOnboardingStore({
      path: undefined,
      helperAnswer: 'no',
      language: 'csharp',
    });
    const { result } = await renderOnboarding(store);
    await act(async () => {});
    expect(result.current).toMatchObject({ isLoaded: true, path: undefined, helperAnswer: 'no' });

    await act(() => result.current.choosePath('own-sounds'));
    await act(() => result.current.answerHelper('yes'));
    await act(() => result.current.chooseLanguage('python'));
    expect(saved.at(-1)).toEqual({ path: 'own-sounds', helperAnswer: 'yes', language: 'python' });
  });

  it('keeps what changed while reading along with what was saved, and saves it once read', async () => {
    let finishLoading: (onboarding: Onboarding) => void = () => {};
    const saved: Onboarding[] = [];
    const store: OnboardingStore = {
      load: () =>
        new Promise((resolve) => {
          finishLoading = resolve;
        }),
      save: async (onboarding) => {
        saved.push(onboarding);
      },
    };
    const { result } = await renderOnboarding(store);
    await act(() => {
      result.current.choosePath('own-sounds');
      result.current.answerHelper('yes');
      result.current.chooseLanguage('python');
    });
    expect(saved).toEqual([]);

    await act(async () =>
      finishLoading({ path: undefined, helperAnswer: 'no', language: 'csharp' }),
    );
    expect(result.current).toMatchObject({
      path: 'own-sounds',
      helperAnswer: 'yes',
      language: 'python',
    });
    expect(saved).toEqual([{ path: 'own-sounds', helperAnswer: 'yes', language: 'python' }]);
  });

  it('needs a provider above it', async () => {
    await expect(renderHook(() => useOnboarding())).rejects.toThrow(/OnboardingProvider/);
  });
});
