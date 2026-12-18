import Constants from 'expo-constants';
import type { FC } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import {
  APP_LICENSE,
  CONTENT_LICENSE,
  CREDITS,
  PRIVACY_POLICY_URL,
  REPOSITORY_URL,
  WEB_STUDIO_URL,
} from '@/domain/about/credits';
import { ForgetRecordings } from '@/features/record/ForgetRecordings';
import { READABLE_COLUMN } from '@/theme/layout';
import { MIN_TOUCH_TARGET, spacing } from '@/theme/spacing';
import { LABEL_LETTER_SPACING } from '@/theme/theme';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';

import { CreditCard } from './CreditCard';
import { LinkRow } from './LinkRow';

const VERSION = Constants.expoConfig?.version;

type AboutProps = {
  readonly onOpenManifesto: () => void;
};

/**
 * What the app is, who made it, the sounds recorded on the phone, and the credits the licenses of
 * its sounds ask for.
 */
export const About: FC<AboutProps> = ({ onOpenManifesto }) => {
  const styles = useStyles();
  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={styles.content}>
      <View style={styles.section}>
        <Text style={styles.text}>
          The mobile version of PetarByte Beats, the music studio on pstoyanov.net where every beat
          is also a program.
        </Text>
        <Text style={styles.text}>Made by Petar Stoyanov.</Text>
        <Pressable
          accessibilityRole="button"
          hitSlop={spacing.xs}
          onPress={onOpenManifesto}
          style={styles.row}
        >
          <Text style={styles.link}>Why it is made: the manifesto</Text>
        </Pressable>
        <LinkRow label="Open the web studio" url={WEB_STUDIO_URL} />
        {VERSION !== undefined && <Text style={styles.quiet}>Version {VERSION}</Text>}
      </View>

      <View style={styles.section}>
        <Text accessibilityRole="header" style={styles.heading}>
          Your privacy
        </Text>
        <Text style={styles.text}>No account, no ads and no tracking.</Text>
        <LinkRow label="Privacy policy" url={PRIVACY_POLICY_URL} />
        <ForgetRecordings />
      </View>

      <View style={styles.section}>
        <Text accessibilityRole="header" style={styles.heading}>
          Sounds
        </Text>
        {CREDITS.map((credit) => (
          <CreditCard key={credit.work} credit={credit} />
        ))}
      </View>

      <View style={styles.section}>
        <Text accessibilityRole="header" style={styles.heading}>
          Code and music
        </Text>
        <Text style={styles.text}>
          The code is open source, and so are the classical pieces. The original songs, loops and
          sound designs are Petar Stoyanov’s music, shared for non-commercial use.
        </Text>
        <LinkRow label={`Code: ${APP_LICENSE.name}`} url={APP_LICENSE.url} />
        <LinkRow label={`Songs and sounds: ${CONTENT_LICENSE.name}`} url={CONTENT_LICENSE.url} />
        <LinkRow label="Read the code on GitHub" url={REPOSITORY_URL} />
      </View>
    </ScrollView>
  );
};

const useStyles = themedStyles(({ colors, typography }: Theme) =>
  StyleSheet.create({
    content: {
      ...READABLE_COLUMN,
      gap: spacing.xl,
      padding: spacing.lg,
    },
    section: {
      gap: spacing.sm,
    },
    heading: {
      ...typography.footnote,
      textTransform: 'uppercase',
      letterSpacing: LABEL_LETTER_SPACING,
      color: colors.secondaryLabel,
    },
    text: {
      ...typography.callout,
      color: colors.label,
    },
    row: {
      justifyContent: 'center',
      minHeight: MIN_TOUCH_TARGET,
    },
    link: {
      ...typography.subhead,
      color: colors.accent,
    },
    quiet: {
      ...typography.footnote,
      color: colors.secondaryLabel,
    },
  }),
);
