import type { Steps } from '@/domain/song/limits';
import { MIN_TOUCH_TARGET, spacing } from '@/theme/spacing';

/** The column with each channel's light and name. */
export const LABEL_WIDTH = 140;
export const ROW_HEIGHT = MIN_TOUCH_TARGET;
/** A step stays wide enough to hit with a finger, and no wider than a comfortable square. */
const NARROWEST_STEP = 32;
const WIDEST_STEP = MIN_TOUCH_TARGET;

/**
 * How wide each step is: the steps share the room beside the labels, as in the web studio, so a
 * one-bar pattern fits the screen; longer ones scroll sideways.
 */
export const stepWidth = (windowWidth: number, steps: Steps): number => {
  const room = windowWidth - LABEL_WIDTH - spacing.lg * 2;
  const shared = Math.floor(room / Math.max(1, steps));
  return Math.min(WIDEST_STEP, Math.max(NARROWEST_STEP, shared));
};

/** The beat's steps go in rows: a bar to a row where 16 fit at a finger's width, else half a bar. */
const BAR_STEPS = 16;
const HALF_BAR_STEPS = 8;
/** A beat's step grows no larger than this square, however wide the screen. */
const LARGEST_BEAT_STEP = 56;
/** The room between the rows of a channel's steps. */
export const BEAT_ROW_GAP = 2;

export type BeatGrid = {
  /** How many steps each row holds. */
  readonly perRow: number;
  readonly stepWidth: number;
};

/**
 * How the beat lays its steps out on a screen this wide: a bar to a row when 16 steps fit at a
 * finger's width, otherwise half a bar to a row, which on a phone gives a step 40 to 46pt across
 * and a full 44pt of height.
 */
export const beatGrid = (windowWidth: number): BeatGrid => {
  const room = windowWidth - spacing.lg * 2;
  const perRow = room / BAR_STEPS >= MIN_TOUCH_TARGET ? BAR_STEPS : HALF_BAR_STEPS;
  return { perRow, stepWidth: Math.min(LARGEST_BEAT_STEP, Math.floor(room / perRow)) };
};
