import { useCallback, type FC } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { useOpenLink } from '@/features/links/useOpenLink';
import { MIN_TOUCH_TARGET, spacing } from '@/theme/spacing';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';

type LinkRowProps = {
  readonly label: string;
  readonly url: string;
};

/**
 * A link on its own line. Screen readers reach it as they reach a button, which links inside a
 * line of text do not always get on Android.
 */
export const LinkRow: FC<LinkRowProps> = ({ label, url }) => {
  const styles = useStyles();
  const open = useOpenLink();
  const openUrl = useCallback(() => open(url), [open, url]);
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={label}
      hitSlop={spacing.xs}
      onPress={openUrl}
      style={styles.row}
    >
      <Text style={styles.label}>{label} ↗</Text>
    </Pressable>
  );
};

const useStyles = themedStyles(({ colors, typography }: Theme) =>
  StyleSheet.create({
    row: {
      justifyContent: 'center',
      minHeight: MIN_TOUCH_TARGET,
    },
    label: {
      ...typography.subhead,
      color: colors.accent,
      textDecorationLine: 'underline',
    },
  }),
);
