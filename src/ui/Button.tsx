import type { FC } from 'react';
import { Platform, Pressable, StyleSheet, Text } from 'react-native';

import { MIN_TOUCH_TARGET, spacing } from '@/theme/spacing';
import { CONTROL_MAX_FONT_SCALE } from '@/theme/textScale';
import { LABEL_LETTER_SPACING, type Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';

const PRESSED_SCALE = 0.96;
/** Taller than a finger needs, as the one button a screen is about. */
const PROMINENT_HEIGHT = 56;
const IS_IOS = Platform.OS === 'ios';

type ButtonProps = {
  readonly label: string;
  /** What screen readers say, when the label is a symbol. */
  readonly spoken?: string;
  readonly isDisabled?: boolean;
  /** Red, for a button that deletes. */
  readonly isDestructive?: boolean;
  /** The one thing a screen asks for: full width, tall and lit in the accent. */
  readonly isProminent?: boolean;
  readonly onPress: () => void;
};

/** The app's button: in the studio's panels, the sheets and the error screen. */
export const Button: FC<ButtonProps> = ({
  label,
  spoken,
  isDisabled = false,
  isDestructive = false,
  isProminent = false,
  onPress,
}) => {
  const styles = useStyles();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={spoken ?? label}
      accessibilityState={{ disabled: isDisabled }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        isProminent && styles.prominent,
        IS_IOS && pressed && styles.pressed,
      ]}
    >
      <Text
        maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE}
        style={[
          styles.label,
          isProminent && styles.prominentLabel,
          isDestructive && styles.destructive,
          isDisabled && styles.disabled,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
};

const useStyles = themedStyles(({ colors, surfaces, typography }: Theme) =>
  StyleSheet.create({
    button: {
      minWidth: MIN_TOUCH_TARGET,
      minHeight: MIN_TOUCH_TARGET,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: spacing.md,
      ...surfaces.button,
    },
    prominent: {
      alignSelf: 'stretch',
      minHeight: PROMINENT_HEIGHT,
      ...surfaces.buttonOn,
    },
    pressed: {
      transform: [{ scale: PRESSED_SCALE }],
    },
    label: {
      ...typography.subhead,
      color: colors.label,
    },
    prominentLabel: {
      ...typography.body,
      fontWeight: '700',
      letterSpacing: LABEL_LETTER_SPACING,
      textTransform: 'uppercase',
      color: colors.onAccent,
    },
    destructive: {
      color: colors.destructive,
    },
    disabled: {
      color: colors.secondaryLabel,
    },
  }),
);
