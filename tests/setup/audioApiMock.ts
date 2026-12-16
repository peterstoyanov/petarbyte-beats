import { jest } from '@jest/globals';

// The audio engine is native code, so tests run against the library's own mock of it. The mock
// leaves out setSystemOptions, which sets up the audio session, and the microphone permission, so
// they are added; the microphone is allowed unless a test says otherwise.
jest.mock('react-native-audio-api', () => {
  const mock: typeof import('react-native-audio-api/mock') = jest.requireActual(
    'react-native-audio-api/mock',
  );
  return {
    ...mock,
    AudioManager: Object.assign(mock.AudioManager, {
      setSystemOptions: () => undefined,
      requestRecordingPermissions: () => Promise.resolve('Granted'),
    }),
  };
});
