import { memo, type FC } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { MIN_TOUCH_TARGET, spacing } from '@/theme/spacing';
import { HEADLINE_MAX_FONT_SCALE } from '@/theme/textScale';
import { LABEL_LETTER_SPACING, type Theme } from '@/theme/theme';
import { themedStyles, useRipples } from '@/theme/ThemeProvider';

const PRESSED_SCALE = 0.97;
const IS_IOS = Platform.OS === 'ios';
/** Tall enough to read as the screen's main choices, not as rows of a list. */
const CARD_MIN_HEIGHT = 96;

type StartCardProps = {
  /** The card's place on the screen, as "01", printed large beside it. */
  readonly number: string;
  readonly title: string;
  /** One line on what happens when it is pressed. */
  readonly about: string;
  /** The first thing to do, lit in the accent. */
  readonly isMain?: boolean;
  readonly onPress: () => void;
};

/** One of the start screen's choices: a number, what it is and what it does. */
export const StartCard: FC<StartCardProps> = memo(
  ({ number, title, about, isMain = false, onPress }) => {
    const styles = useStyles();
    const ripples = useRipples();
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${title}. ${about}`}
        android_ripple={ripples.over}
        onPress={onPress}
        style={({ pressed }) => [
          styles.card,
          isMain && styles.main,
          IS_IOS && pressed && styles.pressed,
        ]}
      >
        <Text
          maxFontSizeMultiplier={HEADLINE_MAX_FONT_SCALE}
          style={[styles.number, isMain && styles.onMain]}
        >
          {number}
        </Text>
        <View style={styles.texts}>
          <Text style={[styles.title, isMain && styles.onMain]}>{title}</Text>
          <Text style={[styles.about, isMain && styles.onMain]}>{about}</Text>
        </View>
      </Pressable>
    );
  },
);
StartCard.displayName = 'StartCard';

const useStyles = themedStyles(({ colors, surfaces, typography }: Theme) =>
  StyleSheet.create({
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.lg,
      minHeight: Math.max(CARD_MIN_HEIGHT, MIN_TOUCH_TARGET),
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.md,
      overflow: 'hidden',
      ...surfaces.panel,
    },
    main: {
      ...surfaces.buttonOn,
    },
    pressed: {
      transform: [{ scale: PRESSED_SCALE }],
    },
    number: {
      ...typography.display,
      fontVariant: ['tabular-nums'],
      color: colors.accent,
    },
    texts: {
      flex: 1,
      gap: spacing.xs,
    },
    title: {
      ...typography.body,
      fontWeight: '700',
      letterSpacing: LABEL_LETTER_SPACING,
      textTransform: 'uppercase',
      color: colors.label,
    },
    about: {
      ...typography.footnote,
      color: colors.secondaryLabel,
    },
    onMain: {
      color: colors.onAccent,
    },
  }),
);
