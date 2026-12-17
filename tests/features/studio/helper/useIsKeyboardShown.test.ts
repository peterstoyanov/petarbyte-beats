import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import { Keyboard, type KeyboardEventName } from 'react-native';

import { useIsKeyboardShown } from '@/features/studio/helper/useIsKeyboardShown';

/** The keyboard's listeners, by event, to call as the system would. */
const listenKeyboard = () => {
  const listeners = new Map<KeyboardEventName, () => void>();
  const remove = jest.fn();
  jest.spyOn(Keyboard, 'addListener').mockImplementation((event, listener) => {
    listeners.set(event, () => listener({} as never));
    return { remove };
  });
  return { emit: (event: KeyboardEventName) => listeners.get(event)?.(), remove };
};

afterEach(() => {
  jest.restoreAllMocks();
});

describe('useIsKeyboardShown', () => {
  it('follows the keyboard up and down', async () => {
    const keyboard = listenKeyboard();
    const { result } = await renderHook(() => useIsKeyboardShown());
    expect(result.current).toBe(false);

    await act(() => keyboard.emit('keyboardDidShow'));
    expect(result.current).toBe(true);
    await act(() => keyboard.emit('keyboardDidHide'));
    expect(result.current).toBe(false);
  });

  it('starts from the keyboard as it is', async () => {
    jest.spyOn(Keyboard, 'isVisible').mockReturnValue(true);
    const { result } = await renderHook(() => useIsKeyboardShown());
    expect(result.current).toBe(true);
  });

  it('stops listening when it goes', async () => {
    const keyboard = listenKeyboard();
    const { unmount } = await renderHook(() => useIsKeyboardShown());
    await unmount();
    expect(keyboard.remove).toHaveBeenCalledTimes(2);
  });
});
