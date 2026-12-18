import { STEPS_PER_BEAT } from '@/domain/song/limits';
import type { DrumStep } from '@/domain/song/types';
import type { OvertureBeat } from '@/features/start/overtureBeat';

/**
 * The sequencer's measurements, in the scene's units, where a key is 1 across. The gaps follow the
 * app's grid: a little room between steps, and more between beats.
 */
export const KEY_SIZE = 1;
export const KEY_HEIGHT = 0.34;
const STEP_GAP = 0.16;
const BEAT_GAP = 0.42;
const LANE_GAP = 0.2;
/** Room around the keys on the body: more on the left, where each lane is named. */
const LEFT_MARGIN = 2.6;
const RIGHT_MARGIN = 0.9;
const BACK_MARGIN = 0.9;
const FRONT_MARGIN = 0.9;
/** How far in from the left edge the lane names start. */
const NAME_INSET = 0.6;
export const BODY_HEIGHT = 0.9;

/** One key: which drum and step it plays, what it holds, and where it sits on the body. */
export type KeyPlacement = {
  readonly lane: number;
  readonly step: number;
  readonly value: DrumStep;
  readonly x: number;
  readonly z: number;
};

/** The body the keys sit in, centred on the origin, and where on it each lane's name goes. */
export type SequencerLayout = {
  readonly width: number;
  readonly depth: number;
  readonly keys: readonly KeyPlacement[];
  readonly laneNames: readonly { readonly name: string; readonly z: number }[];
  /** Across the body, where the names start, inside the left margin. */
  readonly namesX: number;
};

/** How far a step's key is from the first, along the lane. */
const offsetOfStep = (step: number): number =>
  step * (KEY_SIZE + STEP_GAP) + Math.floor(step / STEPS_PER_BEAT) * (BEAT_GAP - STEP_GAP);

/** How far a lane's keys are from the first lane's, towards the back. */
const offsetOfLane = (lane: number): number => lane * (KEY_SIZE + LANE_GAP);

/**
 * Where every key of a beat goes: one lane of steps for each drum, the first drum at the front,
 * centred on the origin with the body around them.
 */
export const layOut = (beat: OvertureBeat): SequencerLayout => {
  const stepCount = Math.max(...beat.lanes.map((lane) => lane.steps.length));
  const keysWidth = offsetOfStep(stepCount - 1) + KEY_SIZE;
  const keysDepth = offsetOfLane(beat.lanes.length - 1) + KEY_SIZE;
  const width = LEFT_MARGIN + keysWidth + RIGHT_MARGIN;
  const depth = keysDepth + FRONT_MARGIN + BACK_MARGIN;
  const firstX = -width / 2 + LEFT_MARGIN + KEY_SIZE / 2;
  // The front is towards +z, where the camera is; the first lane sits nearest it.
  const firstZ = depth / 2 - FRONT_MARGIN - KEY_SIZE / 2;
  const keys = beat.lanes.flatMap((lane, laneIndex) =>
    lane.steps.map((value, step) => ({
      lane: laneIndex,
      step,
      value,
      x: firstX + offsetOfStep(step),
      z: firstZ - offsetOfLane(laneIndex),
    })),
  );
  const laneNames = beat.lanes.map((lane, laneIndex) => ({
    name: lane.name,
    z: firstZ - offsetOfLane(laneIndex),
  }));
  return { width, depth, keys, laneNames, namesX: -width / 2 + NAME_INSET };
};
