import { describe, expect, it } from '@jest/globals';
import { renderHook } from '@testing-library/react-native';
import type { FC, PropsWithChildren } from 'react';

import type { RecordingSource } from '@/audio/recordings/recordingBank';
import { RecordingSourceProvider, useRecordingSource } from '@/audio/recordings/RecordingSource';
import { requireRecordingName } from '@/domain/song/ids';

const LOW = requireRecordingName('low-1');

describe('useRecordingSource', () => {
  it('finds no sounds of your own when the app has not said where they are', async () => {
    const { result } = await renderHook(() => useRecordingSource());
    expect(result.current.hitUri(LOW)).toBe('');
    await expect(result.current.instrument(LOW)).resolves.toBeUndefined();
  });

  it('finds them where the app says', async () => {
    const source: RecordingSource = {
      hitUri: (name) => `file:///recordings/${name}.wav`,
      instrument: () => Promise.resolve(undefined),
    };
    const wrapper: FC<PropsWithChildren> = ({ children }) => (
      <RecordingSourceProvider value={source}>{children}</RecordingSourceProvider>
    );
    const { result } = await renderHook(() => useRecordingSource(), { wrapper });
    expect(result.current.hitUri(LOW)).toBe('file:///recordings/low-1.wav');
  });
});
