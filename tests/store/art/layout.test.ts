import { describe, expect, it } from '@jest/globals';

import { STEPS_PER_BEAT } from '@/domain/song/limits';

import { KEY_SIZE, layOut } from '../../../store/art/src/layout';
import { BEAT } from '../../../store/art/src/timeline';

const LAYOUT = layOut(BEAT);
const keysOfLane = (lane: number) => LAYOUT.keys.filter((key) => key.lane === lane);

describe('the store art sequencer layout', () => {
  it('has a key for every step of every drum, holding that step', () => {
    expect(LAYOUT.keys).toHaveLength(BEAT.lanes.length * 16);
    LAYOUT.keys.forEach((key) => {
      expect(key.value).toBe(BEAT.lanes[key.lane]?.steps[key.step]);
    });
  });

  it('keeps every key on the body, the body centred on the origin', () => {
    const half = KEY_SIZE / 2;
    LAYOUT.keys.forEach((key) => {
      expect(Math.abs(key.x) + half).toBeLessThan(LAYOUT.width / 2);
      expect(Math.abs(key.z) + half).toBeLessThan(LAYOUT.depth / 2);
    });
  });

  it('runs the steps left to right, with more room between beats than between steps', () => {
    const xs = keysOfLane(0).map((key) => key.x);
    const gaps = xs.slice(1).map((x, index) => x - (xs[index] ?? 0));
    const betweenBeats = gaps.filter((_, index) => (index + 1) % STEPS_PER_BEAT === 0);
    const betweenSteps = gaps.filter((_, index) => (index + 1) % STEPS_PER_BEAT !== 0);
    expect(new Set(betweenSteps.map((gap) => gap.toFixed(6))).size).toBe(1);
    expect(new Set(betweenBeats.map((gap) => gap.toFixed(6))).size).toBe(1);
    expect(betweenBeats[0]).toBeGreaterThan(betweenSteps[0] ?? Infinity);
  });

  it('puts the first drum at the front, and names each lane beside its keys', () => {
    const laneZ = (lane: number) => keysOfLane(lane)[0]?.z ?? NaN;
    expect(laneZ(0)).toBeGreaterThan(laneZ(1));
    expect(laneZ(1)).toBeGreaterThan(laneZ(2));
    LAYOUT.laneNames.forEach(({ name, z }, lane) => {
      expect(name).toBe(BEAT.lanes[lane]?.name);
      expect(z).toBe(laneZ(lane));
    });
    const firstKeyLeft = Math.min(...LAYOUT.keys.map((key) => key.x)) - KEY_SIZE / 2;
    expect(LAYOUT.namesX).toBeLessThan(firstKeyLeft);
    expect(LAYOUT.namesX).toBeGreaterThan(-LAYOUT.width / 2);
  });
});
