import { describe, expect, it } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import type { FC, PropsWithChildren } from 'react';

import { LessonsProvider, useLessonsDone } from '@/features/lessons/LessonsProvider';
import type { LessonsStore } from '@/storage/lessonsFile';

import { memoryLessonsStore } from '../../support/memoryLessonsStore';

const renderLessons = async (store: LessonsStore) => {
  const Wrapper: FC<PropsWithChildren> = ({ children }) => {
    return <LessonsProvider store={store}>{children}</LessonsProvider>;
  };
  return renderHook(() => useLessonsDone(), { wrapper: Wrapper });
};

describe('LessonsProvider', () => {
  it('reads the lessons done, and saves each one finished once', async () => {
    const { store, saved } = memoryLessonsStore([1]);
    const { result } = await renderLessons(store);
    await act(async () => {});
    expect([...result.current.done]).toEqual([1]);

    await act(() => result.current.markDone(4));
    await act(() => result.current.markDone(4));
    expect([...result.current.done]).toEqual([1, 4]);
    expect(saved).toEqual([[1, 4]]);
  });

  it('needs a provider above it', async () => {
    await expect(renderHook(() => useLessonsDone())).rejects.toThrow(/LessonsProvider/);
  });
});
