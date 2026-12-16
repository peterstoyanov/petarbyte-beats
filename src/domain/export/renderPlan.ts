import { stepCount, type Steps } from '@/domain/song/limits';
import { editedPattern, playOrder, stepSeconds, swingOffsetSeconds } from '@/domain/song/timing';
import type { Pattern, Song } from '@/domain/song/types';

/** The first step sounds this late, so it is never cut. */
const LEAD_IN_SECONDS = 0.05;
/** Time left after the last step for reverb and delay to ring out, as in the web studio. */
const TAIL_SECONDS = { loop: 2.5, arrangement: 3 } as const;
/** A pattern of one bar plays four times, a longer one twice, as the web studio renders it. */
const LOOPS = { oneBar: 4, longer: 2 } as const;

/** One step to render, and when it sounds, swing included. */
export type RenderedStep = {
  readonly pattern: Pattern;
  readonly step: Steps;
  readonly time: number;
};

export type RenderPlan = {
  readonly steps: readonly RenderedStep[];
  readonly seconds: number;
};

/**
 * What a WAV of the song holds, as the web studio renders it: the arrangement once, or with no
 * arrangement the pattern on screen four times if one bar long, twice if longer, then a tail.
 */
export const renderPlan = (song: Song, editedPatternIndex = 0): RenderPlan => {
  const hasArrangement = song.arrangement.length > 0;
  const order = hasArrangement
    ? playOrder(song, editedPatternIndex)
    : loopsOf(editedPattern(song, editedPatternIndex));
  const stepLength = stepSeconds(song.bpm);
  const steps: RenderedStep[] = [];
  for (const pattern of order) {
    for (let step = 0; step < stepCount(pattern.bars); step++) {
      const time = LEAD_IN_SECONDS + steps.length * stepLength + swingOffsetSeconds(song, step);
      steps.push({ pattern, step, time });
    }
  }
  // The length leaves out the lead-in, as the web studio's does, so both files are as long.
  const tail = hasArrangement ? TAIL_SECONDS.arrangement : TAIL_SECONDS.loop;
  return { steps, seconds: steps.length * stepLength + tail };
};

const loopsOf = (pattern: Pattern): Pattern[] =>
  Array.from({ length: pattern.bars === 1 ? LOOPS.oneBar : LOOPS.longer }, () => pattern);
