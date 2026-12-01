import { OS_THEME } from './osTheme';

/**
 * The app's colors, by what they are for, in the web studio's PetarByte OS look. The look is dark
 * whatever the system's, as the web studio's is.
 */
export const colors = {
  label: OS_THEME.text,
  secondaryLabel: OS_THEME.muted,
  /**
   * Hints and captions, quieter than secondary text: a little lighter than the web's dim green,
   * which small text needs to be read on this background (5.8:1 against the web's 4.0:1).
   */
  tertiaryLabel: '#3f9a6c',
  background: OS_THEME.bg,
  /** The transport and the header, a shade apart from the page. */
  bar: OS_THEME.top,
  row: OS_THEME.panel2,
  /** A row picked or lit up. */
  raised: OS_THEME.raise,
  /** A button's face. */
  button: OS_THEME.btn,
  accent: OS_THEME.a1,
  /** The second accent: amber, for what plays and what is to be noticed. */
  accentAlt: OS_THEME.a2,
  /** Text on the accent color, such as the Play button's. */
  onAccent: OS_THEME.ink,
  /** An empty step of the channel rack. */
  cell: OS_THEME.cell,
  /** Every second beat's steps, a shade apart so the beats can be counted. */
  cellAlternate: OS_THEME.cell2,
  separator: OS_THEME.line,
  /** The outline of buttons and fields. */
  outline: OS_THEME.line2,
  /** A button that deletes something. */
  destructive: OS_THEME.bad,
  ripple: OS_THEME.line2,
  glow: OS_THEME.glow,
  textGlow: OS_THEME.textGlow,
  /** The tempo's display, a green LCD. */
  lcdBackground: OS_THEME.lcdBg,
  lcdText: OS_THEME.lcdFg,
  /** The piano roll's rows for white keys and for black keys. */
  rollWhiteRow: OS_THEME.rollA,
  rollBlackRow: OS_THEME.rollB,
  /** The track of a knob or a meter. */
  track: OS_THEME.knobTrack,
} as const;
