import type { FC, ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { spacing } from '@/theme/spacing';
import { CONTROL_MAX_FONT_SCALE } from '@/theme/textScale';
import { LABEL_LETTER_SPACING } from '@/theme/theme';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';

type PanelSectionProps = {
  readonly title: string;
  readonly children: ReactNode;
};

/** A titled group of a studio panel's settings. */
export const PanelSection: FC<PanelSectionProps> = ({ title, children }) => {
  const styles = useStyles();
  return (
    <View style={styles.section}>
      <Text
        maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE}
        accessibilityRole="header"
        style={styles.title}
      >
        {title}
      </Text>
      {children}
    </View>
  );
};

const useStyles = themedStyles(({ colors, typography }: Theme) =>
  StyleSheet.create({
    section: {
      gap: spacing.sm,
    },
    title: {
      ...typography.footnote,
      paddingHorizontal: spacing.lg,
      textTransform: 'uppercase',
      letterSpacing: LABEL_LETTER_SPACING,
      color: colors.tertiaryLabel,
    },
  }),
);
