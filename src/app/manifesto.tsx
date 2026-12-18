import { Stack } from 'expo-router';
import type { FC } from 'react';
import { StyleSheet, View } from 'react-native';

import { Manifesto } from '@/features/manifesto/Manifesto';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';

/** Why the app exists, in its author's words. */
const ManifestoScreen: FC = () => {
  const styles = useStyles();
  return (
    <View style={styles.screen}>
      <Stack.Screen options={{ title: 'Manifesto' }} />
      <Manifesto />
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
export default ManifestoScreen;
