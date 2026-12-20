import { memo, type FC } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, type ViewStyle } from 'react-native';

import type { PatternName } from '@/domain/song/ids';
import type { Pattern } from '@/domain/song/types';
import { useMessages } from '@/features/language/LanguageProvider';
import { SIDEWAYS_ROW } from '@/theme/layout';
import { patternColor } from '@/theme/patternColors';
import { MIN_TOUCH_TARGET, spacing } from '@/theme/spacing';
import { CONTROL_MAX_FONT_SCALE } from '@/theme/textScale';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';

import { PATTERN_MESSAGES } from './patternMessages';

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
    const styles = useStyles();
    const words = useMessages(PATTERN_MESSAGES);
    return (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        accessibilityRole="tablist"
        accessibilityLabel={words.patterns}
        style={SIDEWAYS_ROW}
        contentContainerStyle={styles.strip}
      >
        {patterns.map((pattern, index) => {
          const isShown = index === shownIndex;
          return (
            <Pressable
              key={pattern.name}
              accessibilityRole="tab"
              accessibilityLabel={words.tab(pattern.name, words.bars(pattern.bars))}
              accessibilityState={{ selected: isShown }}
              accessibilityValue={
                pattern.name === playingName ? { text: words.playing } : undefined
              }
              onPress={() => onShow(pattern.name)}
              style={({ pressed }) => [
                styles.chip,
                patternStylesOf(index).stripe,
                isShown && patternStylesOf(index).shown,
                pattern.name === playingName && styles.playing,
                IS_IOS && pressed && styles.pressed,
              ]}
            >
              <Text maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE} style={styles.label}>
                {pattern.name}
              </Text>
            </Pressable>
          );
        })}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={words.addPattern}
          onPress={onAdd}
          style={({ pressed }) => [styles.chip, styles.add, IS_IOS && pressed && styles.pressed]}
        >
          <Text maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE} style={styles.label}>
            {words.new}
          </Text>
        </Pressable>
      </ScrollView>
    );
  },
);
PatternStrip.displayName = 'PatternStrip';

type PatternStyles = { readonly stripe: ViewStyle; readonly shown: ViewStyle };

/** Each pattern's styles, made once for its place in the song. */
const patternStyles = new Map<number, PatternStyles>();

/** A pattern's color down its side, and lit in it and glowing when shown, as the web's. */
const patternStylesOf = (index: number): PatternStyles => {
  const cached = patternStyles.get(index);
  if (cached !== undefined) return cached;
  const made = {
    stripe: { borderLeftColor: patternColor(index) },
    shown: {
      borderColor: patternColor(index),
      backgroundColor: patternColor(index, SHOWN_TINT),
      boxShadow: `0 0 10px ${patternColor(index, SHOWN_GLOW)}`,
    },
  };
  patternStyles.set(index, made);
  return made;
};

const useStyles = themedStyles(({ colors, typography, radius }: Theme) =>
  StyleSheet.create({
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
    // The pattern playing in song mode is underlined in the second accent, apart from the one on screen.
    playing: {
      borderBottomWidth: PLAYING_BORDER_WIDTH,
      borderBottomColor: colors.accentAlt,
    },
    pressed: {
      transform: [{ scale: PRESSED_SCALE }],
    },
    label: {
      ...typography.subhead,
      color: colors.label,
    },
    add: {
      borderLeftWidth: 1,
      borderStyle: 'dashed',
    },
  }),
);
