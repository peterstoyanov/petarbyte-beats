import { openURL } from 'expo-linking';

/** Opens a web page in the browser. */
export const openLink = async (url: string): Promise<void> => {
  await openURL(url);
};
