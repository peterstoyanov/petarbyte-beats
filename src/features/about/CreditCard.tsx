import type { FC } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { Credit } from '@/domain/about/credits';
import { spacing } from '@/theme/spacing';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';

import { LinkText } from './LinkText';

type CreditCardProps = {
  readonly credit: Credit;
};

/** One credited work: what it is, who made it, its license and what was changed. */
export const CreditCard: FC<CreditCardProps> = ({ credit }) => {
  const styles = useStyles();
  const { work, author, role, sourceUrl, license, changes } = credit;
  return (
    <View style={styles.card}>
      <Text style={styles.work}>
        <LinkText label={work} url={sourceUrl} /> by {author}
      </Text>
      <Text style={styles.text}>{role}</Text>
      <Text style={styles.text}>
        Licensed under <LinkText label={license.name} url={license.url} />.
      </Text>
      <Text style={styles.changes}>Changes: {changes}</Text>
    </View>
  );
};

const useStyles = themedStyles(({ colors, surfaces, typography }: Theme) =>
  StyleSheet.create({
    card: {
      gap: spacing.sm,
      padding: spacing.md,
      ...surfaces.panel,
    },
    work: {
      ...typography.body,
      color: colors.label,
    },
    text: {
      ...typography.subhead,
      color: colors.label,
    },
    changes: {
      ...typography.footnote,
      color: colors.secondaryLabel,
    },
  }),
);
