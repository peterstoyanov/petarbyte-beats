import { describe, expect, it, jest } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';

import NotFoundScreen from '@/app/+not-found';
import { unstable_settings } from '@/app/_layout';

// The screen is rendered on its own, without its header.
jest.mock('expo-router', () => ({
  ...jest.requireActual<typeof import('expo-router')>('expo-router'),
  Stack: { Screen: () => null },
  useRouter: () => ({ dismissTo: jest.fn() }),
}));

describe('a link to a screen the app does not have', () => {
  it('says so and leads back to the start', async () => {
    await render(<NotFoundScreen />);
    expect(screen.getByText(/There is nothing here/)).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Go to the start' })).toBeOnTheScreen();
  });

  it('keeps the start screen under any screen a link opens', () => {
    expect(unstable_settings.anchor).toBe('index');
  });
});
