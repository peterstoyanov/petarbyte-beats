/** How far apart, on the color wheel, the colors of one pattern and the next are. */
const HUE_STEP = 67;
const FIRST_HUE = 150;
const FULL_CIRCLE = 360;

/**
 * Each pattern's color, as the web studio gives it by the pattern's place in the song, so a
 * pattern has the same color in its button and wherever it comes in the arrangement.
 */
export const patternColor = (index: number, alpha = 1): string =>
  `hsla(${(index * HUE_STEP + FIRST_HUE) % FULL_CIRCLE}, 70%, 60%, ${alpha})`;
