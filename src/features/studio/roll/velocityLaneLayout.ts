import { VELOCITY_RANGE, type Steps } from '@/domain/song/limits';

/** The velocity lane's height, as in the web studio. */
export const VELOCITY_LANE_HEIGHT = 56;
/** The room at the top of the lane, so the loudest stalk's dot is not cut off. */
export const VELOCITY_LANE_TOP = 4;
/** How tall a stalk of full velocity is. */
export const VELOCITY_STALK_HEIGHT = VELOCITY_LANE_HEIGHT - VELOCITY_LANE_TOP * 2;
/** The lane moves in steps of 5%: twenty to the full range. */
const VELOCITY_STEPS = 20;

type LaneTouchSpec = {
  readonly x: number;
  readonly y: number;
  readonly stepWidth: number;
  readonly steps: Steps;
};

/** The step under a touch of the lane and the velocity its height means, as in the web studio. */
export const laneTouchAt = ({ x, y, stepWidth, steps }: LaneTouchSpec) => {
  const step = Math.min(steps - 1, Math.max(0, Math.floor(x / stepWidth)));
  const raw = 1 - (y - VELOCITY_LANE_TOP) / VELOCITY_STALK_HEIGHT;
  const rounded = Math.round(raw * VELOCITY_STEPS) / VELOCITY_STEPS;
  const velocity = Math.min(VELOCITY_RANGE.max, Math.max(VELOCITY_RANGE.min, rounded));
  return { step, velocity };
};
