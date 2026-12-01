import { memo, type FC } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import type { PatternName } from '@/domain/song/ids';
import type { Pattern } from '@/domain/song/types';
import { colors } from '@/theme/colors';
import { patternColor } from '@/theme/patternColors';
import { MIN_TOUCH_TARGET, radius, spacing } from '@/theme/spacing';
import { fontWeight, typography } from '@/theme/typography';

const COLOR_STRIPE_WIDTH = 4;
const PLAYING_BORDER_WIDTH = 2;
const SHOWN_TINT = 0.28;
const SHOWN_GLOW = 0.4;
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
                { borderLeftColor: patternColor(index) },
                isShown && shownStyle(index),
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
          style={({ pressed }) => [styles.chip, styles.add, IS_IOS && pressed && styles.pressed]}
        >
          <Text style={styles.label}>+ New</Text>
        </Pressable>
      </ScrollView>
    );
  },
);
PatternStrip.displayName = 'PatternStrip';

/** The pattern on screen: lit in its own color and glowing, as the web studio's. */
const shownStyle = (index: number) => ({
  borderColor: patternColor(index),
  backgroundColor: patternColor(index, SHOWN_TINT),
  boxShadow: `0 0 10px ${patternColor(index, SHOWN_GLOW)}`,
});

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
    borderWidth: 1,
    borderLeftWidth: COLOR_STRIPE_WIDTH,
    borderColor: colors.outline,
    borderRadius: radius.tab,
    backgroundColor: colors.button,
  },
  // The pattern playing in song mode is underlined in amber, apart from the one on screen.
  playing: {
    borderBottomWidth: PLAYING_BORDER_WIDTH,
    borderBottomColor: colors.accentAlt,
  },
  pressed: {
    transform: [{ scale: PRESSED_SCALE }],
  },
  label: {
    ...typography.subhead,
    fontWeight: fontWeight.semibold,
    color: colors.label,
  },
  shownLabel: {
    color: colors.label,
  },
  add: {
    borderLeftWidth: 1,
    borderStyle: 'dashed',
  },
});
