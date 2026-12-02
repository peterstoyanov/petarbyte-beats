import type { NativeStackHeaderItem } from 'expo-router';
import type { ReactElement } from 'react';

/**
 * A header button as a bar item of its own. On iOS 26+ the system draws a glass capsule behind
 * header buttons; the song list's buttons have their own frame, so the capsule is hidden.
 */
export const ownHeaderItems = (button: ReactElement): NativeStackHeaderItem[] => {
  return [{ type: 'custom', element: button, hidesSharedBackground: true }];
};
