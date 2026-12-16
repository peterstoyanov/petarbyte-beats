import type { TakeRole } from './guidedTakes';
import type { Take } from './shapeTake';

/** What a sound is like, as far as sorting it into a role goes. */
export type SoundTraits = {
  /** The share of its energy under LOW_HZ, from 0 to 1: a thump is mostly low. */
  readonly lowShare: number;
  /** The share of its energy over HIGH_HZ, from 0 to 1: a tick is mostly high. */
  readonly highShare: number;
  /** How long it rings from its loudest until it has died away. */
  readonly ringSeconds: number;
};

const LOW_HZ = 250;
const HIGH_HZ = 4000;
/** A sound has died away once it stays under this share of its peak. */
const DIED_AWAY_SHARE = 0.1;
/** The envelope is read in blocks this long. */
const BLOCK_SECONDS = 0.005;

/** At least this much of the energy low, and the sound is a thump. */
const LOW_SHARE_OF_THUMP = 0.4;
/** At least this much high, and a short sound is a tick... */
const HIGH_SHARE_OF_TICK = 0.35;
const LONGEST_TICK_SECONDS = 0.15;
/** ...and with this much, a sound is a tick however long it rings. */
const HIGH_SHARE_OF_ANY_TICK = 0.6;

/**
 * What a sound is like: how much of it is low, how much high, and how long it rings. Read with
 * filters of one pole, which are rough, but a sound only has to be told from two others.
 */
export const traitsOf = ({ samples, sampleRate }: Take): SoundTraits => {
  const total = energyOf(samples);
  const share = (filtered: Float32Array) => (total === 0 ? 0 : energyOf(filtered) / total);
  return {
    lowShare: share(lowPassed(samples, sampleRate, LOW_HZ)),
    highShare: share(highPassed(samples, sampleRate, HIGH_HZ)),
    ringSeconds: ringSecondsOf(samples, sampleRate),
  };
};

/**
 * The role a sound fits best: a low thump, a sharp crack or a short tick. Anything neither low
 * nor high is a crack, the role a clap, a snap and most things hit fit.
 */
export const roleOf = ({ lowShare, highShare, ringSeconds }: SoundTraits): TakeRole => {
  if (lowShare >= LOW_SHARE_OF_THUMP) return 'low';
  const isShortAndHigh = highShare >= HIGH_SHARE_OF_TICK && ringSeconds < LONGEST_TICK_SECONDS;
  return isShortAndHigh || highShare >= HIGH_SHARE_OF_ANY_TICK ? 'tick' : 'snap';
};

const energyOf = (samples: Float32Array): number => {
  let energy = 0;
  for (const sample of samples) energy += sample * sample;
  return energy;
};

/** How much of a one-pole filter's input carries over each sample, for a cutoff. */
const smoothingFor = (sampleRate: number, cutoffHz: number): number =>
  Math.exp((-2 * Math.PI * cutoffHz) / sampleRate);

const lowPassed = (samples: Float32Array, sampleRate: number, cutoffHz: number): Float32Array => {
  const carry = smoothingFor(sampleRate, cutoffHz);
  const out = new Float32Array(samples.length);
  let last = 0;
  for (const [index, sample] of samples.entries()) {
    last = (1 - carry) * sample + carry * last;
    out[index] = last;
  }
  return out;
};

/** What a low-pass filter takes out: the sound above the cutoff. */
const highPassed = (samples: Float32Array, sampleRate: number, cutoffHz: number): Float32Array => {
  const low = lowPassed(samples, sampleRate, cutoffHz);
  return samples.map((sample, index) => sample - (low[index] ?? 0));
};

const ringSecondsOf = (samples: Float32Array, sampleRate: number): number => {
  const blockSize = Math.max(1, Math.round(BLOCK_SECONDS * sampleRate));
  const blocks = Array.from({ length: Math.ceil(samples.length / blockSize) }, (_, block) => {
    let peak = 0;
    for (const sample of samples.subarray(block * blockSize, (block + 1) * blockSize)) {
      peak = Math.max(peak, Math.abs(sample));
    }
    return peak;
  });
  const peak = Math.max(0, ...blocks);
  const loudest = blocks.indexOf(peak);
  const lastRinging = blocks.findLastIndex((level) => level >= peak * DIED_AWAY_SHARE);
  return ((Math.max(loudest, lastRinging) - loudest + 1) * blockSize) / sampleRate;
};
