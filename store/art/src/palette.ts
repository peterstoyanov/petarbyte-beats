import { CODE_COLORS } from '@/theme/codeColors';
import { THEMES } from '@/theme/themeTokens';

/** The app's own look, PetarByte OS, so the art and the app are one product. */
const OS = THEMES.find((theme) => theme.id === 'os') ?? THEMES[0];

/**
 * The colours of the art. Light comes from the app: the phosphor green of a hit, the near-white of
 * a loud one, the orange of the step playing as the studio lights it in the code. The backdrop is
 * that green, deep and saturated: the stores ask for a colour that stands out against both their
 * light and dark pages, which black and grey do not.
 */
export const PALETTE = {
  hit: OS.a1,
  loudHit: OS.hlFn,
  rest: OS.dim,
  playing: CODE_COLORS.stepOn,
  rim: OS.a3,
  /** Printed on the body, as the lanes are named in the code. */
  print: OS.muted,
  headline: OS.hlFn,
  kicker: OS.text,
  backdrop: '#0b6e45',
  body: '#141a17',
  key: '#1b221e',
} as const;
