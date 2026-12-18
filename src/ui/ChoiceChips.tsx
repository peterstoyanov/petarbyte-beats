import { type ReactElement } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import { SIDEWAYS_ROW } from '@/theme/layout';
import { MIN_TOUCH_TARGET, spacing } from '@/theme/spacing';
import { CONTROL_MAX_FONT_SCALE } from '@/theme/textScale';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';

const PRESSED_SCALE = 0.96;
const IS_IOS = Platform.OS === 'ios';

export type Choice<Value> = {
  readonly value: Value;
  readonly label: string;
};

type ChoiceChipsProps<Value> = {
  /** What is being chosen, read out by screen readers, such as "Draw". */
  readonly name: string;
  readonly choices: readonly Choice<Value>[];
  readonly selected: Value;
  readonly onSelect: (value: Value) => void;
  /** Centers the chips while they fit across, as under a centered title. */
  readonly isCentered?: boolean;
};

/** A row of chips to pick one of a few values, as the web studio's menus do. Scrolls sideways. */
export const ChoiceChips = <Value extends string | number | undefined>({
  name,
  choices,
  selected,
  onSelect,
  isCentered = false,
}: ChoiceChipsProps<Value>): ReactElement => {
  const styles = useStyles();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      accessibilityRole="radiogroup"
      accessibilityLabel={name}
      style={SIDEWAYS_ROW}
      contentContainerStyle={[styles.chips, isCentered && styles.centered]}
    >
      {choices.map((choice) => {
        const isSelected = choice.value === selected;
        return (
          <Pressable
            key={choice.label}
            accessibilityRole="radio"
            accessibilityState={{ checked: isSelected }}
            onPress={() => onSelect(choice.value)}
            style={({ pressed }) => [
              styles.chip,
              isSelected && styles.selected,
              IS_IOS && pressed && styles.pressed,
            ]}
          >
            <Text
              maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE}
              style={[styles.label, isSelected && styles.selectedLabel]}
            >
              {choice.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
};

const useStyles = themedStyles(({ colors, surfaces, typography }: Theme) =>
  StyleSheet.create({
    chips: {
      gap: spacing.sm,
      paddingHorizontal: spacing.lg,
    },
    centered: {
      flexGrow: 1,
      justifyContent: 'center',
    },
    chip: {
      minHeight: MIN_TOUCH_TARGET,
      justifyContent: 'center',
      paddingHorizontal: spacing.md,
      ...surfaces.button,
    },
    selected: surfaces.buttonOn,
    pressed: {
      transform: [{ scale: PRESSED_SCALE }],
    },
    label: {
      ...typography.subhead,
      color: colors.label,
    },
    selectedLabel: {
      color: colors.onAccent,
    },
  }),
);
