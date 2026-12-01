import type { FC } from 'react';
import { Platform, Pressable, StyleSheet, Text } from 'react-native';

import { colors } from '@/theme/colors';
import { MIN_TOUCH_TARGET, radius, spacing } from '@/theme/spacing';
import { fontWeight, typography } from '@/theme/typography';

const PRESSED_SCALE = 0.96;
const IS_IOS = Platform.OS === 'ios';

type PanelButtonProps = {
  readonly label: string;
  /** What screen readers say, when the label is a symbol. */
  readonly spoken?: string;
  readonly isDisabled?: boolean;
  /** Red, for a button that deletes. */
  readonly isDestructive?: boolean;
  readonly onPress: () => void;
};

/** A button of the studio's panels. */
export const PanelButton: FC<PanelButtonProps> = ({
  label,
  spoken,
  isDisabled = false,
  isDestructive = false,
  onPress,
}) => {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={spoken ?? label}
      accessibilityState={{ disabled: isDisabled }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [styles.button, IS_IOS && pressed && styles.pressed]}
    >
      <Text
        style={[styles.label, isDestructive && styles.destructive, isDisabled && styles.disabled]}
      >
        {label}
      </Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    minWidth: MIN_TOUCH_TARGET,
    minHeight: MIN_TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: radius.tab,
    borderCurve: 'continuous',
    backgroundColor: colors.cell,
  },
  pressed: {
    transform: [{ scale: PRESSED_SCALE }],
  },
  label: {
    ...typography.subhead,
    fontWeight: fontWeight.semibold,
    color: colors.accent,
  },
  destructive: {
    color: colors.destructive,
  },
  disabled: {
    color: colors.secondaryLabel,
  },
});
