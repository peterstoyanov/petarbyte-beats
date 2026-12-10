import { describe, expect, it, jest } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';
import type { NativeStackNavigationOptions } from 'expo-router';

import AboutScreen from '@/app/about';

// The header is drawn as its title.
jest.mock('expo-router', () => {
  const { Text } = jest.requireActual<typeof import('react-native')>('react-native');
  return {
    ...jest.requireActual<typeof import('expo-router')>('expo-router'),
    Stack: {
      Screen: ({ options }: { options: NativeStackNavigationOptions }) => (
        <Text>{`Header: ${options.title ?? ''}`}</Text>
      ),
    },
  };
});

describe('the about screen', () => {
  it('is titled About and shows the credits', async () => {
    await render(<AboutScreen />);

    expect(screen.getByText('Header: About')).toBeOnTheScreen();
    expect(screen.getByText(/by Alexander Holm/)).toBeOnTheScreen();
  });
});
