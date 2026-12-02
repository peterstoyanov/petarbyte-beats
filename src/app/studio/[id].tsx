import { Stack, useLocalSearchParams } from 'expo-router';
import { useMemo, type FC } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useOpenSong } from '@/features/songs/useOpenSong';
import { Studio } from '@/features/studio/Studio';
import { parseStudioStart } from '@/features/studio/studioStart';
import { findPreset } from '@/presets/catalog';
import { openPreset } from '@/presets/openPreset';
import { spacing } from '@/theme/spacing';
import type { Theme } from '@/theme/theme';
import { themedStyles } from '@/theme/ThemeProvider';

const StudioScreen: FC = () => {
  const styles = useStyles();
  const { id, start } = useLocalSearchParams<{ id: string; start?: string }>();
  const openSong = useOpenSong();
  const preset = findPreset(id);
  const initialSong = useMemo(
    () => (preset === undefined ? undefined : openPreset(preset)),
    [preset],
  );

  if (preset === undefined || initialSong === undefined) {
    return (
      <View style={styles.missing}>
        <Stack.Screen options={{ title: 'Studio' }} />
        <Text selectable style={styles.message}>
          There is no song called “{id}”.
        </Text>
      </View>
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: preset.title }} />
      {/* A new song starts a new studio, with its own edits. */}
      <Studio
        key={preset.id}
        initialSong={initialSong}
        start={parseStudioStart(start)}
        onOpenSong={openSong}
      />
    </>
  );
};

const useStyles = themedStyles(({ colors, typography }: Theme) =>
  StyleSheet.create({
    missing: {
      flex: 1,
      padding: spacing.lg,
      backgroundColor: colors.background,
    },
    message: {
      ...typography.body,
      color: colors.label,
    },
  }),
);

// Expo Router finds each route by its file's default export.
export default StudioScreen;
