import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { DarkTheme, ThemeProvider, type Theme } from 'expo-router/react-navigation';
import { StatusBar } from 'expo-status-bar';
import type { FC } from 'react';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { PlayerProvider } from '@/audio/player/PlayerProvider';
import { DraftProvider } from '@/features/draft/DraftProvider';
import { LessonsProvider } from '@/features/lessons/LessonsProvider';
import { OnboardingProvider } from '@/features/onboarding/OnboardingProvider';
import { colors } from '@/theme/colors';
import { FONTS } from '@/theme/fonts';
import { FONT_FAMILY } from '@/theme/typography';

/** The navigation's headers and screens in the web studio's PetarByte OS look. */
const NAVIGATION_THEME: Theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: colors.accent,
    background: colors.background,
    card: colors.bar,
    text: colors.label,
    border: colors.separator,
    notification: colors.accentAlt,
  },
};

const SCREEN_OPTIONS = {
  headerTitleStyle: { fontFamily: FONT_FAMILY, color: colors.label },
  headerLargeTitleStyle: { fontFamily: FONT_FAMILY, color: colors.accent },
  headerBackTitleStyle: { fontFamily: FONT_FAMILY },
  contentStyle: { backgroundColor: colors.background },
} as const;

const RootLayout: FC = () => {
  // Until the bundled font is loaded nothing is drawn, so no text flashes in another font. A font
  // that fails to load leaves the system's, rather than a blank screen.
  const [isFontLoaded, fontError] = useFonts(FONTS);
  if (!isFontLoaded && fontError === null) return null;

  return (
    // The piano roll's drags are gestures, which need a root view to be recognized.
    <GestureHandlerRootView style={styles.root}>
      <ThemeProvider value={NAVIGATION_THEME}>
        <StatusBar style="light" />
        <PlayerProvider>
          <DraftProvider>
            <LessonsProvider>
              <OnboardingProvider>
                <Stack screenOptions={SCREEN_OPTIONS} />
              </OnboardingProvider>
            </LessonsProvider>
          </DraftProvider>
        </PlayerProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
});

// Expo Router finds each route by its file's default export.
export default RootLayout;
