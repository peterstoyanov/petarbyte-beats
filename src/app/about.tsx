import { Stack, useRouter } from 'expo-router';
import { useCallback, type FC } from 'react';
import { StyleSheet, View } from 'react-native';

import { About } from '@/features/about/About';
import { ABOUT_MESSAGES } from '@/features/about/aboutMessages';
import { useMessages } from '@/features/language/LanguageProvider';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';

/** About the app, and the credits for the sounds it plays. */
const AboutScreen: FC = () => {
  const styles = useStyles();
  const router = useRouter();
  const words = useMessages(ABOUT_MESSAGES);
  const openManifesto = useCallback(() => router.push('/manifesto'), [router]);
  return (
    <View style={styles.screen}>
      <Stack.Screen options={{ title: words.screenTitle }} />
      <About onOpenManifesto={openManifesto} />
    </View>
  );
};

const useStyles = themedStyles(({ colors }: Theme) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: colors.screen,
    },
  }),
);

// Expo Router finds each route by its file's default export.
export default AboutScreen;
