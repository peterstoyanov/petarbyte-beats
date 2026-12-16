import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';

import SongsScreen from '@/app/songs';
import { PlayerProvider } from '@/audio/player/PlayerProvider';

const mockPush = jest.fn();

jest.mock('expo-router', () => ({
  ...jest.requireActual<typeof import('expo-router')>('expo-router'),
  useRouter: () => ({ push: mockPush }),
  Stack: { Screen: () => null },
}));

describe('the songs screen', () => {
  it('opens a song in the studio', async () => {
    await render(
      <PlayerProvider>
        <SongsScreen />
      </PlayerProvider>,
    );
    await fireEvent.press(screen.getByLabelText('Open Neon Rooftop'));
    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/studio/[id]',
      params: { id: 'neon-rooftop' },
    });
  });
});
