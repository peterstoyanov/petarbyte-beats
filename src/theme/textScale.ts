/**
 * How far text may grow with the system's text size. Words and explanations follow it all the
 * way; these two kinds stop earlier, so the largest sizes still fit a phone:
 * - a headline is already several times the size of the text under it, and past this it breaks
 *   words in two;
 * - the studio's controls sit side by side in fixed rows, as on a hardware mixer, and past this
 *   they cover one another.
 */
export const HEADLINE_MAX_FONT_SCALE = 1.4;
export const CONTROL_MAX_FONT_SCALE = 1.3;
