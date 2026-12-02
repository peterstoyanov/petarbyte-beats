import { memo, type FC } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { MIN_TOUCH_TARGET, spacing } from '@/theme/spacing';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';

type AboutRowProps = {
  readonly onOpen: () => void;
};

/** At the end of the song list: about the app and the credits for its sounds. */
export const AboutRow: FC<AboutRowProps> = memo(({ onOpen }) => {
  const styles = useStyles();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint="Opens what the app is, and the credits for its sounds."
      hitSlop={spacing.sm}
      onPress={onOpen}
      style={styles.row}
    >
      <Text style={styles.label}>About and credits</Text>
    </Pressable>
  );
});
AboutRow.displayName = 'AboutRow';

const useStyles = themedStyles(({ colors, typography }: Theme) =>
  StyleSheet.create({
    row: {
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: MIN_TOUCH_TARGET,
      marginTop: spacing.lg,
    },
    label: {
      ...typography.footnote,
      color: colors.secondaryLabel,
      textDecorationLine: 'underline',
    },
  }),
);
