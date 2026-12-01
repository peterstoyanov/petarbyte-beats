import { jest } from '@jest/globals';

// Jest loads Reanimated and its worklets as on the web, where there is no UI runtime. The gesture
// handler asks for that runtime as it starts, which the web build answers with an error, so tests
// answer that there is none.
jest.mock('react-native-worklets', () => ({
  ...jest.requireActual<object>('react-native-worklets'),
  getUIRuntimeHolder: () => undefined,
}));
