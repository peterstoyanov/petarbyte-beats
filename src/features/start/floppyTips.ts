import { THEMES } from '@/domain/classics/classics';
import { CODE_LESSON } from '@/domain/coach/lessons';
import { THEME_IDS } from '@/domain/look/themeIds';
import { ORCHESTRA_PRESET_ID, type TourAction } from '@/features/tour/tourFeatures';

import type { START_MESSAGES } from './startMessages';

type TipWords = (typeof START_MESSAGES)['en']['floppy']['tips'];
export type FloppyTipId = keyof TipWords;

/** Something Floppy drops by to say on the start screen, and where Show me takes the person. */
export type FloppyTip = {
  readonly id: FloppyTipId;
  readonly action: TourAction;
};

/** His tips, brought in turn, each about one thing the app does that is easy to miss. */
export const FLOPPY_TIPS: readonly FloppyTip[] = [
  { id: 'tour', action: { kind: 'tour' } },
  { id: 'hum', action: { kind: 'record' } },
  { id: 'classics', action: { kind: 'classics' } },
  { id: 'knock', action: { kind: 'record' } },
  { id: 'code', action: { kind: 'lesson', lesson: CODE_LESSON } },
  { id: 'orchestra', action: { kind: 'listen', presetId: ORCHESTRA_PRESET_ID } },
  { id: 'looks', action: { kind: 'looks' } },
];

/** What a tip says, in the words of the language shown, with its numbers counted. */
export const tipText = (tips: TipWords, id: FloppyTipId): string => {
  switch (id) {
    case 'classics':
      return tips.classics(THEMES.length);
    case 'looks':
      return tips.looks(THEME_IDS.length);
    default:
      return tips[id];
  }
};
