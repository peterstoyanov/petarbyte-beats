import type { ModalProps, ViewStyle } from 'react-native';

/**
 * A scroll view grows to fill a column and shrinks to make room in it, as scroll views do by
 * default. A sideways row of chips or tabs does neither: it keeps the height of what it holds,
 * however tall or short the rest of the column is.
 */
export const SIDEWAYS_ROW = { flexGrow: 0, flexShrink: 0 } as const satisfies ViewStyle;

/**
 * How much room a window gives across, in the classes Android and Material name: a phone held
 * upright is compact, an unfolded phone or a tablet upright is medium, and a tablet on its side
 * or a phone held sideways is expanded.
 */
export type WidthClass = 'compact' | 'medium' | 'expanded';

const MEDIUM_FROM = 600;
const EXPANDED_FROM = 840;

export const widthClassOf = (width: number): WidthClass => {
  if (width < MEDIUM_FROM) return 'compact';
  if (width < EXPANDED_FROM) return 'medium';
  return 'expanded';
};

/**
 * The widest a column of text and cards grows. Lines across a whole tablet are hard to read, so
 * on a wide screen the column keeps this width in the middle.
 */
export const READABLE_WIDTH = 640;

/** Keeps a scroll view's content in a readable column in the middle of a wide screen. */
export const READABLE_COLUMN = {
  width: '100%',
  maxWidth: READABLE_WIDTH,
  alignSelf: 'center',
} as const satisfies ViewStyle;

/**
 * Every way a screen can be held. On iOS a modal allows only upright unless told otherwise, so a
 * sheet opened on a tablet on its side would turn the whole app upright.
 */
export const EVERY_ORIENTATION = [
  'portrait',
  'portrait-upside-down',
  'landscape-left',
  'landscape-right',
] as const satisfies ModalProps['supportedOrientations'];
