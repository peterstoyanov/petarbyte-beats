import { describe, expect, it } from '@jest/globals';

import APP_CONFIG from '../../app.json';

/**
 * What App Review and Play review read from the app's own configuration. Each of these has sent
 * apps back when it was missing or said too much, so it is checked like code.
 */

const { ios, android, plugins } = APP_CONFIG.expo;

type AudioPluginOptions = {
  readonly iosBackgroundMode: boolean;
  readonly iosMicrophonePermission: string;
  readonly androidForegroundService: boolean;
  readonly androidPermissions: readonly string[];
};

const isAudioPlugin = (entry: unknown): entry is readonly [string, AudioPluginOptions] =>
  Array.isArray(entry) && entry[0] === 'react-native-audio-api';

const audioPluginOptions = (): AudioPluginOptions => {
  const entries: readonly unknown[] = plugins;
  const plugin = entries.find(isAudioPlugin);
  if (plugin === undefined) throw new Error('react-native-audio-api is not configured.');
  return plugin[1];
};

describe('what the app tells App Review', () => {
  it('answers the export question: it uses no encryption of its own', () => {
    expect(ios.config.usesNonExemptEncryption).toBe(false);
  });

  it('declares in its privacy manifest that it tracks nothing and collects nothing', () => {
    expect(ios.privacyManifests.NSPrivacyTracking).toBe(false);
    expect(ios.privacyManifests.NSPrivacyTrackingDomains).toEqual([]);
    expect(ios.privacyManifests.NSPrivacyCollectedDataTypes).toEqual([]);
  });

  it('gives a reason for every API that needs one', () => {
    for (const api of ios.privacyManifests.NSPrivacyAccessedAPITypes) {
      expect(api.NSPrivacyAccessedAPIType).toMatch(/^NSPrivacyAccessedAPICategory/);
      expect(api.NSPrivacyAccessedAPITypeReasons.length).toBeGreaterThan(0);
    }
  });

  it('says what the microphone records, why, and where the sound stays', () => {
    const purpose = audioPluginOptions().iosMicrophonePermission;
    expect(purpose).toMatch(/knock, a clap or a tune you hum/);
    expect(purpose).toMatch(/to build beats/);
    expect(purpose).toMatch(/stay on this phone/);
  });

  it('records only while the app is open', () => {
    expect(audioPluginOptions().iosBackgroundMode).toBe(false);
  });
});

describe('what the app asks of Android', () => {
  it('asks for the microphone only, and never for storage or drawing over other apps', () => {
    expect(android.permissions).toEqual([]);
    expect(audioPluginOptions().androidPermissions).toEqual(['android.permission.RECORD_AUDIO']);
    expect(audioPluginOptions().androidForegroundService).toBe(false);
    expect(android.blockedPermissions).toEqual(
      expect.arrayContaining([
        'android.permission.READ_EXTERNAL_STORAGE',
        'android.permission.WRITE_EXTERNAL_STORAGE',
        'android.permission.SYSTEM_ALERT_WINDOW',
      ]),
    );
  });
});
