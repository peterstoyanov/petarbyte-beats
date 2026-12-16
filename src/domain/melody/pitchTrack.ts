import type { Take } from '@/domain/recording/shapeTake';

/** The pitch heard in each frame of a take, in hertz, or undefined where none was. */
export type PitchTrack = {
  readonly pitches: readonly (number | undefined)[];
  /** How far apart the frames are. */
  readonly frameSeconds: number;
};

/** The take is read at half its rate: still high enough for a whistle, and twice as fast. */
const DECIMATION = 2;
/** The samples each frame compares, about 23 ms at 22 kHz. */
const WINDOW = 512;
/** How far apart the frames start. */
const HOP = 256;
/** The lowest and highest pitch looked for: a low hum up to a high whistle. */
const LOWEST_HZ = 80;
const HIGHEST_HZ = 2000;
/** A frame quieter than this holds no tune. */
const QUIET_RMS = 0.01;
/** How unlike itself a period may still be and count as one: YIN's threshold. */
const APERIODICITY = 0.15;

/**
 * The pitch of a hum or a whistle over time, found with YIN: in each frame, the lag at which the
 * sound best repeats itself is its period. A frame too quiet, or that never repeats well, as a
 * breath or a click, has no pitch.
 */
export const trackPitch = ({ samples, sampleRate }: Take): PitchTrack => {
  const rate = sampleRate / DECIMATION;
  const signal = decimated(samples);
  const shortestLag = Math.floor(rate / HIGHEST_HZ);
  const longestLag = Math.ceil(rate / LOWEST_HZ);
  const frames = Math.max(0, Math.floor((signal.length - WINDOW - longestLag) / HOP) + 1);
  const pitches = Array.from({ length: frames }, (_, frame) => {
    const start = frame * HOP;
    if (rmsOf(signal, start, WINDOW) < QUIET_RMS) return undefined;
    const period = periodAt(signal, start, shortestLag, longestLag);
    return period === undefined ? undefined : rate / period;
  });
  return { pitches, frameSeconds: HOP / rate };
};

/** Every other sample, each the mean of two, which keeps them from folding high sounds down. */
const decimated = (samples: Float32Array): Float32Array =>
  Float32Array.from({ length: Math.floor(samples.length / DECIMATION) }, (_, index) => {
    let sum = 0;
    for (let offset = 0; offset < DECIMATION; offset++) {
      sum += samples[index * DECIMATION + offset] ?? 0;
    }
    return sum / DECIMATION;
  });

const rmsOf = (signal: Float32Array, start: number, length: number): number => {
  let energy = 0;
  for (let index = start; index < start + length; index++) energy += (signal[index] ?? 0) ** 2;
  return Math.sqrt(energy / length);
};

/**
 * The period of the frame in samples, between a part of one, or undefined if it never repeats
 * well. The differences are normalized by their running mean, so the first good dip wins over
 * the deeper ones at whole multiples of the period.
 */
const periodAt = (
  signal: Float32Array,
  start: number,
  shortestLag: number,
  longestLag: number,
): number | undefined => {
  const normalized = new Float32Array(longestLag + 2);
  normalized[0] = 1;
  let runningSum = 0;
  for (let lag = 1; lag <= longestLag + 1; lag++) {
    let difference = 0;
    for (let index = start; index < start + WINDOW; index++) {
      const delta = (signal[index] ?? 0) - (signal[index + lag] ?? 0);
      difference += delta * delta;
    }
    runningSum += difference;
    normalized[lag] = runningSum === 0 ? 1 : (difference * lag) / runningSum;
  }
  for (let lag = shortestLag; lag <= longestLag; lag++) {
    if ((normalized[lag] ?? 1) >= APERIODICITY) continue;
    // Down to the bottom of this dip, then between samples by the parabola through it.
    while (lag < longestLag && (normalized[lag + 1] ?? 1) < (normalized[lag] ?? 1)) lag++;
    return (
      lag + parabolaOffset(normalized[lag - 1] ?? 1, normalized[lag] ?? 1, normalized[lag + 1] ?? 1)
    );
  }
  return undefined;
};

/** Where the lowest point of the parabola through three points lies, from the middle one. */
const parabolaOffset = (before: number, at: number, after: number): number => {
  const curve = before - 2 * at + after;
  return curve === 0 ? 0 : (before - after) / (2 * curve);
};
