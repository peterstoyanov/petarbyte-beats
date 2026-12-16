import { describe, expect, it } from '@jest/globals';
import { renderHook } from '@testing-library/react-native';
import type { FC, PropsWithChildren } from 'react';

import { RecordingSourceProvider, useRecordingSource } from '@/audio/recordings/RecordingSource';
import { requireRecordingName } from '@/domain/song/ids';

const LOW = requireRecordingName('low-1');

describe('useRecordingSource', () => {
  it('finds no recordings when the app has not said where they are', async () => {
    const { result } = await renderHook(() => useRecordingSource());
    expect(result.current(LOW)).toBe('');
  });

  it('finds them where the app says', async () => {
    const source = (name: string) => `file:///recordings/${name}.wav`;
    const wrapper: FC<PropsWithChildren> = ({ children }) => (
      <RecordingSourceProvider value={source}>{children}</RecordingSourceProvider>
    );
    const { result } = await renderHook(() => useRecordingSource(), { wrapper });
    expect(result.current(LOW)).toBe('file:///recordings/low-1.wav');
  });
});
