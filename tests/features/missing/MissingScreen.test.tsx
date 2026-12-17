import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { MissingScreen } from '@/features/missing/MissingScreen';

const mockDismissTo = jest.fn();

// The screen is rendered on its own, without a stack to go back in.
jest.mock('expo-router', () => ({
  ...jest.requireActual<typeof import('expo-router')>('expo-router'),
  useRouter: () => ({ dismissTo: mockDismissTo }),
}));

describe('the screen for something that is not there', () => {
  it('says what is missing as its heading', async () => {
    await render(<MissingScreen message="There is no song called “x”." />);
    expect(screen.getByRole('header', { name: 'There is no song called “x”.' })).toBeOnTheScreen();
  });

  it('leads back to the start', async () => {
    await render(<MissingScreen message="Gone." />);
    await fireEvent.press(screen.getByRole('button', { name: 'Go to the start' }));
    expect(mockDismissTo).toHaveBeenCalledWith('/');
  });
});
