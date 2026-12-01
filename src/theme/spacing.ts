/** The spacing scale: an 8 pt grid with a 4 pt half step. Styles use these names, never numbers. */
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

/** The smallest area a finger can hit reliably, in points (Apple's guideline). */
export const MIN_TOUCH_TARGET = 44;

/** Corner radii, as small as the web studio's PetarByte OS look draws them. */
export const radius = {
  /** A panel or a card, the web's --r2. */
  card: 4,
  /** A button or a tab, the web's --r. */
  tab: 3,
  /** A step of the channel rack. */
  step: 2,
  /** A note of the piano roll. */
  note: 2,
} as const;
