import { useCallback } from 'react';
import { Alert } from 'react-native';

import { openLink } from '@/platform/openLink';
import { reportProblem } from '@/platform/reportProblem';

/**
 * Opens a page in the browser. A page that cannot be opened, as on a phone with no browser, is
 * told about with its address, so a tap is never met with nothing.
 */
export const useOpenLink = (): ((url: string) => void) => {
  return useCallback((url: string) => {
    openLink(url).catch((error: unknown) => {
      reportProblem(`The page ${url} could not be opened.`, error);
      Alert.alert('The page could not be opened', url);
    });
  }, []);
};
