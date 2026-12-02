import { useCallback } from 'react';

import { openLink } from '@/platform/openLink';

/** Opens a page in the browser; a page that cannot be opened leaves the screen as it is. */
export const useOpenLink = (): ((url: string) => void) => {
  return useCallback((url: string) => {
    openLink(url).catch((error: unknown) => {
      if (__DEV__) console.warn('The page could not be opened.', url, error);
    });
  }, []);
};
