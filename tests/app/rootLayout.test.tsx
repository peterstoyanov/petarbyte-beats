import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, render, screen } from '@testing-library/react-native';
import type { NativeStackNavigationOptions } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';

import RootLayout, { ErrorBoundary } from '@/app/_layout';
import { RootError } from '@/features/errors/RootError';

/** What useFonts answers: whether the font has loaded, and the error if it failed to. */
let mockFontState: [boolean, Error | null] = [true, null];

jest.mock('expo-font', () => ({
  ...jest.requireActual<typeof import('expo-font')>('expo-font'),
  useFonts: () => mockFontState,
}));
jest.mock('expo-splash-screen', () => ({
  preventAutoHideAsync: jest.fn(() => Promise.resolve(true)),
  setOptions: jest.fn(),
  hide: jest.fn(),
}));
// The stack is drawn as the names of its screens and their options, not as real navigation.
jest.mock('expo-router', () => {
  const { Text } = jest.requireActual<typeof import('react-native')>('react-native');
  const Screen = ({ name, options }: { name: string; options: NativeStackNavigationOptions }) => (
    <Text>{`${name}: ${JSON.stringify(options)}`}</Text>
  );
  const Stack = ({ children }: { children: React.ReactNode }) => <>{children}</>;
  Stack.Screen = Screen;
  return { ...jest.requireActual<typeof import('expo-router')>('expo-router'), Stack };
});

const openApp = async () => {
  await render(<RootLayout />);
  await act(async () => {});
};

beforeEach(() => {
  mockFontState = [true, null];
  jest.mocked(SplashScreen.hide).mockClear();
});

describe('the root layout', () => {
  it('draws nothing while the font loads, so no text flashes in another font', async () => {
    mockFontState = [false, null];
    await openApp();

    expect(screen.toJSON()).toBeNull();
    expect(SplashScreen.hide).not.toHaveBeenCalled();
  });

  it('draws the app in the system font when the font fails to load', async () => {
    mockFontState = [false, new Error('no font')];
    await openApp();

    expect(screen.getByText(/^studio\/\[id\]/)).toBeOnTheScreen();
  });

  it('takes the launch screen down once the theme picked is read', async () => {
    await openApp();

    expect(SplashScreen.hide).toHaveBeenCalled();
  });

  it("gives the studios a solid header, since the studio's transport does not scroll", async () => {
    await openApp();

    for (const route of ['studio/[id]', 'studio/draft']) {
      expect(screen.getByText(`${route}: {"headerTransparent":false}`)).toBeOnTheScreen();
    }
  });

  it("shows the app's error screen when a screen fails to draw", () => {
    expect(ErrorBoundary).toBe(RootError);
  });
});
