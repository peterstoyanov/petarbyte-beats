/** Sound from the microphone: samples from -1 to 1, one channel. */
export type Take = {
  readonly samples: Float32Array;
  readonly sampleRate: number;
};

/** Quieter than this at its loudest, a take holds no sound worth keeping. */
const SILENCE_PEAK = 0.02;
/** The sound starts where it first reaches this share of its peak. */
const START_SHARE = 0.1;
/** The sound has ended once it stays under this share of its peak for QUIET_SECONDS. */
const TAIL_SHARE = 0.03;
const QUIET_SECONDS = 0.12;
/** The envelope is read in blocks this long, short enough to find a clap's attack. */
const BLOCK_SECONDS = 0.005;
/** Kept before the start, so the attack is not cut. */
const PRE_ROLL_SECONDS = 0.005;
const FADE_IN_SECONDS = 0.002;
const FADE_OUT_SECONDS = 0.03;
/** A drum hit is short: anything longer is cut, and fades out. */
const LONGEST_HIT_SECONDS = 1.5;
/** Where the loudest sample lands, a little under full scale. */
const NORMAL_PEAK = 0.9;

/**
 * The first sound in a take, ready to play as a drum: the silence before and after it cut off,
 * anything after the sound's end left out, the edges faded so they do not click, and the level
 * raised or lowered to a set peak. Undefined when the take holds only silence. A sound brought in
 * from a file may be longer than a hit made at the microphone.
 */
export const shapeTake = (
  take: Take,
  { longestSeconds = LONGEST_HIT_SECONDS }: { readonly longestSeconds?: number } = {},
): Take | undefined => {
  const centered = withoutOffset(take.samples);
  const peak = peakOf(centered);
  if (peak < SILENCE_PEAK) return undefined;

  const blockSize = Math.max(1, Math.round(BLOCK_SECONDS * take.sampleRate));
  const blocks = blockPeaks(centered, blockSize);
  const startBlock = blocks.findIndex((level) => level >= peak * START_SHARE);
  const endBlock = endOfSound(blocks, {
    from: startBlock,
    tail: peak * TAIL_SHARE,
    quietBlocks: Math.ceil(QUIET_SECONDS / BLOCK_SECONDS),
  });

  const start = Math.max(
    0,
    startBlock * blockSize - Math.round(PRE_ROLL_SECONDS * take.sampleRate),
  );
  const end = Math.min(
    centered.length,
    endBlock * blockSize,
    start + Math.round(longestSeconds * take.sampleRate),
  );
  const sound = centered.slice(start, end);
  fade(sound, take.sampleRate);
  scale(sound, NORMAL_PEAK / peakOf(sound));
  return { samples: sound, sampleRate: take.sampleRate };
};

/**
 * Bars for drawing a take: the loudest sample in each of `count` equal stretches, as a share of
 * the loudest in the take, from 0 to 1.
 */
export const waveformBars = (samples: Float32Array, count: number): number[] => {
  const peak = peakOf(samples);
  const size = samples.length / count;
  return Array.from({ length: count }, (_, index) => {
    const stretch = samples.subarray(Math.floor(index * size), Math.floor((index + 1) * size));
    return peak === 0 ? 0 : peakOf(stretch) / peak;
  });
};

/** A microphone can sit off zero; centered, the fades and the scaling stay true. */
const withoutOffset = (samples: Float32Array): Float32Array => {
  let sum = 0;
  for (const sample of samples) sum += sample;
  const mean = samples.length === 0 ? 0 : sum / samples.length;
  return samples.map((sample) => sample - mean);
};

const peakOf = (samples: Float32Array): number => {
  let peak = 0;
  for (const sample of samples) peak = Math.max(peak, Math.abs(sample));
  return peak;
};

const blockPeaks = (samples: Float32Array, blockSize: number): number[] =>
  Array.from({ length: Math.ceil(samples.length / blockSize) }, (_, block) =>
    peakOf(samples.subarray(block * blockSize, (block + 1) * blockSize)),
  );

type EndSpec = { readonly from: number; readonly tail: number; readonly quietBlocks: number };

/** The block after the sound's last loud one, once the take has stayed quiet long enough. */
const endOfSound = (blocks: readonly number[], { from, tail, quietBlocks }: EndSpec): number => {
  let lastLoud = from;
  for (let block = from; block < blocks.length; block++) {
    if ((blocks[block] ?? 0) >= tail) lastLoud = block;
    else if (block - lastLoud >= quietBlocks) break;
  }
  return lastLoud + 1;
};

const fade = (sound: Float32Array, sampleRate: number): void => {
  const fadeIn = Math.min(sound.length, Math.round(FADE_IN_SECONDS * sampleRate));
  const fadeOut = Math.min(sound.length, Math.round(FADE_OUT_SECONDS * sampleRate));
  for (let index = 0; index < fadeIn; index++) {
    sound[index] = (sound[index] ?? 0) * (index / fadeIn);
  }
  for (let index = 0; index < fadeOut; index++) {
    const at = sound.length - 1 - index;
    sound[at] = (sound[at] ?? 0) * (index / fadeOut);
  }
};

const scale = (sound: Float32Array, gain: number): void => {
  for (let index = 0; index < sound.length; index++) {
    sound[index] = (sound[index] ?? 0) * gain;
  }
};
