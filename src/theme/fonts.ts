import { ShareTechMono_400Regular } from '@expo-google-fonts/share-tech-mono';

import { MONO_FONT_FAMILY } from './theme';

/** The fonts the app loads when it starts, by the names its styles use. */
export const FONTS = {
  [MONO_FONT_FAMILY]: ShareTechMono_400Regular,
} as const;
