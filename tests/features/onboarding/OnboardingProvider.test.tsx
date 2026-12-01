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
  it('reads what was shown before, and saves the welcome and the answer to Floppy', async () => {
    const { store, saved } = memoryOnboardingStore({ isWelcomed: false, helperAnswer: 'no' });
    const { result } = await renderOnboarding(store);
    await act(async () => {});
    expect(result.current).toMatchObject({ isLoaded: true, isWelcomed: false, helperAnswer: 'no' });

    await act(() => result.current.markWelcomed());
    await act(() => result.current.answerHelper('yes'));
    expect(saved.at(-1)).toEqual({ isWelcomed: true, helperAnswer: 'yes' });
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
      result.current.markWelcomed();
      result.current.answerHelper('yes');
    });
    expect(saved).toEqual([]);

    await act(async () => finishLoading({ isWelcomed: false, helperAnswer: 'no' }));
    expect(result.current).toMatchObject({ isWelcomed: true, helperAnswer: 'yes' });
    expect(saved).toEqual([{ isWelcomed: true, helperAnswer: 'yes' }]);
  });

  it('needs a provider above it', async () => {
    await expect(renderHook(() => useOnboarding())).rejects.toThrow(/OnboardingProvider/);
  });
});
