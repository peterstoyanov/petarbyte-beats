import { setStringAsync } from 'expo-clipboard';

/** Puts text on the system clipboard. */
export const copyText = async (text: string): Promise<void> => {
  await setStringAsync(text);
};
