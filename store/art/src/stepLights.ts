import { linearOf, type Rgb } from './color';
import type { KeyPlacement } from './layout';
import { PALETTE } from './palette';
import { glowAt } from './timeline';

/**
 * How bright a key's character is, in linear light where 1 is white. Above 1 it blooms: a hit
 * glows a little at rest, and a struck key flashes the playing orange as the studio lights it.
 */
const CHARACTER_LEVELS = {
  rest: 0.55,
  playingRest: 0.9,
  hit: 1.15,
  loudHit: 1.5,
  struck: 7,
} as const;

/**
 * How bright the light under a key's cap is: a hit's key is faintly green, every key of the step
 * playing is warm, and a struck key lights up orange through its cap.
 */
const UNDER_CAP_LEVELS = { hit: 0.05, playing: 0.22, struck: 1.6 } as const;

const REST = linearOf(PALETTE.rest, CHARACTER_LEVELS.rest);
const PLAYING_REST = linearOf(PALETTE.playing, CHARACTER_LEVELS.playingRest);
const HIT = linearOf(PALETTE.hit, CHARACTER_LEVELS.hit);
const LOUD_HIT = linearOf(PALETTE.loudHit, CHARACTER_LEVELS.loudHit);
const STRUCK = linearOf(PALETTE.playing, CHARACTER_LEVELS.struck);
const UNLIT: Readonly<Rgb> = { r: 0, g: 0, b: 0 };
const HIT_UNDER_CAP = linearOf(PALETTE.hit, UNDER_CAP_LEVELS.hit);
const PLAYING_UNDER_CAP = linearOf(PALETTE.playing, UNDER_CAP_LEVELS.playing);
const STRUCK_UNDER_CAP = linearOf(PALETTE.playing, UNDER_CAP_LEVELS.struck);

/**
 * Lights a key at a time, given the step playing. The light is written into the colour given and
 * that colour returned, so drawing a frame makes no new ones.
 */
type LightOfKey = <Into extends Rgb>(
  key: KeyPlacement,
  seconds: number,
  playing: number,
  into: Into,
) => Into;

const copy = <Into extends Rgb>(into: Into, from: Readonly<Rgb>): Into => {
  into.r = from.r;
  into.g = from.g;
  into.b = from.b;
  return into;
};

const add = <Into extends Rgb>(into: Into, light: Readonly<Rgb>): Into => {
  into.r += light.r;
  into.g += light.g;
  into.b += light.b;
  return into;
};

/** Moves a colour towards another by an amount, from 0, where it stays, to 1, where it arrives. */
const mix = <Into extends Rgb>(into: Into, towards: Readonly<Rgb>, amount: number): Into => {
  into.r += (towards.r - into.r) * amount;
  into.g += (towards.g - into.g) * amount;
  into.b += (towards.b - into.b) * amount;
  return into;
};

/**
 * A key's character: a rest is dim, and orange while its step plays; a hit glows green, a loud
 * one near white, and flashes the playing orange when struck, fading back over the next steps.
 */
export const characterLight: LightOfKey = (key, seconds, playing, into) => {
  if (key.value === 0) return copy(into, key.step === playing ? PLAYING_REST : REST);
  return mix(copy(into, key.value === 2 ? LOUD_HIT : HIT), STRUCK, glowAt(seconds, key.step));
};

/**
 * The light under a key's cap, as a translucent key is lit from below: dark for a rest, warm for
 * every key of the step playing, faintly green for a hit, and orange when it is struck.
 */
export const underCapLight: LightOfKey = (key, seconds, playing, into) => {
  copy(into, key.value === 0 ? UNLIT : HIT_UNDER_CAP);
  if (key.step === playing) add(into, PLAYING_UNDER_CAP);
  if (key.value === 0) return into;
  return mix(into, STRUCK_UNDER_CAP, glowAt(seconds, key.step));
};
