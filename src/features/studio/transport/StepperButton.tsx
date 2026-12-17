import { type FC } from 'react';
import { Platform, Pressable, StyleSheet, Text } from 'react-native';

import { MIN_TOUCH_TARGET } from '@/theme/spacing';
import { CONTROL_MAX_FONT_SCALE } from '@/theme/textScale';
import type { Theme } from '@/theme/theme';
import { themedStyles, useRipples } from '@/theme/ThemeProvider';

const PRESSED_SCALE = 0.96;
const IS_IOS = Platform.OS === 'ios';

type StepperButtonProps = {
  readonly symbol: '−' | '+';
  readonly accessibilityLabel: string;
  readonly isDisabled: boolean;
  readonly onPress: () => void;
};

/** A minus or plus button beside a value. */
export const StepperButton: FC<StepperButtonProps> = ({
  symbol,
  accessibilityLabel,
  isDisabled,
  onPress,
}) => {
  const styles = useStyles();
  const ripples = useRipples();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: isDisabled }}
      disabled={isDisabled}
      android_ripple={ripples.round}
      onPress={onPress}
      style={({ pressed }) => [styles.button, IS_IOS && pressed && styles.pressed]}
    >
      <Text
        maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE}
        style={[styles.symbol, isDisabled && styles.disabled]}
      >
        {symbol}
      </Text>
    </Pressable>
  );
};

const useStyles = themedStyles(({ colors, surfaces, typography }: Theme) =>
  StyleSheet.create({
    button: {
      width: MIN_TOUCH_TARGET,
      height: MIN_TOUCH_TARGET,
      alignItems: 'center',
      justifyContent: 'center',
      ...surfaces.button,
    },
    pressed: {
      transform: [{ scale: PRESSED_SCALE }],
    },
    symbol: {
      ...typography.body,
      color: colors.label,
    },
    disabled: {
      color: colors.tertiaryLabel,
    },
  }),
);
