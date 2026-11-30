import { type ReactElement } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import { colors } from '@/theme/colors';
import { MIN_TOUCH_TARGET, spacing } from '@/theme/spacing';
import { fontWeight, typography } from '@/theme/typography';

const CHIP_RADIUS = MIN_TOUCH_TARGET / 2;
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
};

/** A row of chips to pick one of a few values, as the web studio's menus do. Scrolls sideways. */
export const ChoiceChips = <Value extends string | number | undefined>({
  name,
  choices,
  selected,
  onSelect,
}: ChoiceChipsProps<Value>): ReactElement => {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      accessibilityRole="radiogroup"
      accessibilityLabel={name}
      contentContainerStyle={styles.chips}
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
            <Text style={[styles.label, isSelected && styles.selectedLabel]}>{choice.label}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  chips: {
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  chip: {
    minHeight: MIN_TOUCH_TARGET,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: CHIP_RADIUS,
    borderCurve: 'continuous',
    backgroundColor: colors.cell,
  },
  selected: {
    backgroundColor: colors.accent,
  },
  pressed: {
    transform: [{ scale: PRESSED_SCALE }],
  },
  label: {
    ...typography.subhead,
    color: colors.label,
  },
  selectedLabel: {
    fontWeight: fontWeight.semibold,
    color: colors.onAccent,
  },
});
