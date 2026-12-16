import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FC,
  type PropsWithChildren,
} from 'react';

import { DEFAULT_THEME_ID, type ThemeId } from '@/domain/look/themeIds';
import { reportProblem } from '@/platform/reportProblem';
import { fileThemeStore, type ThemeStore } from '@/storage/themeFile';

import { themeWithId, type Theme } from './theme';

type ThemeChoice = {
  readonly theme: Theme;
  /** Whether the theme picked before has been read, so the app is drawn in it. */
  readonly isRead: boolean;
  readonly pickTheme: (id: ThemeId) => void;
};

/** PetarByte OS until a provider says otherwise, so a part drawn on its own still has a theme. */
const ThemeContext = createContext<ThemeChoice>({
  theme: themeWithId(DEFAULT_THEME_ID),
  isRead: true,
  pickTheme: () => {},
});

/** How long the app waits for the saved theme before it is drawn in PetarByte OS. */
const THEME_READ_TIMEOUT_MS = 1500;

type ThemeProviderProps = PropsWithChildren<{
  /** Where the theme picked is kept; the app's documents unless a test gives another. */
  readonly store?: ThemeStore;
}>;

/**
 * The theme the app is drawn in, picked as in the web studio and remembered for next time.
 * PetarByte OS is the default; a theme picked before the saved one is read wins over it.
 */
export const ThemeProvider: FC<ThemeProviderProps> = ({ store = fileThemeStore, children }) => {
  const [id, setId] = useState<ThemeId>(DEFAULT_THEME_ID);
  const [isRead, setIsRead] = useState(false);
  const isPicked = useRef(false);

  useEffect(() => {
    let isCurrent = true;
    // The launch screen waits for the saved theme; a read that hangs must not keep it up.
    const stopWaiting = setTimeout(() => setIsRead(true), THEME_READ_TIMEOUT_MS);
    store
      .load()
      .then((saved) => {
        if (isCurrent && saved !== undefined && !isPicked.current) setId(saved);
      })
      .catch((error: unknown) => {
        reportProblem('The theme picked could not be read.', error);
      })
      .finally(() => {
        if (isCurrent) setIsRead(true);
      });
    return () => {
      isCurrent = false;
      clearTimeout(stopWaiting);
    };
  }, [store]);

  const pickTheme = useCallback(
    (picked: ThemeId) => {
      isPicked.current = true;
      setId(picked);
      store.save(picked).catch((error: unknown) => {
        reportProblem('The theme picked could not be saved.', error);
      });
    },
    [store],
  );

  const value = useMemo(
    () => ({ theme: themeWithId(id), isRead, pickTheme }),
    [id, isRead, pickTheme],
  );
  return <ThemeContext value={value}>{children}</ThemeContext>;
};

/** The theme the app is drawn in. */
export const useTheme = (): Theme => use(ThemeContext).theme;

/** Whether the theme picked before has been read; until then the app is drawn in PetarByte OS. */
export const useIsThemeRead = (): boolean => use(ThemeContext).isRead;

export const usePickTheme = (): ((id: ThemeId) => void) => use(ThemeContext).pickTheme;

/**
 * A hook for a component's styles in the theme the app is drawn in, made at load from a function
 * of the theme. Each theme's styles are made once and kept, so drawing costs no more than with
 * styles made at load:
 *
 *   const useStyles = themedStyles(({ colors }) => StyleSheet.create({ ... }));
 */
export const themedStyles = <Styles,>(stylesOf: (theme: Theme) => Styles): (() => Styles) => {
  const made = new Map<ThemeId, Styles>();
  const stylesIn = (theme: Theme): Styles => {
    const kept = made.get(theme.id);
    if (kept !== undefined) return kept;
    const styles = stylesOf(theme);
    made.set(theme.id, styles);
    return styles;
  };
  const useThemedStyles = (): Styles => stylesIn(useTheme());
  return useThemedStyles;
};

/** Android's ripples in the theme's color: over a control, or round it for a borderless one. */
export const useRipples = themedStyles(({ colors }) => ({
  over: { color: colors.ripple, foreground: true },
  round: { color: colors.ripple, borderless: true },
}));
