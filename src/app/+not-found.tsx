import { Stack } from 'expo-router';
import type { FC } from 'react';

import { MissingScreen } from '@/features/missing/MissingScreen';

/** Any address the app has no screen for, as from an old or mistyped link. */
const NotFoundScreen: FC = () => (
  <>
    <Stack.Screen options={{ title: 'Not found' }} />
    <MissingScreen message="There is nothing here. The link may be old or mistyped." />
  </>
);

// Expo Router finds each route by its file's default export.
export default NotFoundScreen;
