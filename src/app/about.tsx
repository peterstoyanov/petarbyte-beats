import { Stack } from 'expo-router';
import type { FC } from 'react';
import { StyleSheet, View } from 'react-native';

import { About } from '@/features/about/About';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';

/** About the app, and the credits for the sounds it plays. */
const AboutScreen: FC = () => {
  const styles = useStyles();
  return (
    <View style={styles.screen}>
      <Stack.Screen options={{ title: 'About' }} />
      <About />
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
