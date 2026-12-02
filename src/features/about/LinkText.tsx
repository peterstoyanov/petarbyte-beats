import { useCallback, type FC } from 'react';
import { StyleSheet, Text } from 'react-native';

import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';

import { useOpenLink } from '@/features/links/useOpenLink';

type LinkTextProps = {
  readonly label: string;
  readonly url: string;
};

/** A link inside a line of text, opened in the browser. */
export const LinkText: FC<LinkTextProps> = ({ label, url }) => {
  const styles = useStyles();
  const open = useOpenLink();
  const openUrl = useCallback(() => open(url), [open, url]);
  return (
    <Text accessibilityRole="link" onPress={openUrl} style={styles.link}>
      {label}
    </Text>
  );
};

const useStyles = themedStyles(({ colors }: Theme) =>
  StyleSheet.create({
    link: {
      color: colors.accent,
      textDecorationLine: 'underline',
    },
  }),
);
