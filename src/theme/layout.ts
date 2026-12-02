import type { ViewStyle } from 'react-native';

/**
 * A sideways scroll view in a column grows to fill the column's height, as a scroll view does by
 * default. A row of chips or tabs keeps the height of what it holds instead.
 */
export const SIDEWAYS_ROW = { flexGrow: 0 } as const satisfies ViewStyle;
