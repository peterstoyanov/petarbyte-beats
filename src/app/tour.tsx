import { Stack } from 'expo-router';
import type { FC } from 'react';

import { ThemeSheet } from '@/features/look/ThemeSheet';
import { useThemeSheet } from '@/features/look/useThemeSheet';
import { Tour } from '@/features/tour/Tour';
import { useTourAction } from '@/features/tour/useTourAction';

/** Floppy's tour: every feature, how to use it, and a way to try it. */
const TourScreen: FC = () => {
  const looks = useThemeSheet();
  const runAction = useTourAction({ onChangeLook: looks.show });
  return (
    <>
      <Stack.Screen options={{ title: 'What it can do' }} />
      <Tour onAction={runAction} />
      <ThemeSheet
        isVisible={looks.isShown}
        currentId={looks.currentId}
        onPick={looks.pick}
        onClose={looks.close}
      />
    </>
  );
};

// Expo Router finds each route by its file's default export.
export default TourScreen;
