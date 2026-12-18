import { stepSeconds } from '@/domain/song/timing';
import { OVERTURE_BEAT } from '@/features/start/overtureBeat';

/** The beat the art plays: the one the app opens on, as the studio reads it from its code. */
export const BEAT = OVERTURE_BEAT;

export const STEP_COUNT = Math.max(...BEAT.lanes.map((lane) => lane.steps.length));
export const STEP_SECONDS = stepSeconds(BEAT.bpm);
/** One bar: the beat loops on it, so an animation of this length repeats without a seam. */
export const LOOP_SECONDS = STEP_COUNT * STEP_SECONDS;

/** How long a key takes to go down when struck, and how quickly it springs back. */
const PRESS_ATTACK_SECONDS = 0.025;
const PRESS_RELEASE_SECONDS = 0.09;
/** How long a struck key keeps its light, as a fraction left after each of these seconds. */
const GLOW_RELEASE_SECONDS = 0.32;

/**
 * The still is taken on step 10, as the loud kick lands: the playhead is lit on a hit, and the
 * hats before it are still fading, so the picture shows a beat in motion.
 */
export const HERO_STEP = 10;
/** A moment after the step starts, when the key is fully down and its light at its brightest. */
export const HERO_TIME = HERO_STEP * STEP_SECONDS + PRESS_ATTACK_SECONDS;

/** Time folded into one loop, for any time, before the first loop as well as after it. */
const inLoop = (seconds: number): number =>
  ((seconds % LOOP_SECONDS) + LOOP_SECONDS) % LOOP_SECONDS;

/** The step the playhead is on at a time. */
export const stepAt = (seconds: number): number =>
  Math.min(Math.floor(inLoop(seconds) / STEP_SECONDS), STEP_COUNT - 1);

/** How long ago a step was last struck, at a time; a step struck in the last loop counts. */
const sinceStruck = (seconds: number, step: number): number =>
  inLoop(seconds - step * STEP_SECONDS);

/**
 * How far a struck key is down at a time, from 0 at rest to 1 fully down: it goes down fast and
 * springs back, as a real key does.
 */
export const pressAt = (seconds: number, step: number): number => {
  const since = sinceStruck(seconds, step);
  if (since < PRESS_ATTACK_SECONDS) return since / PRESS_ATTACK_SECONDS;
  return Math.exp(-(since - PRESS_ATTACK_SECONDS) / PRESS_RELEASE_SECONDS);
};

/** How brightly a struck key glows at a time: at full when struck, fading over the next steps. */
export const glowAt = (seconds: number, step: number): number =>
  Math.exp(-sinceStruck(seconds, step) / GLOW_RELEASE_SECONDS);
