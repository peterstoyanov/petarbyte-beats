import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import { AccessibilityInfo } from 'react-native';

import { useNotice } from '@/features/notice/useNotice';

afterEach(() => {
  jest.restoreAllMocks();
});

describe('useNotice', () => {
  it('shows a message and reads it out to screen reader users', async () => {
    const announce = jest.spyOn(AccessibilityInfo, 'announceForAccessibility');
    const { result } = await renderHook(() => useNotice());

    await act(() => result.current.tell('The piano is silent.'));

    expect(result.current.notice).toBe('The piano is silent.');
    expect(announce).toHaveBeenCalledWith('The piano is silent.');
  });

  it('clears the message', async () => {
    const { result } = await renderHook(() => useNotice());
    await act(() => result.current.tell('The piano is silent.'));
    await act(() => result.current.clear());
    expect(result.current.notice).toBeUndefined();
  });

  it('lets a message go by itself after a while, when asked to, and keeps one told again', async () => {
    jest.useFakeTimers();
    try {
      const { result } = await renderHook(() => useNotice({ hideAfterMs: 3000 }));
      await act(() => result.current.tell('Code copied.'));
      await act(() => jest.advanceTimersByTime(2000));
      await act(() => result.current.tell('Link copied.'));
      await act(() => jest.advanceTimersByTime(2000));
      expect(result.current.notice).toBe('Link copied.');

      await act(() => jest.advanceTimersByTime(1000));
      expect(result.current.notice).toBeUndefined();
    } finally {
      jest.useRealTimers();
    }
  });

  it('gives the same message told again its full time', async () => {
    jest.useFakeTimers();
    try {
      const { result } = await renderHook(() => useNotice({ hideAfterMs: 3000 }));
      await act(() => result.current.tell('Code copied.'));
      await act(() => jest.advanceTimersByTime(2000));
      await act(() => result.current.tell('Code copied.'));
      await act(() => jest.advanceTimersByTime(2000));
      expect(result.current.notice).toBe('Code copied.');

      await act(() => jest.advanceTimersByTime(1000));
      expect(result.current.notice).toBeUndefined();
    } finally {
      jest.useRealTimers();
    }
  });

  it('keeps a message until it is replaced, unless asked otherwise', async () => {
    jest.useFakeTimers();
    try {
      const { result } = await renderHook(() => useNotice());
      await act(() => result.current.tell('The piano is silent.'));
      await act(() => jest.advanceTimersByTime(60_000));
      expect(result.current.notice).toBe('The piano is silent.');
    } finally {
      jest.useRealTimers();
    }
  });
});
