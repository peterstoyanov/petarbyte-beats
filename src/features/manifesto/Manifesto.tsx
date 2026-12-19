import type { FC } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { REPOSITORY_URL, WEB_STUDIO_URL } from '@/domain/about/credits';
import { LinkRow } from '@/features/about/LinkRow';
import { useMessages } from '@/features/language/LanguageProvider';
import { READABLE_COLUMN } from '@/theme/layout';
import { spacing } from '@/theme/spacing';
import { HEADLINE_MAX_FONT_SCALE } from '@/theme/textScale';
import { LABEL_LETTER_SPACING, type Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';
import { Rise } from '@/ui/Rise';

import { MANIFESTO_MESSAGES } from './manifestoMessages';

export const AUTHOR = 'Petar Stoyanov';

/**
 * Why the app exists and what it holds to, in the author's words, signed. Each belief is said in
 * one line and what it means here in a few more.
 */
export const Manifesto: FC = () => {
  const styles = useStyles();
  const words = useMessages(MANIFESTO_MESSAGES);
  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={styles.content}>
      <Rise order={0} style={styles.hero}>
        <Text style={styles.kicker}>{words.kicker}</Text>
        <Text
          maxFontSizeMultiplier={HEADLINE_MAX_FONT_SCALE}
          accessibilityRole="header"
          style={styles.headline}
        >
          {words.headline}
        </Text>
      </Rise>
      {words.beliefs.map((belief, index) => (
        <Rise key={belief.title} order={1 + index} style={styles.belief}>
          <Text style={styles.number}>{String(index + 1).padStart(2, '0')}</Text>
          <View style={styles.beliefWords}>
            <Text accessibilityRole="header" style={styles.title}>
              {belief.title}
            </Text>
            <Text style={styles.body}>{belief.body}</Text>
          </View>
        </Rise>
      ))}
      <Rise order={1 + words.beliefs.length} style={styles.signature}>
        <View style={styles.rule} />
        <Text style={styles.author}>{AUTHOR}</Text>
        <Text style={styles.role}>{words.role}</Text>
        <LinkRow label={words.webStudio} url={WEB_STUDIO_URL} />
        <LinkRow label={words.code} url={REPOSITORY_URL} />
      </Rise>
    </ScrollView>
  );
};

const useStyles = themedStyles(({ colors, typography, emphasis }: Theme) =>
  StyleSheet.create({
    content: {
      ...READABLE_COLUMN,
      padding: spacing.lg,
      paddingBottom: spacing.xxl,
      gap: spacing.xl,
    },
    hero: {
      gap: spacing.sm,
      paddingTop: spacing.md,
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
    },
    belief: {
      flexDirection: 'row',
      gap: spacing.lg,
    },
    number: {
      ...typography.footnote,
      fontVariant: ['tabular-nums'],
      letterSpacing: LABEL_LETTER_SPACING,
      paddingTop: 3,
      color: colors.accent,
    },
    beliefWords: {
      flex: 1,
      gap: spacing.xs,
    },
    title: {
      ...typography.body,
      ...emphasis,
      color: colors.label,
    },
    body: {
      ...typography.callout,
      color: colors.secondaryLabel,
    },
    signature: {
      gap: spacing.xs,
    },
    rule: {
      width: spacing.xxl,
      height: 2,
      marginBottom: spacing.md,
      backgroundColor: colors.accent,
    },
    author: {
      ...typography.body,
      ...emphasis,
      color: colors.label,
    },
    role: {
      ...typography.subhead,
      color: colors.secondaryLabel,
    },
  }),
);
