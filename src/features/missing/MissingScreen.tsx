import { useRouter } from 'expo-router';
import { useCallback, type FC } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';

import { useMessages } from '@/features/language/LanguageProvider';
import { spacing } from '@/theme/spacing';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';
import { Button } from '@/ui/Button';

import { MISSING_MESSAGES } from './missingMessages';

type MissingScreenProps = {
  /** What was asked for and is not there, in one sentence. */
  readonly message: string;
};

/**
 * What a link to something that is not there shows: what is missing, and the way back to the
 * start, so no link ends the way through the app.
 */
export const MissingScreen: FC<MissingScreenProps> = ({ message }) => {
  const styles = useStyles();
  const router = useRouter();
  const words = useMessages(MISSING_MESSAGES);
  const goToStart = useCallback(() => router.dismissTo('/'), [router]);
  return (
    // Some screens' headers are see-through glass, drawn over the screen; this one makes room.
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      style={styles.screen}
      contentContainerStyle={styles.content}
    >
      <Text accessibilityRole="header" style={styles.message}>
        {message}
      </Text>
      <Button label={words.goToStart} onPress={goToStart} />
    </ScrollView>
  );
};

const useStyles = themedStyles(({ colors, typography }: Theme) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: colors.screen,
    },
    content: {
      alignItems: 'flex-start',
      gap: spacing.lg,
      padding: spacing.lg,
    },
    message: {
      ...typography.body,
      color: colors.label,
    },
  }),
);
