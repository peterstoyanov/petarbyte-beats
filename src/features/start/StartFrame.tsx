import type { FC, PropsWithChildren } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { READABLE_COLUMN } from '@/theme/layout';
import { spacing } from '@/theme/spacing';
import { HEADLINE_MAX_FONT_SCALE } from '@/theme/textScale';
import { LABEL_LETTER_SPACING, type Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';
import { Rise } from '@/ui/Rise';

type StartFrameProps = PropsWithChildren<{
  readonly headline: string;
  readonly lead: string;
}>;

/**
 * How many parts the frame brings in before what it holds: the app's name, the headline and the
 * line under it. What it holds rises after them, from this place in the order.
 */
export const FRAME_PARTS = 3;

/**
 * The start screen's frame: the app's name, a large headline, one line under it, then the rest.
 * Each part rises into place a beat after the one before, so the screen arrives as one movement.
 */
export const StartFrame: FC<StartFrameProps> = ({ headline, lead, children }) => {
  const styles = useStyles();
  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          <Rise order={0}>
            <Text style={styles.kicker}>PETARBYTE BEATS</Text>
          </Rise>
          <Rise order={1}>
            <Text
              maxFontSizeMultiplier={HEADLINE_MAX_FONT_SCALE}
              accessibilityRole="header"
              style={styles.headline}
            >
              {headline}
            </Text>
          </Rise>
          <Rise order={2}>
            <Text style={styles.lead}>{lead}</Text>
          </Rise>
        </View>
        {children}
      </ScrollView>
    </SafeAreaView>
  );
};

const useStyles = themedStyles(({ colors, typography }: Theme) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: colors.screen,
    },
    content: {
      ...READABLE_COLUMN,
      flexGrow: 1,
      justifyContent: 'center',
      gap: spacing.xl,
      padding: spacing.lg,
    },
    hero: {
      gap: spacing.sm,
    },
    kicker: {
      ...typography.footnote,
      letterSpacing: LABEL_LETTER_SPACING,
      color: colors.secondaryLabel,
    },
    headline: {
      ...typography.display,
      fontWeight: '800',
      color: colors.accent,
      textShadowColor: colors.glow,
      textShadowRadius: 12,
    },
    lead: {
      ...typography.callout,
      color: colors.label,
    },
  }),
);
