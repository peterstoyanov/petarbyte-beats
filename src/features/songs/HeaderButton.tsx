import type { FC } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { MIN_TOUCH_TARGET, spacing } from '@/theme/spacing';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';

type HeaderButtonProps = {
  readonly label: string;
  readonly spoken: string;
  readonly onPress: () => void;
};

/** A button in a screen's header, as the web studio's Learn button at the top. */
export const HeaderButton: FC<HeaderButtonProps> = ({ label, spoken, onPress }) => {
  const styles = useStyles();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={spoken}
      hitSlop={spacing.sm}
      onPress={onPress}
      style={styles.button}
    >
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
};

const HEADER_BUTTON_HEIGHT = MIN_TOUCH_TARGET - spacing.md;

const useStyles = themedStyles(({ colors, surfaces, typography }: Theme) =>
  StyleSheet.create({
    button: {
      justifyContent: 'center',
      minHeight: HEADER_BUTTON_HEIGHT,
      paddingHorizontal: spacing.md,
      ...surfaces.button,
    },
    label: {
      ...typography.subhead,
      color: colors.label,
    },
  }),
);
