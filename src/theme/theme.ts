import { Platform, type TextStyle, type ViewStyle } from 'react-native';

import type { TokenKind } from '@/domain/csharp/codeTokens';
import type { ThemeId } from '@/domain/look/themeIds';
import { soundGroup, type SoundGroup, type SoundId } from '@/domain/sounds/catalog';

import { mixColors } from './colorMix';
import { THEMES, type ThemeTokens } from './themeTokens';

/** Share Tech Mono, as the web's PetarByte OS themes set everything; loaded when the app starts. */
export const MONO_FONT_FAMILY = 'ShareTechMono_400Regular';
const SYSTEM_MONO_FONT_FAMILY = Platform.select({ ios: 'Menlo', default: 'monospace' });
/** Small capitals of labels, spaced as the web's: "BPM", "SWING", "PATTERNS". */
export const LABEL_LETTER_SPACING = 1.2;
/** A tertiary text leans from the theme's dim text toward its muted one, so it is quiet and readable. */
const TERTIARY_SHARE = 0.4;
/** Comments are a quarter lighter than the web's, toward the code's text, to be read on its back. */
const COMMENT_SHARE = 0.75;
/** The web's Plucked and Winds groups are color-mix() blends of the others. */
const PLUCKED_DRUMS_SHARE = 0.55;
const WINDS_SYNTHS_SHARE = 0.5;
/** The orchestra is warm: between the keys and the bass. */
const ORCHESTRA_KEYS_SHARE = 0.6;
const GLOW_RADIUS = 14;
const BEVEL_WIDTH = 2;
const BEVEL_LIGHT = '#ffffff';
const BEVEL_DARK = '#808080';
const HARD_SHADOW = '3px 3px 0 #000000';

const TEXT_SIZES = {
  /** The start screen's headline. */
  display: 40,
  body: 17,
  callout: 16,
  subhead: 15,
  footnote: 13,
  caption: 11,
} as const;

export type TextStyleName = keyof typeof TEXT_SIZES;

/**
 * Everything the app draws with, worked out from one of the web's themes: colors by what they are
 * for, the faces of buttons and panels, text styles, corners, the sound groups' colors and the
 * code's. Made once for each theme.
 */
export type Theme = {
  readonly id: ThemeId;
  readonly tokens: ThemeTokens;
  readonly colors: ReturnType<typeof colorsOf>;
  readonly surfaces: ReturnType<typeof surfacesOf>;
  readonly typography: Readonly<Record<TextStyleName, TextStyle>>;
  /**
   * A bold term. Share Tech Mono has one weight, and iOS falls back to the system font for a
   * bolder one, so the themes set in it show a term in their accent instead.
   */
  readonly emphasis: TextStyle;
  readonly radius: {
    readonly card: number;
    readonly tab: number;
    readonly step: number;
    readonly note: number;
  };
  readonly soundGroupColors: Readonly<Record<SoundGroup, string>>;
  readonly tokenColors: Readonly<Record<TokenKind, string>>;
  /** Code's font: Share Tech Mono in the themes set in it, the system's monospaced font in others. */
  readonly codeFont: string;
};

/** A loud step on a dark rack, as the web lights it. */
const LOUD_ON_DARK = '#ffffff';

const colorsOf = (tokens: ThemeTokens) => ({
  label: tokens.text,
  secondaryLabel: tokens.muted,
  tertiaryLabel: mixColors(tokens.dim, tokens.muted, TERTIARY_SHARE),
  background: tokens.bg,
  /** A screen's own background: none where the theme's sky shows behind every screen. */
  screen: tokens.backdrop === undefined ? tokens.bg : 'transparent',
  /** A loud step: white, or the text color where the steps are white already. */
  loudStep: tokens.isLight ? tokens.text : LOUD_ON_DARK,
  /** The transport and the header, a shade apart from the page. */
  bar: tokens.top,
  row: tokens.panel2,
  /** A row picked or lit up. */
  raised: tokens.raise,
  button: tokens.btn,
  accent: tokens.a1,
  /** The second accent, for what plays and what is to be noticed. */
  accentAlt: tokens.a2,
  /** The third accent, the master's in the mixer. */
  accentThird: tokens.a3,
  onAccent: tokens.ink,
  cell: tokens.cell,
  cellAlternate: tokens.cell2,
  separator: tokens.line,
  outline: tokens.line2,
  destructive: tokens.bad,
  ripple: tokens.line2,
  glow: tokens.glow ?? 'transparent',
  lcdBackground: tokens.lcdBg,
  lcdText: tokens.lcdFg,
  track: tokens.knobTrack,
  rollWhiteRow: tokens.rollA,
  rollBlackRow: tokens.rollB,
  pianoWhiteKey: tokens.keyW,
  pianoBlackKey: tokens.keyB,
  pianoKeyName: tokens.dim,
  /** Text on a note or a lit step in a sound's color. */
  onSound: tokens.noteText,
  codeBackground: tokens.codeBg,
  codeText: tokens.codeText,
});

/** A glow in the theme's color, or none for the themes the web draws flat. */
const glowOf = (tokens: ThemeTokens): ViewStyle =>
  tokens.glow === undefined ? {} : { boxShadow: `0 0 ${GLOW_RADIUS}px ${tokens.glow}` };

const BUTTON_OUTLINES = {
  dashed: (tokens: ThemeTokens): ViewStyle => ({
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: tokens.line2,
  }),
  solid: (tokens: ThemeTokens): ViewStyle => ({ borderWidth: 1, borderColor: tokens.line2 }),
  bevel: (): ViewStyle => ({
    borderWidth: BEVEL_WIDTH,
    borderTopColor: BEVEL_LIGHT,
    borderLeftColor: BEVEL_LIGHT,
    borderBottomColor: BEVEL_DARK,
    borderRightColor: BEVEL_DARK,
  }),
  hard: (tokens: ThemeTokens): ViewStyle => ({
    borderWidth: 1,
    borderColor: tokens.line2,
    boxShadow: HARD_SHADOW,
  }),
} as const satisfies Record<ThemeTokens['buttonLook'], (tokens: ThemeTokens) => ViewStyle>;

const surfacesOf = (tokens: ThemeTokens) => ({
  /** A button: the theme's face and outline, as the web's .btn. */
  button: {
    ...BUTTON_OUTLINES[tokens.buttonLook](tokens),
    borderRadius: tokens.radius.button,
    backgroundColor: tokens.btn,
  } satisfies ViewStyle,
  /** A button that is on: lit in the accent, glowing where the theme glows. */
  buttonOn: {
    borderStyle: 'solid',
    borderColor: tokens.a1,
    backgroundColor: tokens.a1,
    ...glowOf(tokens),
  } satisfies ViewStyle,
  /** A panel: a raised face with a fine outline. */
  panel: {
    borderWidth: 1,
    borderColor: tokens.line,
    borderRadius: tokens.radius.panel,
    backgroundColor: tokens.panel,
  } satisfies ViewStyle,
  /** Something lit up, glowing where the theme glows. */
  glow: glowOf(tokens),
});

const typographyOf = (tokens: ThemeTokens): Theme['typography'] => {
  const fontFamily = tokens.font === 'mono' ? MONO_FONT_FAMILY : undefined;
  const styleOf = (fontSize: number): TextStyle =>
    fontFamily === undefined ? { fontSize } : { fontFamily, fontSize };
  return {
    display: styleOf(TEXT_SIZES.display),
    body: styleOf(TEXT_SIZES.body),
    callout: styleOf(TEXT_SIZES.callout),
    subhead: styleOf(TEXT_SIZES.subhead),
    footnote: styleOf(TEXT_SIZES.footnote),
    caption: styleOf(TEXT_SIZES.caption),
  };
};

const soundGroupColorsOf = (tokens: ThemeTokens): Theme['soundGroupColors'] => ({
  Drums: tokens.hDrums,
  Keys: tokens.hKeys,
  Orchestra: mixColors(tokens.hKeys, tokens.hBass, ORCHESTRA_KEYS_SHARE),
  Plucked: mixColors(tokens.hDrums, tokens.hKeys, PLUCKED_DRUMS_SHARE),
  Synths: tokens.hSynths,
  Winds: mixColors(tokens.hSynths, tokens.hKeys, WINDS_SYNTHS_SHARE),
  Bass: tokens.hBass,
});

const tokenColorsOf = (tokens: ThemeTokens): Theme['tokenColors'] => ({
  comment: mixColors(tokens.hlCom, tokens.codeText, COMMENT_SHARE),
  string: tokens.hlStr,
  number: tokens.hlNum,
  keyword: tokens.hlKw,
  type: tokens.hlType,
  function: tokens.hlFn,
  plain: tokens.codeText,
});

const themeOf = (tokens: ThemeTokens): Theme => ({
  id: tokens.id,
  tokens,
  colors: colorsOf(tokens),
  surfaces: surfacesOf(tokens),
  typography: typographyOf(tokens),
  emphasis: tokens.font === 'mono' ? { color: tokens.a1 } : { fontWeight: '600' },
  radius: {
    card: tokens.radius.panel,
    tab: tokens.radius.button,
    step: Math.min(tokens.radius.button, 2),
    note: Math.min(tokens.radius.button, 2),
  },
  soundGroupColors: soundGroupColorsOf(tokens),
  tokenColors: tokenColorsOf(tokens),
  codeFont: tokens.font === 'mono' ? MONO_FONT_FAMILY : SYSTEM_MONO_FONT_FAMILY,
});

const BUILT = new Map<ThemeId, Theme>(THEMES.map((tokens) => [tokens.id, themeOf(tokens)]));

/** The theme with this id, made once. */
export const themeWithId = (id: ThemeId): Theme => {
  const theme = BUILT.get(id);
  if (theme === undefined) throw new Error(`There is no theme ${id}.`);
  return theme;
};

/** A sound's color in a theme: its group's. */
export const soundColorIn = (theme: Theme, sound: SoundId): string =>
  theme.soundGroupColors[soundGroup(sound)];
