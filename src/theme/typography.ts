import type { TextStyle } from 'react-native';

/**
 * The web studio's PetarByte OS look sets everything in Share Tech Mono, loaded when the app
 * starts (see FONTS). It has one weight only, so text is never set bolder: iOS would look for a
 * bold face it does not have and fall back to the system font.
 */
export const FONT_FAMILY = 'ShareTechMono_400Regular';

/** The text styles of the app, named after Apple's text styles; they scale with Dynamic Type. */
export const typography = {
  body: { fontFamily: FONT_FAMILY, fontSize: 17 },
  callout: { fontFamily: FONT_FAMILY, fontSize: 16 },
  subhead: { fontFamily: FONT_FAMILY, fontSize: 15 },
  footnote: { fontFamily: FONT_FAMILY, fontSize: 13 },
  caption: { fontFamily: FONT_FAMILY, fontSize: 11 },
} as const satisfies Record<string, TextStyle>;

/** Small capitals of labels, spaced as the web's: "BPM", "SWING", "PATTERNS". */
export const LABEL_LETTER_SPACING = 1.2;
