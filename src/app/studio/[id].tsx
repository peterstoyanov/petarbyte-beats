import { Stack, useLocalSearchParams } from 'expo-router';
import { useMemo, type FC } from 'react';

import { useMessages } from '@/features/language/LanguageProvider';
import { MissingScreen } from '@/features/missing/MissingScreen';
import { useOpenSong } from '@/features/songs/useOpenSong';
import { Studio } from '@/features/studio/Studio';
import { STUDIO_MESSAGES } from '@/features/studio/studioMessages';
import { parseStudioStart } from '@/features/studio/studioStart';
import { findPreset } from '@/presets/catalog';
import { openPreset } from '@/presets/openPreset';

const StudioScreen: FC = () => {
  const { id, start } = useLocalSearchParams<{ id: string; start?: string }>();
  const openSong = useOpenSong();
  const words = useMessages(STUDIO_MESSAGES);
  const preset = findPreset(id);
  const initialSong = useMemo(
    () => (preset === undefined ? undefined : openPreset(preset)),
    [preset],
  );

  if (preset === undefined || initialSong === undefined) {
    return (
      <>
        <Stack.Screen options={{ title: words.title }} />
        <MissingScreen message={words.missing(id)} />
      </>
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

// Expo Router finds each route by its file's default export.
export default StudioScreen;
