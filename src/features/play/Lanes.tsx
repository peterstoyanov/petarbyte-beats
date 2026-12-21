import { memo, type FC } from 'react';
import { StyleSheet, View } from 'react-native';

import { pitchClassOf } from '@/domain/music/notes';
import type { KeyboardLayout } from '@/domain/play/keyboard';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';

/**
 * A hairline above each C, the start of every octave, so the light rising from the keys has lanes
 * to rise in and the space above them reads as part of the instrument.
 */
export const Lanes: FC<{ readonly layout: KeyboardLayout }> = memo(({ layout }) => {
  const styles = useStyles();
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {layout.keys
        .filter((key) => !key.isBlack && pitchClassOf(key.midi) === 0)
        .map((key) => (
          <View key={key.midi} style={[styles.lane, { left: key.x }]} />
        ))}
    </View>
  );
});
Lanes.displayName = 'Lanes';

const useStyles = themedStyles(({ colors }: Theme) =>
  StyleSheet.create({
    lane: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      width: StyleSheet.hairlineWidth,
      backgroundColor: colors.separator,
    },
  }),
);
