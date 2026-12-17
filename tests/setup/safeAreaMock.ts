import { jest } from '@jest/globals';

// Tests draw screens without the native safe area, so they get the library's own stand-in: no
// insets, and safe area views that are plain views.
jest.mock('react-native-safe-area-context', () => {
  const mock: { default: object } = jest.requireActual('react-native-safe-area-context/jest/mock');
  return mock.default;
});
