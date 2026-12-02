import Constants from 'expo-constants';
import type { FC } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { APP_LICENSE, CREDITS, REPOSITORY_URL, WEB_STUDIO_URL } from '@/domain/about/credits';
import { spacing } from '@/theme/spacing';
import { LABEL_LETTER_SPACING } from '@/theme/theme';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';

import { CreditCard } from './CreditCard';
import { LinkText } from './LinkText';

const VERSION = Constants.expoConfig?.version;

/** What the app is, who made it, and the credits the licenses of its sounds ask for. */
export const About: FC = () => {
  const styles = useStyles();
  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={styles.content}>
      <View style={styles.section}>
        <Text style={styles.text}>
          The mobile version of <LinkText label="PetarByte Beats" url={WEB_STUDIO_URL} />, the music
          studio on pstoyanov.net where every beat is also a program.
        </Text>
        <Text style={styles.text}>Made by Petar Stoyanov.</Text>
        {VERSION !== undefined && <Text style={styles.quiet}>Version {VERSION}</Text>}
      </View>

      <View style={styles.section}>
        <Text accessibilityRole="header" style={styles.heading}>
          SOUNDS
        </Text>
        {CREDITS.map((credit) => (
          <CreditCard key={credit.work} credit={credit} />
        ))}
      </View>

      <View style={styles.section}>
        <Text accessibilityRole="header" style={styles.heading}>
          CODE
        </Text>
        <Text style={styles.text}>
          The app is open source under the{' '}
          <LinkText label={APP_LICENSE.name} url={APP_LICENSE.url} />. Read it on{' '}
          <LinkText label="GitHub" url={REPOSITORY_URL} />.
        </Text>
      </View>
    </ScrollView>
  );
};

const useStyles = themedStyles(({ colors, typography }: Theme) =>
  StyleSheet.create({
    content: {
      gap: spacing.xl,
      padding: spacing.lg,
    },
    section: {
      gap: spacing.sm,
    },
    heading: {
      ...typography.footnote,
      letterSpacing: LABEL_LETTER_SPACING,
      color: colors.secondaryLabel,
    },
    text: {
      ...typography.callout,
      color: colors.label,
    },
    quiet: {
      ...typography.footnote,
      color: colors.secondaryLabel,
    },
  }),
);
