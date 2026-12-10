import type { ViewStyle } from 'react-native';

/**
 * A scroll view grows to fill a column and shrinks to make room in it, as scroll views do by
 * default. A sideways row of chips or tabs does neither: it keeps the height of what it holds,
 * however tall or short the rest of the column is.
 */
export const SIDEWAYS_ROW = { flexGrow: 0, flexShrink: 0 } as const satisfies ViewStyle;
