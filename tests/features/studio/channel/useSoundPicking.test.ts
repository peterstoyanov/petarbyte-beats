import { describe, expect, it, jest } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';

import { useSoundPicking } from '@/features/studio/channel/useSoundPicking';

describe('useSoundPicking', () => {
  it('opens, and closes without adding anything when cancelled', async () => {
    const addChannel = jest.fn();
    const { result } = await renderHook(() => useSoundPicking(addChannel));
    expect(result.current.isPicking).toBe(false);

    await act(() => result.current.start());
    expect(result.current.isPicking).toBe(true);

    await act(() => result.current.cancel());
    expect(result.current.isPicking).toBe(false);
    expect(addChannel).not.toHaveBeenCalled();
  });

  it('closes and adds a channel with the sound picked', async () => {
    const addChannel = jest.fn();
    const { result } = await renderHook(() => useSoundPicking(addChannel));
    await act(() => result.current.start());

    await act(() => result.current.pick('clap'));
    expect(result.current.isPicking).toBe(false);
    expect(addChannel).toHaveBeenCalledWith('clap');
  });
});
