import type { FC } from 'react';

import type { ThemeId } from '@/domain/look/themeIds';
import { useTheme } from '@/theme/ThemeProvider';

import { CoastScenery } from './CoastScenery';
import { SynthScenery } from './SynthScenery';

/** The themes the web paints a scene behind, and what it paints. */
const SCENES: Partial<Record<ThemeId, FC>> = {
  synth: SynthScenery,
  coast: CoastScenery,
};

/** What the theme paints behind the screens, over its sky, as the web does behind its glass. */
export const Scenery: FC = () => {
  const { id } = useTheme();
  const Scene = SCENES[id];
  return Scene === undefined ? null : <Scene />;
};
