import type { SampleLoop } from './sampleTypes';

/**
 * Every orchestra recording was cut to the same shape: its bow or breath settles by half a second,
 * and the stretch from there to 1.3 seconds is crossfaded into itself, so a held note sustains as
 * long as the key is down.
 */
export const SUSTAIN_LOOP: SampleLoop = { start: 0.5, end: 1.3 };

/** The recordings were evened out to one loudness; this sets it against the other instruments. */
export const ORCHESTRA_LEVEL = 0.55;

/** A bowed or blown note stops soon after the player does, so little of the release rings on. */
export const ORCHESTRA_RELEASE_SHARE = 0.5;
