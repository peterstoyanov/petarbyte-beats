import type { FC } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { REPOSITORY_URL, WEB_STUDIO_URL } from '@/domain/about/credits';
import { LinkRow } from '@/features/about/LinkRow';
import { READABLE_COLUMN } from '@/theme/layout';
import { spacing } from '@/theme/spacing';
import { HEADLINE_MAX_FONT_SCALE } from '@/theme/textScale';
import { LABEL_LETTER_SPACING, type Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';
import { Rise } from '@/ui/Rise';

export const AUTHOR = 'Petar Stoyanov';

/** What the app stands for, each a belief and what it means in the app. */
export const BELIEFS = [
  {
    title: 'Every beat is code.',
    body: 'A beat is a pattern that repeats, a loop with changes, parts that make a whole. So is a program. Here they are one thing on one screen, so learning either one teaches the other.',
  },
  {
    title: 'Make first. Learn while making.',
    body: 'Nobody learns music from a manual. You tap a step, hear it, and want the next one. The lessons, the coach and the classics all begin with a sound, never with a rule.',
  },
  {
    title: 'Your sounds, your music.',
    body: 'A knock on your table can be the kick. Your hum can be the hook. The songs the app composes are yours to build on, so what you make from them is yours.',
  },
  {
    title: 'Private by design.',
    body: 'No account, no ads, no tracking. Your recordings stay on your phone, and nothing leaves it unless you share it.',
  },
  {
    title: 'Open.',
    body: 'The code is open source under the MIT License. The classics are in the public domain. Every recorded sound is credited to the people who made it.',
  },
  {
    title: 'An instrument, not an app.',
    body: 'It should answer the moment you touch it, and stay out of the way of the music. Every screen is made with the care you would want from something you play.',
  },
] as const;

/**
 * Why the app exists and what it holds to, in the author's words, signed. Each belief is said in
 * one line and what it means here in a few more.
 */
export const Manifesto: FC = () => {
  const styles = useStyles();
  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={styles.content}>
      <Rise order={0} style={styles.hero}>
        <Text style={styles.kicker}>THE MANIFESTO</Text>
        <Text
          maxFontSizeMultiplier={HEADLINE_MAX_FONT_SCALE}
          accessibilityRole="header"
          style={styles.headline}
        >
          {'Music and code\nare one craft.'}
        </Text>
      </Rise>
      {BELIEFS.map((belief, index) => (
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
      <Rise order={1 + BELIEFS.length} style={styles.signature}>
        <View style={styles.rule} />
        <Text style={styles.author}>{AUTHOR}</Text>
        <Text style={styles.role}>Author of PetarByte Beats</Text>
        <LinkRow label="The web studio" url={WEB_STUDIO_URL} />
        <LinkRow label="Read the code on GitHub" url={REPOSITORY_URL} />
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
