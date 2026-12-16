import { memo, type FC } from 'react';
import { StyleSheet, View } from 'react-native';

import { spacing } from '@/theme/spacing';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';

const WAVEFORM_HEIGHT = 72;
/** The quietest bar still shows, so the waveform keeps its length. */
const MIN_BAR_SHARE = 0.04;

type TakeWaveformProps = {
  /** Loudness over the take's length, each from 0 to 1. */
  readonly waveform: readonly number[];
};

/** The take kept, drawn as bars of its loudness: the hit at the start, and how it dies away. */
export const TakeWaveform: FC<TakeWaveformProps> = memo(({ waveform }) => {
  const styles = useStyles();
  return (
    <View
      accessible
      accessibilityLabel="The waveform of the take"
      accessibilityRole="image"
      style={styles.waveform}
    >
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
TakeWaveform.displayName = 'TakeWaveform';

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
