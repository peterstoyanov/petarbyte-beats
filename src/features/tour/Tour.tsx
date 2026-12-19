import { memo, useMemo, type FC } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { useLanguage } from '@/features/language/LanguageProvider';
import { FloppyArt } from '@/features/studio/helper/FloppyArt';
import { READABLE_COLUMN } from '@/theme/layout';
import { spacing } from '@/theme/spacing';
import { LABEL_LETTER_SPACING, type Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';
import { Button } from '@/ui/Button';
import { Rise } from '@/ui/Rise';

import { TOUR_FEATURES, tourCounts, type TourAction } from './tourFeatures';
import { TOUR_MESSAGES, type FeatureWords } from './tourMessages';

const ART_WIDTH = 72;
const ART_HEIGHT = 79;
/** The features after the first few arrive at once, below the fold, rather than one by one. */
const RISING_FEATURES = 3;

type TourProps = {
  readonly onAction: (action: TourAction) => void;
};

/**
 * Everything the app does, laid out to read through: each feature in a sentence, how to use it in
 * a few steps with the names the screens use, and a button to try the real thing. Floppy leads.
 */
export const Tour: FC<TourProps> = ({ onAction }) => {
  const styles = useStyles();
  const { locale } = useLanguage();
  const words = TOUR_MESSAGES[locale];
  const features = useMemo(() => words.features(tourCounts(locale)), [words, locale]);
  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={styles.content}>
      <Rise order={0} style={styles.intro}>
        <FloppyArt width={ART_WIDTH} height={ART_HEIGHT} />
        <View style={styles.introWords}>
          <Text style={styles.kicker}>{words.kicker}</Text>
          <Text accessibilityRole="header" style={styles.headline}>
            {words.headline}
          </Text>
        </View>
      </Rise>
      {TOUR_FEATURES.map((feature, index) => (
        <Rise key={feature.id} order={1 + Math.min(index, RISING_FEATURES)}>
          <FeatureCard
            number={index + 1}
            words={features[feature.id]}
            onTry={() => onAction(feature.action)}
          />
        </Rise>
      ))}
    </ScrollView>
  );
};

type FeatureCardProps = {
  readonly number: number;
  readonly words: FeatureWords;
  readonly onTry: () => void;
};

const FeatureCard: FC<FeatureCardProps> = memo(({ number, words: feature, onTry }) => {
  const styles = useStyles();
  return (
    <View style={styles.card}>
      <Text style={styles.number}>{String(number).padStart(2, '0')}</Text>
      <Text accessibilityRole="header" style={styles.title}>
        {feature.title}
      </Text>
      <Text style={styles.pitch}>{feature.pitch}</Text>
      <View style={styles.steps}>
        {feature.steps.map((step, index) => (
          <View key={step} style={styles.step}>
            <Text style={styles.stepNumber}>{index + 1}</Text>
            <Text style={styles.stepText}>{step}</Text>
          </View>
        ))}
      </View>
      <View style={styles.try}>
        <Button label={feature.tryLabel} onPress={onTry} />
      </View>
    </View>
  );
});
FeatureCard.displayName = 'FeatureCard';

const useStyles = themedStyles(({ colors, surfaces, typography, emphasis }: Theme) =>
  StyleSheet.create({
    content: {
      ...READABLE_COLUMN,
      padding: spacing.lg,
      gap: spacing.md,
    },
    intro: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.lg,
      paddingBottom: spacing.md,
    },
    introWords: {
      flex: 1,
      gap: spacing.xs,
    },
    kicker: {
      ...typography.footnote,
      letterSpacing: LABEL_LETTER_SPACING,
      color: colors.secondaryLabel,
    },
    headline: {
      ...typography.body,
      ...emphasis,
      fontSize: 22,
      color: colors.accent,
    },
    card: {
      ...surfaces.panel,
      padding: spacing.lg,
      gap: spacing.sm,
    },
    number: {
      ...typography.footnote,
      fontVariant: ['tabular-nums'],
      letterSpacing: LABEL_LETTER_SPACING,
      color: colors.accent,
    },
    title: {
      ...typography.body,
      ...emphasis,
      color: colors.label,
    },
    pitch: {
      ...typography.callout,
      color: colors.label,
    },
    steps: {
      gap: spacing.sm,
      paddingVertical: spacing.xs,
    },
    step: {
      flexDirection: 'row',
      gap: spacing.sm,
    },
    stepNumber: {
      ...typography.subhead,
      minWidth: spacing.lg,
      fontVariant: ['tabular-nums'],
      color: colors.tertiaryLabel,
    },
    stepText: {
      ...typography.subhead,
      flex: 1,
      color: colors.secondaryLabel,
    },
    try: {
      alignItems: 'flex-start',
    },
  }),
);
