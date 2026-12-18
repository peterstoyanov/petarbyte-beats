import { describe, expect, it } from '@jest/globals';

import { shapeTake, waveformBars, type Take } from '@/domain/recording/shapeTake';

const RATE = 48000;
const seconds = (count: number) => Math.round(count * RATE);

/** A take of silence with decaying bursts of noise-like tone at the given times. */
const takeWith = (
  length: number,
  bursts: readonly { at: number; seconds: number; level: number }[],
  offset = 0,
): Take => {
  const samples = new Float32Array(seconds(length)).fill(offset);
  for (const burst of bursts) {
    const start = seconds(burst.at);
    const size = seconds(burst.seconds);
    for (let index = 0; index < size; index++) {
      const decay = 1 - index / size;
      samples[start + index] = offset + burst.level * decay * Math.sin(index * 0.7);
    }
  }
  return { samples, sampleRate: RATE };
};

const peak = (samples: Float32Array) => Math.max(...Array.from(samples, Math.abs));

describe('shapeTake', () => {
  it('finds nothing in silence or a faint hiss', () => {
    expect(shapeTake(takeWith(1, []))).toBeUndefined();
    expect(shapeTake(takeWith(1, [{ at: 0.2, seconds: 0.3, level: 0.01 }]))).toBeUndefined();
  });

  it('cuts the silence around a sound and keeps its length', () => {
    const shaped = shapeTake(takeWith(2, [{ at: 0.8, seconds: 0.25, level: 0.5 }]));
    if (shaped === undefined) throw new Error('The take has a sound.');
    const length = shaped.samples.length / RATE;
    expect(length).toBeGreaterThan(0.2);
    expect(length).toBeLessThan(0.3);
  });

  it('brings a quiet or a loud sound to the same peak', () => {
    const quiet = shapeTake(takeWith(1, [{ at: 0.2, seconds: 0.2, level: 0.1 }]));
    const loud = shapeTake(takeWith(1, [{ at: 0.2, seconds: 0.2, level: 1 }]));
    expect(peak(quiet?.samples ?? new Float32Array())).toBeCloseTo(0.9, 2);
    expect(peak(loud?.samples ?? new Float32Array())).toBeCloseTo(0.9, 2);
  });

  it('starts and ends at silence, so it does not click', () => {
    const shaped = shapeTake(takeWith(1, [{ at: 0.3, seconds: 0.2, level: 0.8 }]));
    expect(Math.abs(shaped?.samples[0] ?? 1)).toBe(0);
    expect(Math.abs(shaped?.samples.at(-1) ?? 1)).toBe(0);
  });

  it('keeps only the first of two sounds', () => {
    const shaped = shapeTake(
      takeWith(2, [
        { at: 0.2, seconds: 0.15, level: 0.6 },
        { at: 1.2, seconds: 0.15, level: 0.6 },
      ]),
    );
    expect((shaped?.samples.length ?? 0) / RATE).toBeLessThan(0.3);
  });

  it('cuts a long sound to a drum hit', () => {
    const shaped = shapeTake(takeWith(4, [{ at: 0.1, seconds: 3.5, level: 0.5 }]));
    expect((shaped?.samples.length ?? 0) / RATE).toBeCloseTo(1.5, 1);
  });

  it('keeps a longer sound when asked to, as one brought in from a file', () => {
    const take = takeWith(8, [{ at: 0.1, seconds: 7, level: 0.5 }]);
    const shaped = shapeTake(take, { longestSeconds: 6 });
    expect((shaped?.samples.length ?? 0) / RATE).toBeCloseTo(6, 1);
  });

  it('centres a take that sits off zero, so the silence does not count as sound', () => {
    expect(shapeTake(takeWith(1, [], 0.3))).toBeUndefined();
    const shaped = shapeTake(takeWith(1, [{ at: 0.4, seconds: 0.2, level: 0.5 }], 0.3));
    expect((shaped?.samples.length ?? 0) / RATE).toBeLessThan(0.25);
  });
});

describe('waveformBars', () => {
  it('gives each stretch its loudest sample as a share of the loudest of all', () => {
    const samples = new Float32Array([0, 0.5, 0, -1, 0.25, 0]);
    expect(waveformBars(samples, 3)).toEqual([0.5, 1, 0.25]);
  });

  it('draws silence flat', () => {
    expect(waveformBars(new Float32Array(10), 2)).toEqual([0, 0]);
  });
});
