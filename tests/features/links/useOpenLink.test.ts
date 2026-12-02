import { describe, expect, it, jest } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import { Alert } from 'react-native';

import { useOpenLink } from '@/features/links/useOpenLink';
import { openLink } from '@/platform/openLink';

jest.mock('@/platform/openLink', () => ({
  openLink: jest.fn(async () => {}),
}));

describe('useOpenLink', () => {
  it('opens the page in the browser', async () => {
    const { result } = await renderHook(() => useOpenLink());
    await act(async () => result.current('https://pstoyanov.net'));
    expect(openLink).toHaveBeenCalledWith('https://pstoyanov.net');
  });

  it('tells, with its address, of a page that could not be opened', async () => {
    jest.mocked(openLink).mockRejectedValueOnce(new Error('No browser'));
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    jest.spyOn(console, 'warn').mockImplementation(() => {});
    const { result } = await renderHook(() => useOpenLink());
    await act(async () => result.current('https://pstoyanov.net'));
    expect(alert).toHaveBeenCalledWith('The page could not be opened', 'https://pstoyanov.net');
    jest.restoreAllMocks();
  });
});
