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
import { useMessages } from '@/features/language/LanguageProvider';
import { ForgetRecordings } from '@/features/record/ForgetRecordings';
import { READABLE_COLUMN } from '@/theme/layout';
import { MIN_TOUCH_TARGET, spacing } from '@/theme/spacing';
import { LABEL_LETTER_SPACING } from '@/theme/theme';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';

import { ABOUT_MESSAGES } from './aboutMessages';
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
  const words = useMessages(ABOUT_MESSAGES);
  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={styles.content}>
      <View style={styles.section}>
        <Text style={styles.text}>{words.what}</Text>
        <Text style={styles.text}>{words.madeBy}</Text>
        <Pressable
          accessibilityRole="button"
          hitSlop={spacing.xs}
          onPress={onOpenManifesto}
          style={styles.row}
        >
          <Text style={styles.link}>{words.manifesto}</Text>
        </Pressable>
        <LinkRow label={words.webStudio} url={WEB_STUDIO_URL} />
        {VERSION !== undefined && <Text style={styles.quiet}>{words.version(VERSION)}</Text>}
      </View>

      <View style={styles.section}>
        <Text accessibilityRole="header" style={styles.heading}>
          {words.privacy}
        </Text>
        <Text style={styles.text}>{words.privacyText}</Text>
        <LinkRow label={words.privacyPolicy} url={PRIVACY_POLICY_URL} />
        <ForgetRecordings />
      </View>

      <View style={styles.section}>
        <Text accessibilityRole="header" style={styles.heading}>
          {words.sounds}
        </Text>
        {CREDITS.map((credit) => (
          <CreditCard key={credit.work} credit={credit} />
        ))}
      </View>

      <View style={styles.section}>
        <Text accessibilityRole="header" style={styles.heading}>
          {words.codeAndMusic}
        </Text>
        <Text style={styles.text}>{words.licensesText}</Text>
        <LinkRow label={words.codeLicense(APP_LICENSE.name)} url={APP_LICENSE.url} />
        <LinkRow label={words.contentLicense(CONTENT_LICENSE.name)} url={CONTENT_LICENSE.url} />
        <LinkRow label={words.github} url={REPOSITORY_URL} />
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
