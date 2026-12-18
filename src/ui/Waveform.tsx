import { memo, type FC } from 'react';
import { StyleSheet, View } from 'react-native';

import { spacing } from '@/theme/spacing';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';

const WAVEFORM_HEIGHT = 72;
/** The quietest bar still shows, so the waveform keeps its length. */
const MIN_BAR_SHARE = 0.04;

type WaveformProps = {
  /** Loudness over the sound's length, each from 0 to 1. */
  readonly waveform: readonly number[];
  /** What screen readers call it. */
  readonly label: string;
};

/** A sound drawn as bars of its loudness: the hit at the start, and how it dies away. */
export const Waveform: FC<WaveformProps> = memo(({ waveform, label }) => {
  const styles = useStyles();
  return (
    <View accessible accessibilityLabel={label} accessibilityRole="image" style={styles.waveform}>
      {waveform.map((level, index) => (
        <View
          // The bars never move, so each one's place is who it is.
          key={index}
          style={[styles.bar, { height: `${Math.max(level, MIN_BAR_SHARE) * 100}%` }]}
        />
      ))}
    </View>
  );
});
Waveform.displayName = 'Waveform';

const useStyles = themedStyles(({ colors, surfaces }: Theme) =>
  StyleSheet.create({
    waveform: {
      height: WAVEFORM_HEIGHT,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 2,
      paddingHorizontal: spacing.sm,
    },
    bar: {
      flex: 1,
      borderRadius: 2,
      backgroundColor: colors.accent,
      ...surfaces.glow,
    },
  }),
);
