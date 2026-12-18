import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import type { FC, PropsWithChildren } from 'react';

import { OnboardingProvider } from '@/features/onboarding/OnboardingProvider';
import { useFloppy } from '@/features/studio/helper/useFloppy';
import type { Onboarding } from '@/storage/onboardingFile';

import { memoryOnboardingStore } from '../../../support/memoryOnboardingStore';

const renderFloppy = async (canOffer: boolean, onboarding?: Onboarding) => {
  const { store, saved } = memoryOnboardingStore(onboarding);
  const startFirstLesson = jest.fn<() => void>();
  const Wrapper: FC<PropsWithChildren> = ({ children }) => {
    return <OnboardingProvider store={store}>{children}</OnboardingProvider>;
  };
  const view = await renderHook(
    ({ isQuiet }: { isQuiet: boolean }) => useFloppy({ canOffer: isQuiet, startFirstLesson }),
    { wrapper: Wrapper, initialProps: { isQuiet: canOffer } },
  );
  await act(async () => {});
  return { ...view, saved, startFirstLesson };
};

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

describe('useFloppy', () => {
  it('offers once, a few seconds in, and starts the first lesson on yes', async () => {
    const { result, saved, startFirstLesson } = await renderFloppy(true);
    await act(() => jest.advanceTimersByTime(5900));
    expect(result.current.speech).toBeUndefined();
    await act(() => jest.advanceTimersByTime(100));
    expect(result.current.speech).toBe('offer');

    await act(() => result.current.answer(true));
    expect(result.current.speech).toBeUndefined();
    expect(startFirstLesson).toHaveBeenCalledTimes(1);
    expect(saved.at(-1)).toMatchObject({ helperAnswer: 'yes' });
  });

  it('waits to offer until the studio is quiet', async () => {
    const { result, rerender } = await renderFloppy(false);
    await act(() => jest.advanceTimersByTime(10000));
    expect(result.current.speech).toBeUndefined();
    await rerender({ isQuiet: true });
    await act(() => jest.advanceTimersByTime(5900));
    expect(result.current.speech).toBeUndefined();
    await act(() => jest.advanceTimersByTime(100));
    expect(result.current.speech).toBe('offer');
  });

  it('does not offer again once answered, and says what he can do when tapped', async () => {
    const { result } = await renderFloppy(true, {
      path: 'music-and-code',
      helperAnswer: 'no',
      language: 'csharp',
      visits: 0,
    });
    await act(() => jest.advanceTimersByTime(20000));
    expect(result.current.speech).toBeUndefined();
    await act(() => result.current.tap());
    expect(result.current.speech).toBe('menu');
    await act(() => result.current.tap());
    expect(result.current.speech).toBeUndefined();
  });
});
