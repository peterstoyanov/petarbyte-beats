import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import * as SplashScreen from 'expo-splash-screen';

import { RootError } from '@/features/errors/RootError';

jest.mock('expo-splash-screen', () => ({ hide: jest.fn() }));

describe('RootError', () => {
  it('takes the launch screen down, says what went wrong and tries again', async () => {
    const retry = jest.fn(async () => {});
    await render(<RootError error={new Error('The song could not be read.')} retry={retry} />);
    expect(SplashScreen.hide).toHaveBeenCalled();
    expect(screen.getByText('The song could not be read.')).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'Try again' }));
    expect(retry).toHaveBeenCalled();
  });
});
