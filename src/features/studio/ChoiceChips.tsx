import { type ReactElement } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import { MIN_TOUCH_TARGET, spacing } from '@/theme/spacing';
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
};

/** A row of chips to pick one of a few values, as the web studio's menus do. Scrolls sideways. */
export const ChoiceChips = <Value extends string | number | undefined>({
  name,
  choices,
  selected,
  onSelect,
}: ChoiceChipsProps<Value>): ReactElement => {
  const styles = useStyles();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      accessibilityRole="radiogroup"
      accessibilityLabel={name}
      style={styles.row}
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

const useStyles = themedStyles(({ colors, surfaces, typography }: Theme) =>
  StyleSheet.create({
    // A sideways scroll view in a column would grow to fill its height; the row stays its chips' height.
    row: {
      flexGrow: 0,
    },
    chips: {
      gap: spacing.sm,
      paddingHorizontal: spacing.lg,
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
