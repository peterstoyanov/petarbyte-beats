import { useCallback, type FC } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { MIN_TOUCH_TARGET, spacing } from '@/theme/spacing';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';
import type { ThemeId } from '@/domain/look/themeIds';
import type { ThemeTokens } from '@/theme/themeTokens';

const PRESSED_SCALE = 0.98;
const IS_IOS = Platform.OS === 'ios';
const SWATCH_SIZE = 28;
const CHECK = '✓';

type ThemeRowProps = {
  readonly tokens: ThemeTokens;
  readonly isCurrent: boolean;
  readonly onPick: (id: ThemeId) => void;
};

/** One theme to pick: its own colors, its name and what it looks like. */
export const ThemeRow: FC<ThemeRowProps> = ({ tokens, isCurrent, onPick }) => {
  const styles = useStyles();
  const { id, name, note, bg, a1, a2 } = tokens;
  const pick = useCallback(() => onPick(id), [id, onPick]);
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={`${name}. ${note}`}
      accessibilityState={{ checked: isCurrent }}
      onPress={pick}
      style={({ pressed }) => [
        styles.row,
        isCurrent && styles.current,
        IS_IOS && pressed && styles.pressed,
      ]}
    >
      <View style={[styles.swatches, { backgroundColor: bg }]}>
        <View style={[styles.swatch, { backgroundColor: a1 }]} />
        <View style={[styles.swatch, { backgroundColor: a2 }]} />
      </View>
      <View style={styles.texts}>
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.note}>{note}</Text>
      </View>
      <Text importantForAccessibility="no" style={styles.check}>
        {isCurrent ? CHECK : ''}
      </Text>
    </Pressable>
  );
};

const useStyles = themedStyles(({ colors, surfaces, typography, radius }: Theme) =>
  StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      minHeight: MIN_TOUCH_TARGET,
      padding: spacing.md,
      ...surfaces.panel,
    },
    current: {
      borderColor: colors.accent,
    },
    pressed: {
      transform: [{ scale: PRESSED_SCALE }],
    },
    swatches: {
      flexDirection: 'row',
      gap: spacing.xs,
      padding: spacing.xs,
      borderRadius: radius.tab,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: colors.outline,
    },
    swatch: {
      width: SWATCH_SIZE,
      height: SWATCH_SIZE,
      borderRadius: radius.step,
    },
    texts: {
      flex: 1,
      gap: spacing.xs,
    },
    name: {
      ...typography.body,
      color: colors.label,
    },
    note: {
      ...typography.footnote,
      color: colors.secondaryLabel,
    },
    check: {
      ...typography.body,
      width: SWATCH_SIZE,
      textAlign: 'center',
      color: colors.accent,
    },
  }),
);
