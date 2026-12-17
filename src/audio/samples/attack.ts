/** How far into a recording its attack is looked for: well past any silence a decoder leaves. */
const LOOK_SECONDS = 0.25;
/** The sound starts where it first reaches this share of its loudest moment near the start. */
const ATTACK_SHARE = 0.05;
/** A moment before the attack is kept, so its very start is not cut. */
const LEAD_IN_SECONDS = 0.001;

/**
 * Where the sound of a decoded recording starts, in seconds. An MP3 starts with a few
 * milliseconds of silence, more on one platform's decoder than on another's, so the start is
 * read from the decoded sound itself, and a note played from it sounds on its step everywhere.
 */
export const attackSeconds = (samples: Float32Array, sampleRate: number): number => {
  const end = Math.min(samples.length, Math.round(LOOK_SECONDS * sampleRate));
  let peak = 0;
  for (let index = 0; index < end; index++) {
    peak = Math.max(peak, Math.abs(samples[index] ?? 0));
  }
  if (peak === 0) return 0;
  const threshold = peak * ATTACK_SHARE;
  for (let index = 0; index < end; index++) {
    if (Math.abs(samples[index] ?? 0) >= threshold) {
      return Math.max(0, index / sampleRate - LEAD_IN_SECONDS);
    }
  }
  return 0;
};
