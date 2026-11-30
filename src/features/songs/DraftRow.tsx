import { memo, type FC } from 'react';
import { Platform, Pressable, StyleSheet, Text } from 'react-native';

import { colors } from '@/theme/colors';
import { MIN_TOUCH_TARGET, radius, spacing } from '@/theme/spacing';
import { fontWeight, typography } from '@/theme/typography';

const PRESSED_SCALE = 0.96;
const IS_IOS = Platform.OS === 'ios';
const RIPPLE = { color: colors.ripple, foreground: true } as const;

type DraftRowProps = {
  readonly onOpen: () => void;
};

/** The song being worked on, at the top of the list, to carry on where it was left. */
export const DraftRow: FC<DraftRowProps> = memo(({ onOpen }) => {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Open your song"
      accessibilityHint="Carries on where you left off."
      android_ripple={RIPPLE}
      onPress={onOpen}
      style={({ pressed }) => [styles.row, IS_IOS && pressed && styles.pressed]}
    >
      <Text style={styles.title}>Your song</Text>
      <Text style={styles.note}>Carry on where you left off</Text>
    </Pressable>
  );
});
DraftRow.displayName = 'DraftRow';

const styles = StyleSheet.create({
  row: {
    minHeight: MIN_TOUCH_TARGET,
    gap: spacing.xs,
    marginTop: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.card,
    borderCurve: 'continuous',
    overflow: 'hidden',
    backgroundColor: colors.accent,
  },
  pressed: {
    transform: [{ scale: PRESSED_SCALE }],
  },
  title: {
    ...typography.body,
    fontWeight: fontWeight.semibold,
    color: colors.onAccent,
  },
  note: {
    ...typography.subhead,
    color: colors.onAccent,
  },
});
