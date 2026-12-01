import type { ViewStyle } from 'react-native';

import { colors } from './colors';
import { OS_THEME } from './osTheme';
import { radius } from './spacing';

/**
 * The faces the web studio's PetarByte OS look gives its controls, shared so every button and
 * panel of the app is drawn alike.
 */
export const surfaces = {
  /** A button: a dark face with a dashed phosphor outline, as the web's .btn. */
  button: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.outline,
    borderRadius: radius.tab,
    backgroundColor: colors.button,
  },
  /** A button that is on: lit in the accent, glowing. */
  buttonOn: {
    borderStyle: 'solid',
    borderColor: colors.accent,
    backgroundColor: colors.accent,
    boxShadow: `0 0 14px ${OS_THEME.glow}`,
  },
  /** A panel: a raised face with a fine outline. */
  panel: {
    borderWidth: 1,
    borderColor: colors.separator,
    borderRadius: radius.card,
    backgroundColor: OS_THEME.panel,
  },
  /** Something lit up, glowing as on a phosphor screen. */
  glow: {
    boxShadow: `0 0 14px ${OS_THEME.glow}`,
  },
} as const satisfies Record<string, ViewStyle>;
