import type { PatternStep } from '@/domain/playback/stepping';
import type { ChannelId, PatternName } from '@/domain/song/ids';
import type { Steps } from '@/domain/song/limits';
import type { DrumStep, Song } from '@/domain/song/types';

import { withPattern } from './patternEdits';

/** What a tap on a step turns it into: a hit turns off, and a rest becomes a hit or a loud hit. */
export const nextDrumStep = (
  current: DrumStep,
  { isLoud }: { readonly isLoud: boolean },
): DrumStep => (current !== 0 ? 0 : isLoud ? 2 : 1);

type DrumStepEdit = {
  readonly pattern: PatternName;
  readonly channelId: ChannelId;
  readonly step: Steps;
  readonly value: DrumStep;
};

/** Sets one step of a drum channel in one pattern. A step outside the pattern changes nothing. */
export const setDrumStep = (song: Song, { pattern, channelId, step, value }: DrumStepEdit): Song =>
  withPattern(song, pattern, (current) => {
    const hits = current.hits[channelId];
    if (hits === undefined || !isStepOf(hits, step) || hits[step] === value) return current;
    return { ...current, hits: { ...current.hits, [channelId]: hits.with(step, value) } };
  });

/** Where a hit played now goes: a step of a pattern, on a drum channel. */
export type HitPlace = PatternStep & {
  readonly channelId: ChannelId;
};

/**
 * Records a hit played now, as the web studio records the computer keyboard: a resting step is
 * hit, and a step already hit, softly or loudly, stays as it is.
 */
export const recordHit = (song: Song, { patternName, step, channelId }: HitPlace): Song => {
  const hits = song.patterns.find(({ name }) => name === patternName)?.hits[channelId];
  return hits?.[step] === 0
    ? setDrumStep(song, { pattern: patternName, channelId, step, value: 1 })
    : song;
};

/** A whole step inside the track. Without this, with(-1, …) would quietly change the last step. */
const isStepOf = (hits: readonly DrumStep[], step: Steps): boolean =>
  Number.isInteger(step) && step >= 0 && step < hits.length;
