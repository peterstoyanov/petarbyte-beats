import { Linking } from 'react-native';

/** Opens the app's page in the phone's Settings, where its permissions are given back. */
export const openSettings = async (): Promise<void> => {
  await Linking.openSettings();
};
