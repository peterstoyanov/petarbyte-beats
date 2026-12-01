import { Stack } from 'expo-router';
import type { FC } from 'react';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { PlayerProvider } from '@/audio/player/PlayerProvider';
import { DraftProvider } from '@/features/draft/DraftProvider';
import { LessonsProvider } from '@/features/lessons/LessonsProvider';

const RootLayout: FC = () => {
  return (
    // The piano roll's drags are gestures, which need a root view to be recognized.
    <GestureHandlerRootView style={styles.root}>
      <PlayerProvider>
        <DraftProvider>
          <LessonsProvider>
            <Stack />
          </LessonsProvider>
        </DraftProvider>
      </PlayerProvider>
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});

// Expo Router finds each route by its file's default export.
export default RootLayout;
