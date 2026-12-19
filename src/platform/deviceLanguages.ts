import { useLocales } from 'expo-localization';
import { useMemo } from 'react';

/**
 * The languages the phone is set to, most preferred first, such as ["bg-BG", "en-US"]. They are
 * read again when the person changes them in the phone's settings while the app is open.
 */
export const useDeviceLanguages = (): readonly string[] => {
  const locales = useLocales();
  return useMemo(() => locales.map((locale) => locale.languageTag), [locales]);
};
