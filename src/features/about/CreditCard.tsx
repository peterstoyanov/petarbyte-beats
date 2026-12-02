import type { FC } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { Credit } from '@/domain/about/credits';
import { spacing } from '@/theme/spacing';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';

import { LinkRow } from './LinkRow';

type CreditCardProps = {
  readonly credit: Credit;
};

/**
 * One credited work as CC BY asks: its title and author, where it comes from, its license and
 * what was changed. The links have lines of their own, since they are the credit itself.
 */
export const CreditCard: FC<CreditCardProps> = ({ credit }) => {
  const styles = useStyles();
  const { work, author, role, sourceUrl, license, changes } = credit;
  return (
    <View style={styles.card}>
      <Text style={styles.work}>
        {work} by {author}
      </Text>
      <Text style={styles.text}>{role}</Text>
      <Text style={styles.changes}>Changes: {changes}</Text>
      <LinkRow label={`Licensed under ${license.name}`} url={license.url} />
      <LinkRow label={`Get the ${work}`} url={sourceUrl} />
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
