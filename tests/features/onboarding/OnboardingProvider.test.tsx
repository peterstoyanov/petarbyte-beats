import { describe, expect, it } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import type { FC, PropsWithChildren } from 'react';

import { OnboardingProvider, useOnboarding } from '@/features/onboarding/OnboardingProvider';
import type { OnboardingStore } from '@/storage/onboardingFile';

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

  it('needs a provider above it', async () => {
    await expect(renderHook(() => useOnboarding())).rejects.toThrow(/OnboardingProvider/);
  });
});
