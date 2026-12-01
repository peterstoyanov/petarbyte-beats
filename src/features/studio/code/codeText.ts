import { FONT_FAMILY } from '@/theme/typography';

/** The smallest height of a line of code, so lines never jump as they light up. */
export const CODE_LINE_HEIGHT = 20;

/** Code is in the app's own monospaced font, as in the web studio's PetarByte OS look. */
export const CODE_FONT = FONT_FAMILY;

/**
 * How far the code follows a larger text size. Code lines are long and scroll sideways, so they
 * grow less than prose does, and never past this.
 */
export const CODE_MAX_FONT_SCALE = 1.5;
