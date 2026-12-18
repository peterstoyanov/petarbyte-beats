import { THEMES } from '@/domain/classics/classics';
import { CODE_LESSON } from '@/domain/coach/lessons';
import { THEME_IDS } from '@/domain/look/themeIds';
import { ORCHESTRA_PRESET_ID, type TourAction } from '@/features/tour/tourFeatures';

/** Something Floppy drops by to say on the start screen, and where Show me takes the person. */
export type FloppyTip = {
  readonly text: string;
  readonly action: TourAction;
};

/** His tips, brought in turn, each about one thing the app does that is easy to miss. */
export const FLOPPY_TIPS: readonly FloppyTip[] = [
  {
    text: 'Not sure where to start? I’ll show you everything we can do.',
    action: { kind: 'tour' },
  },
  {
    text: 'Hum a tune, and every beat plays it as its hook. Your voice is never kept.',
    action: { kind: 'record' },
  },
  {
    text: `${THEMES.length} symphony themes are waiting in Learn the classics. Can you name them by ear?`,
    action: { kind: 'classics' },
  },
  {
    text: 'A knock on the table makes a fine kick drum. Shall we record one?',
    action: { kind: 'record' },
  },
  {
    text: 'Every beat here is a program. Tap a step and watch its line of code change.',
    action: { kind: 'lesson', lesson: CODE_LESSON },
  },
  {
    text: 'There’s a whole orchestra in here, from violins to tuba. Hear it play Beethoven.',
    action: { kind: 'listen', presetId: ORCHESTRA_PRESET_ID },
  },
  {
    text: `Fancy a change? There are ${THEME_IDS.length} looks, from a modern studio to an old green screen.`,
    action: { kind: 'looks' },
  },
];
