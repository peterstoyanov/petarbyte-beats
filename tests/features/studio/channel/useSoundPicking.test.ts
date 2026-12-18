import { describe, expect, it, jest } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';

import { requireRecordingName } from '@/domain/song/ids';
import type { YourSound } from '@/domain/sounds/yourSound';
import { useSoundPicking } from '@/features/studio/channel/useSoundPicking';

const renderPicking = () => {
  const adding = { add: jest.fn(), addYours: jest.fn() };
  return renderHook(() => useSoundPicking(adding)).then((view) => ({ ...view, ...adding }));
};

describe('useSoundPicking', () => {
  it('opens, and closes without adding anything when cancelled', async () => {
    const { result, add, addYours } = await renderPicking();
    expect(result.current.isPicking).toBe(false);

    await act(() => result.current.start());
    expect(result.current.isPicking).toBe(true);

    await act(() => result.current.cancel());
    expect(result.current.isPicking).toBe(false);
    expect(add).not.toHaveBeenCalled();
    expect(addYours).not.toHaveBeenCalled();
  });

  it('closes and adds a channel with the sound picked', async () => {
    const { result, add } = await renderPicking();
    await act(() => result.current.start());

    await act(() => result.current.pick('clap'));
    expect(result.current.isPicking).toBe(false);
    expect(add).toHaveBeenCalledWith('clap');
  });

  it('closes and adds a channel playing the sound of your own picked', async () => {
    const { result, addYours } = await renderPicking();
    const sound: YourSound = {
      form: 'instrument',
      name: requireRecordingName('cello'),
      releaseSeconds: 0.4,
    };
    await act(() => result.current.start());

    await act(() => result.current.pickYours(sound));
    expect(result.current.isPicking).toBe(false);
    expect(addYours).toHaveBeenCalledWith(sound);
  });
});
