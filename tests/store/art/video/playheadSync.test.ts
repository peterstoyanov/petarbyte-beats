import { describe, expect, it } from '@jest/globals';

import {
  placeInRecording,
  recordingTimeAt,
  risesOf,
  syncPlayhead,
  type Brightness,
  type Change,
  type StepTiming,
} from '../../../../store/art/src/video/playheadSync';

/** A swung two-bar beat, as the studio plays the library's boom bap. */
const SWUNG: StepTiming = { stepSeconds: 0.17, swingSeconds: 0.026, loopSteps: 32 };
const STRAIGHT: StepTiming = { stepSeconds: 0.15625, swingSeconds: 0, loopSteps: 16 };

/** When a step plays in the song, from a first step; swing delays every second one. */
const songTimeOf = (step: number, timing: StepTiming) =>
  step * timing.stepSeconds + (Math.abs(step % 2) === 1 ? timing.swingSeconds : 0);

type Recording = {
  readonly changes: Change[];
  /** When each step shows, by its count from the first first step. */
  readonly shows: Map<number, number>;
};

/**
 * A recording of the playhead: the screen moving into place, then the playhead lighting a step at
 * a time, running slow by a rate and with the app's lateness on some steps. Where the screen shows
 * only some of a line, the others change nothing.
 */
const record = ({
  timing,
  firstStepAt,
  rate = 1,
  steps,
  visible = () => true,
  lateness = () => 0,
  settling = 0,
}: {
  readonly timing: StepTiming;
  readonly firstStepAt: number;
  readonly rate?: number;
  /** The counts of the steps recorded, from the first first step. */
  readonly steps: readonly number[];
  readonly visible?: (step: number) => boolean;
  readonly lateness?: (step: number) => number;
  /** How long the screen moves into place, with a change every 20 ms, ending before the steps. */
  readonly settling?: number;
}): Recording => {
  const changes: Change[] = [];
  const firstTime = firstStepAt + rate * songTimeOf(steps[0] ?? 0, timing);
  for (let time = firstTime - settling - 0.3; time < firstTime - 0.3; time += 0.02) {
    changes.push({ time, center: 0.5 });
  }
  const shows = new Map<number, number>();
  for (const step of steps) {
    const inLoop = ((step % timing.loopSteps) + timing.loopSteps) % timing.loopSteps;
    if (!visible(inLoop)) continue;
    const time = firstStepAt + rate * songTimeOf(step, timing) + lateness(inLoop);
    changes.push({ time, center: (inLoop + 0.5) / timing.loopSteps });
    shows.set(step, time);
  }
  return { changes, shows };
};

const range = (from: number, to: number) =>
  Array.from({ length: to - from }, (_, index) => from + index);

describe('syncPlayhead', () => {
  it('finds the first step from the playhead coming back to it, and pins every step seen', () => {
    const { changes, shows } = record({
      timing: SWUNG,
      firstStepAt: 2.4,
      rate: 1.02,
      steps: range(-10, 60),
      settling: 0.5,
    });

    const sync = syncPlayhead({ changes, timing: SWUNG, firstStep: { kind: 'wrap' } });

    expect(sync.rate).toBeCloseTo(1.02, 3);
    shows.forEach((time, step) => {
      expect(recordingTimeAt(sync, songTimeOf(step, SWUNG))).toBeCloseTo(time, 6);
    });
  });

  it('pins each step where the app draws it late, as it draws a new bar', () => {
    const lateness = (step: number) => (step % 16 === 0 ? 0.08 : 0.01 * (step % 4));
    const { changes, shows } = record({
      timing: SWUNG,
      firstStepAt: 1,
      steps: range(0, 64),
      lateness,
    });

    const sync = syncPlayhead({ changes, timing: SWUNG, firstStep: { kind: 'wrap' } });

    expect(recordingTimeAt(sync, 0)).toBeCloseTo(1.08, 6);
    expect(recordingTimeAt(sync, songTimeOf(32, SWUNG))).toBeCloseTo(shows.get(32) ?? 0, 6);
  });

  it('follows a line the screen shows only the start of, between the steps it shows', () => {
    const { changes, shows } = record({
      timing: SWUNG,
      firstStepAt: 0.9,
      steps: range(0, 70),
      visible: (step) => step < 6,
      settling: 0.4,
    });

    const sync = syncPlayhead({ changes, timing: SWUNG, firstStep: { kind: 'wrap' } });

    expect(recordingTimeAt(sync, songTimeOf(32, SWUNG))).toBeCloseTo(shows.get(32) ?? 0, 6);
    const midway = (songTimeOf(5, SWUNG) + songTimeOf(32, SWUNG)) / 2;
    const between = recordingTimeAt(sync, midway);
    expect(between).toBeGreaterThan(shows.get(5) ?? Infinity);
    expect(between).toBeLessThan(shows.get(32) ?? -Infinity);
  });

  it('keeps, of a step drawn over two frames, the frame that finishes it', () => {
    const { changes } = record({ timing: STRAIGHT, firstStepAt: 2, steps: range(1, 40) });
    const split = [
      { time: 1.99, center: 0.97 },
      { time: 2.01, center: 0.03 },
    ];
    const withWrap = [...changes, ...split].sort((a, b) => a.time - b.time);

    const sync = syncPlayhead({ changes: withWrap, timing: STRAIGHT, firstStep: { kind: 'wrap' } });

    expect(recordingTimeAt(sync, 0)).toBeCloseTo(2.01, 6);
  });

  it('finds the first step from a light that comes on with it', () => {
    const timing = { ...SWUNG, loopSteps: 32 };
    const { changes, shows } = record({
      timing,
      firstStepAt: 3,
      steps: range(-20, 70),
      // The playhead moves the same way in both bars, so only the light tells them apart.
      visible: () => true,
    });
    const centered = changes.map((change) => ({ ...change, center: 0.5 }));
    const brightness: Brightness[] = range(0, 400).map((index) => {
      const time = index / 30;
      const inLoop = (time - 3) / songTimeOf(timing.loopSteps, timing);
      return { time, level: inLoop - Math.floor(inLoop) < 0.5 ? 0.8 : 0.1 };
    });

    const sync = syncPlayhead({
      changes: centered,
      timing,
      firstStep: { kind: 'lights', brightness },
    });

    expect(recordingTimeAt(sync, 0)).toBeCloseTo(shows.get(0) ?? 0, 6);
  });

  it('fails when the first step falls on a swung step', () => {
    const { changes } = record({ timing: SWUNG, firstStepAt: 1, steps: range(0, 64) });
    const brightness = [
      { time: 0.5, level: 0 },
      { time: 1 + songTimeOf(3, SWUNG), level: 1 },
    ];

    expect(() =>
      syncPlayhead({ changes, timing: SWUNG, firstStep: { kind: 'lights', brightness } }),
    ).toThrow('swung step');
  });

  it('fails when nothing shows the first step', () => {
    const { changes } = record({ timing: STRAIGHT, firstStepAt: 1, steps: range(1, 15) });

    expect(() => syncPlayhead({ changes, timing: STRAIGHT, firstStep: { kind: 'wrap' } })).toThrow(
      'first step',
    );
  });

  it('fails when too few steps are seen to follow', () => {
    const { changes } = record({ timing: STRAIGHT, firstStepAt: 1, steps: range(0, 5) });

    expect(() => syncPlayhead({ changes, timing: STRAIGHT, firstStep: { kind: 'wrap' } })).toThrow(
      'too few',
    );
  });
});

describe('placeInRecording', () => {
  const { changes } = record({
    timing: SWUNG,
    firstStepAt: 2,
    steps: range(-12, 100),
    settling: 1,
  });
  const sync = syncPlayhead({ changes, timing: SWUNG, firstStep: { kind: 'wrap' } });
  const loopSeconds = songTimeOf(SWUNG.loopSteps, SWUNG);

  it.each([
    ['its start', 0],
    ['halfway through it', loopSeconds / 2],
    ['a time round later', loopSeconds * 1.25],
  ])(
    'starts a stretch from %s on the first time round the beat with the screen settled',
    (_, songFrom) => {
      const start = placeInRecording({
        sync,
        songFrom,
        seconds: 2,
        loopSeconds,
        recordingSeconds: 20,
      });

      const loopsAway = (start - songFrom) / loopSeconds;
      expect(loopsAway).toBeCloseTo(Math.round(loopsAway), 6);
      expect(recordingTimeAt(sync, start)).toBeGreaterThan(sync.settledAt);
      expect(recordingTimeAt(sync, start - loopSeconds)).toBeLessThanOrEqual(sync.settledAt);
    },
  );

  it('fails when the recording ends before the stretch does', () => {
    expect(() =>
      placeInRecording({ sync, songFrom: 0, seconds: 30, loopSeconds, recordingSeconds: 20 }),
    ).toThrow('too short');
  });
});

describe('risesOf', () => {
  it('gives the times a light comes on, and not when it goes off', () => {
    const levels = [0.1, 0.1, 0.9, 0.9, 0.1, 0.8, 0.2];
    const brightness = levels.map((level, index) => ({ time: index, level }));

    expect(risesOf(brightness)).toEqual([2, 5]);
  });
});
