const FULL_ALPHA = 255;
const HEX_DIGITS = 2;

/** A color written as #rrggbb, and only so, see through by the amount given, from 0 to 1. */
export const withAlpha = (color: string, alpha: number): string =>
  `${color}${Math.round(alpha * FULL_ALPHA)
    .toString(16)
    .padStart(HEX_DIGITS, '0')}`;

/** A glow in a color, as the web studio lights its steps and notes: a soft shadow all round. */
export const glowOf = (color: string, radius: number, alpha: number): string =>
  `0 0 ${radius}px ${withAlpha(color, alpha)}`;
