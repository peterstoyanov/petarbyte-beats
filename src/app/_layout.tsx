import { useFonts } from 'expo-font';
import { Stack, type NativeStackNavigationOptions } from 'expo-router';
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider as NavigationThemeProvider,
  type Theme as NavigationTheme,
} from 'expo-router/react-navigation';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, type FC } from 'react';
import { Platform, StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { PlayerProvider } from '@/audio/player/PlayerProvider';
import { RecordingSourceProvider } from '@/audio/recordings/RecordingSource';
import { ClassicsProvider } from '@/features/classics/ClassicsProvider';
import { DraftProvider } from '@/features/draft/DraftProvider';
import { RootError } from '@/features/errors/RootError';
import { LanguageProvider, useLanguage } from '@/features/language/LanguageProvider';
import { LessonsProvider } from '@/features/lessons/LessonsProvider';
import { CrtGlass } from '@/features/look/CrtGlass';
import { Scenery } from '@/features/look/scenery/Scenery';
import { OnboardingProvider } from '@/features/onboarding/OnboardingProvider';
import { YOUR_SOUNDS_SOURCE } from '@/features/yourSounds/yourSoundsSource';
import { reportProblem } from '@/platform/reportProblem';
import { FONTS } from '@/theme/fonts';
import type { Theme } from '@/theme/theme';
import { themedStyles, ThemeProvider, useIsThemeRead, useTheme } from '@/theme/ThemeProvider';

/**
 * The start screen is always at the bottom of the stack, so a link that opens the app on another
 * screen, such as a song, still has the way back to it.
 */
export const unstable_settings = { anchor: 'index' };

/** The launch screen fades into the app rather than cutting to it. */
const SPLASH_FADE_MS = 200;

// The launch screen stays up until the font and the saved theme are ready, so the app never
// shows a blank screen or one theme before another.
SplashScreen.preventAutoHideAsync().catch((error: unknown) => {
  // It fails when the launch screen is already gone, as after a reload in development.
  reportProblem('The launch screen could not be kept up.', error);
});
SplashScreen.setOptions({ fade: true, duration: SPLASH_FADE_MS });

const RootLayout: FC = () => {
  // Until the bundled font is loaded nothing is drawn, so no text flashes in another font. A font
  // that fails to load leaves the system's, rather than a blank screen.
  const [isFontLoaded, fontError] = useFonts(FONTS);
  if (!isFontLoaded && fontError === null) return null;

  return (
    <ThemeProvider>
      <LanguageProvider>
        <ThemedApp />
      </LanguageProvider>
    </ThemeProvider>
  );
};

/** The app in the theme picked: its screens, headers and status bar. */
const ThemedApp: FC = () => {
  const theme = useTheme();
  const isThemeRead = useIsThemeRead();
  const isLanguageRead = useLanguage().isRead;
  const styles = useStyles();
  const { navigation, screenOptions } = useNavigationLook();

  // The launch screen stays until the look and the language are read, so neither changes in view.
  useEffect(() => {
    if (isThemeRead && isLanguageRead) SplashScreen.hide();
  }, [isThemeRead, isLanguageRead]);

  return (
    // The piano roll's drags are gestures, which need a root view to be recognized.
    <GestureHandlerRootView style={styles.root}>
      <Scenery />
      <NavigationThemeProvider value={navigation}>
        <StatusBar style={theme.tokens.isLight ? 'dark' : 'light'} />
        <RecordingSourceProvider value={YOUR_SOUNDS_SOURCE}>
          <PlayerProvider>
            <DraftProvider>
              <LessonsProvider>
                <ClassicsProvider>
                  <OnboardingProvider>
                    <Stack screenOptions={screenOptions}>
                      <Stack.Screen name="studio/[id]" options={STUDIO_SCREEN} />
                      <Stack.Screen name="studio/draft" options={STUDIO_SCREEN} />
                      <Stack.Screen name="studio/classic/[id]" options={STUDIO_SCREEN} />
                      <Stack.Screen name="play" options={STUDIO_SCREEN} />
                      <Stack.Screen name="along/[id]" options={STUDIO_SCREEN} />
                    </Stack>
                  </OnboardingProvider>
                </ClassicsProvider>
              </LessonsProvider>
            </DraftProvider>
          </PlayerProvider>
        </RecordingSourceProvider>
      </NavigationThemeProvider>
      <CrtGlass />
    </GestureHandlerRootView>
  );
};

/**
 * The navigation's headers and screens in the theme, made once for each theme; themedStyles
 * keeps any value made from a theme, not styles only.
 */
const useNavigationLook = themedStyles(({ tokens, colors, typography }: Theme) => {
  const base = tokens.isLight ? DefaultTheme : DarkTheme;
  const navigation: NavigationTheme = {
    ...base,
    colors: {
      ...base.colors,
      primary: colors.accent,
      background: colors.background,
      card: colors.bar,
      text: colors.label,
      border: colors.separator,
      notification: colors.accentAlt,
    },
  };
  // The system's font where the theme has no font of its own. iOS keeps a header's last font until
  // it is given another, so it is named there, or the font of the theme before stays.
  const font =
    typography.body.fontFamily === undefined
      ? SYSTEM_HEADER_FONT
      : { fontFamily: typography.body.fontFamily };
  const screenOptions: NativeStackNavigationOptions = {
    headerTitleStyle: { ...font, color: colors.label },
    headerLargeTitleStyle: { ...font, color: colors.accent },
    headerBackTitleStyle: font,
    // A theme with a sky lets it show through the screens.
    contentStyle: {
      backgroundColor: tokens.backdrop === undefined ? colors.background : 'transparent',
    },
  };
  return { navigation, screenOptions };
});

const SYSTEM_HEADER_FONT = Platform.select({ ios: { fontFamily: 'System' }, default: {} });

/**
 * On iOS 26+ a header is see-through glass by default, with the screen drawn under it. The lists
 * scroll under it as they should, but the studio's transport and the keys of Play and Play along do not
 * scroll, so their header is solid and they start below it.
 */
const STUDIO_SCREEN: NativeStackNavigationOptions = { headerTransparent: false };

const useStyles = themedStyles(({ colors, tokens }: Theme) =>
  StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: colors.background,
      experimental_backgroundImage: tokens.backdrop,
    },
  }),
);

// Expo Router shows this when a screen fails to draw, in place of the screen.
export const ErrorBoundary = RootError;

// Expo Router finds each route by its file's default export.
export default RootLayout;
