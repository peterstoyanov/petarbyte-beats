import { useCallback, useState } from 'react';

import { usePickTheme, useTheme } from '@/theme/ThemeProvider';
import type { ThemeId } from '@/domain/look/themeIds';

export type ThemeSheetState = {
  readonly isShown: boolean;
  readonly currentId: ThemeId;
  readonly show: () => void;
  readonly close: () => void;
  readonly pick: (id: ThemeId) => void;
};

/**
 * The web studio's "Change the look": a theme picked is drawn at once, behind the sheet too,
 * so the person sees it before closing.
 */
export const useThemeSheet = (): ThemeSheetState => {
  const [isShown, setIsShown] = useState(false);
  const currentId = useTheme().id;
  const pick = usePickTheme();
  const show = useCallback(() => setIsShown(true), []);
  const close = useCallback(() => setIsShown(false), []);
  return { isShown, currentId, show, close, pick };
};
