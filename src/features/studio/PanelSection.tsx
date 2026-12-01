import type { FC, ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { fontWeight, LABEL_LETTER_SPACING, typography } from '@/theme/typography';

type PanelSectionProps = {
  readonly title: string;
  readonly children: ReactNode;
};

/** A titled group of a studio panel's settings. */
export const PanelSection: FC<PanelSectionProps> = ({ title, children }) => {
  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  section: {
    gap: spacing.sm,
  },
  title: {
    ...typography.footnote,
    paddingHorizontal: spacing.lg,
    fontWeight: fontWeight.semibold,
    textTransform: 'uppercase',
    letterSpacing: LABEL_LETTER_SPACING,
    color: colors.tertiaryLabel,
  },
});
