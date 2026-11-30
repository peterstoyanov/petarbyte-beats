import { memo, type FC } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import type { PatternName } from '@/domain/song/ids';
import type { Pattern } from '@/domain/song/types';
import { colors } from '@/theme/colors';
import { MIN_TOUCH_TARGET, spacing } from '@/theme/spacing';
import { fontWeight, typography } from '@/theme/typography';

const CHIP_RADIUS = MIN_TOUCH_TARGET / 2;
const PLAYING_BORDER_WIDTH = 2;
const PRESSED_SCALE = 0.96;
const IS_IOS = Platform.OS === 'ios';

type PatternStripProps = {
  readonly patterns: readonly Pattern[];
  readonly shownIndex: number;
  /** The pattern playing now, marked so it can be told from the one on screen. */
  readonly playingName: PatternName | undefined;
  readonly onShow: (name: PatternName) => void;
  readonly onAdd: () => void;
};

/** The song's patterns, as the web studio's pattern buttons: tap one to edit it, + to add one. */
export const PatternStrip: FC<PatternStripProps> = memo(
  ({ patterns, shownIndex, playingName, onShow, onAdd }) => {
    return (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        accessibilityRole="tablist"
        accessibilityLabel="Patterns"
        contentContainerStyle={styles.strip}
      >
        {patterns.map((pattern, index) => {
          const isShown = index === shownIndex;
          return (
            <Pressable
              key={pattern.name}
              accessibilityRole="tab"
              accessibilityLabel={`${pattern.name}, ${pattern.bars} ${pattern.bars === 1 ? 'bar' : 'bars'}`}
              accessibilityState={{ selected: isShown }}
              accessibilityValue={pattern.name === playingName ? { text: 'playing' } : undefined}
              onPress={() => onShow(pattern.name)}
              style={({ pressed }) => [
                styles.chip,
                isShown && styles.shown,
                pattern.name === playingName && styles.playing,
                IS_IOS && pressed && styles.pressed,
              ]}
            >
              <Text style={[styles.label, isShown && styles.shownLabel]}>{pattern.name}</Text>
            </Pressable>
          );
        })}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Add a pattern"
          onPress={onAdd}
          style={({ pressed }) => [styles.chip, IS_IOS && pressed && styles.pressed]}
        >
          <Text style={styles.add}>+</Text>
        </Pressable>
      </ScrollView>
    );
  },
);
PatternStrip.displayName = 'PatternStrip';

const styles = StyleSheet.create({
  strip: {
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
  },
  chip: {
    minWidth: MIN_TOUCH_TARGET,
    minHeight: MIN_TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: CHIP_RADIUS,
    borderCurve: 'continuous',
    borderWidth: PLAYING_BORDER_WIDTH,
    borderColor: 'transparent',
    backgroundColor: colors.cell,
  },
  shown: {
    backgroundColor: colors.accent,
  },
  playing: {
    borderColor: colors.label,
  },
  pressed: {
    transform: [{ scale: PRESSED_SCALE }],
  },
  label: {
    ...typography.subhead,
    color: colors.label,
  },
  shownLabel: {
    fontWeight: fontWeight.semibold,
    color: colors.onAccent,
  },
  add: {
    ...typography.body,
    fontWeight: fontWeight.semibold,
    color: colors.accent,
  },
});
