import { type FC } from 'react';
import { StyleSheet, Text, View, type AccessibilityActionEvent } from 'react-native';

import { SONG_LIMITS } from '@/domain/song/limits';
import { useMessages } from '@/features/language/LanguageProvider';
import { CONTROL_MAX_FONT_SCALE } from '@/theme/textScale';
import { LABEL_LETTER_SPACING } from '@/theme/theme';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';

import { StepperButton } from './StepperButton';
import { TRANSPORT_MESSAGES } from './transportMessages';

/** The swing moves in steps of 5%, as the web studio's knob does. */
const SWING_STEP = 5;
/** As wide as the widest swing, 75%, so the buttons stay put as the number changes. */
const SWING_VALUE_MIN_WIDTH = 44;
const ADJUST_ACTIONS = [{ name: 'increment' }, { name: 'decrement' }] as const;

type SwingControlProps = {
  readonly swing: number;
  readonly onChange: (swing: number) => void;
};

/** How late every second step plays, in percent. */
export const SwingControl: FC<SwingControlProps> = ({ swing, onChange }) => {
  const styles = useStyles();
  const words = useMessages(TRANSPORT_MESSAGES);
  const { min, max } = SONG_LIMITS.swing;
  const onAction = (event: AccessibilityActionEvent) =>
    onChange(swing + (event.nativeEvent.actionName === 'increment' ? SWING_STEP : -SWING_STEP));

  return (
    <View style={styles.control}>
      <StepperButton
        symbol="−"
        accessibilityLabel={words.lessSwing}
        isDisabled={swing <= min}
        onPress={() => onChange(swing - SWING_STEP)}
      />
      <View
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={words.swing}
        accessibilityValue={{ min, max, now: swing, text: `${swing}%` }}
        accessibilityActions={ADJUST_ACTIONS}
        onAccessibilityAction={onAction}
        style={styles.value}
      >
        <Text maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE} style={styles.caption}>
          SWING
        </Text>
        <Text maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE} style={styles.number}>
          {swing}%
        </Text>
      </View>
      <StepperButton
        symbol="+"
        accessibilityLabel={words.moreSwing}
        isDisabled={swing >= max}
        onPress={() => onChange(swing + SWING_STEP)}
      />
    </View>
  );
};

const useStyles = themedStyles(({ colors, typography }: Theme) =>
  StyleSheet.create({
    control: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    value: {
      alignItems: 'center',
      minWidth: SWING_VALUE_MIN_WIDTH,
    },
    caption: {
      ...typography.caption,
      letterSpacing: LABEL_LETTER_SPACING,
      color: colors.tertiaryLabel,
    },
    number: {
      ...typography.body,
      fontVariant: ['tabular-nums'],
      color: colors.secondaryLabel,
    },
  }),
);
