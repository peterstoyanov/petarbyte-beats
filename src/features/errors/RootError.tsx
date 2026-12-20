import type { ErrorBoundaryProps } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useCallback, useEffect, type FC } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useMessages } from '@/features/language/LanguageProvider';
import { reportProblem } from '@/platform/reportProblem';
import { spacing } from '@/theme/spacing';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';
import { Button } from '@/ui/Button';

import { ERROR_MESSAGES } from './errorMessages';

/**
 * What the app shows when a screen fails to draw. The launch screen waits for the app to be
 * ready, so it is taken down here too, or a failure would leave it up for good.
 */
export const RootError: FC<ErrorBoundaryProps> = ({ error, retry }) => {
  const styles = useStyles();
  const words = useMessages(ERROR_MESSAGES);

  useEffect(() => {
    SplashScreen.hide();
  }, []);

  const tryAgain = useCallback(() => {
    retry().catch((retryError: unknown) => {
      reportProblem('Trying again failed.', retryError);
    });
  }, [retry]);

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.content}>
        <Text accessibilityRole="header" style={styles.title}>
          {words.title}
        </Text>
        <Text selectable style={styles.message}>
          {error.message}
        </Text>
        <Button label={words.tryAgain} onPress={tryAgain} />
      </View>
    </SafeAreaView>
  );
};

const useStyles = themedStyles(({ colors, typography }: Theme) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: colors.background,
    },
    content: {
      flex: 1,
      alignItems: 'flex-start',
      justifyContent: 'center',
      gap: spacing.md,
      padding: spacing.xl,
    },
    title: {
      ...typography.body,
      color: colors.label,
    },
    message: {
      ...typography.footnote,
      color: colors.secondaryLabel,
    },
  }),
);
