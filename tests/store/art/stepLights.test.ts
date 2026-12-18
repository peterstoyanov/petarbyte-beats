import { describe, expect, it } from '@jest/globals';

import type { DrumStep } from '@/domain/song/types';

import type { Rgb } from '../../../store/art/src/color';
import type { KeyPlacement } from '../../../store/art/src/layout';
import { characterLight, underCapLight } from '../../../store/art/src/stepLights';
import { LOOP_SECONDS, STEP_SECONDS } from '../../../store/art/src/timeline';

const STEP = 6;
const OTHER_STEP = STEP + 3;
const keyOf = (value: DrumStep): KeyPlacement => ({ lane: 0, step: STEP, value, x: 0, z: 0 });
/** The moment the step is struck, and a moment before it comes round to be struck again. */
const STRUCK = STEP * STEP_SECONDS + 0.001;
const LONG_AFTER = STRUCK + LOOP_SECONDS - 0.01;

const unlit = (): Rgb => ({ r: 0, g: 0, b: 0 });
const character = (value: DrumStep, seconds: number, playing: number) =>
  characterLight(keyOf(value), seconds, playing, unlit());
const underCap = (value: DrumStep, seconds: number, playing: number) =>
  underCapLight(keyOf(value), seconds, playing, unlit());
const brightness = ({ r, g, b }: Rgb) => r + g + b;
const isWarm = ({ r, g }: Rgb) => r > g;

describe('the store art key lights', () => {
  it('keeps a rest dim and green, and turns it warm while its step plays', () => {
    const resting = character(0, LONG_AFTER, OTHER_STEP);
    expect(isWarm(resting)).toBe(false);
    expect(Math.max(resting.r, resting.g, resting.b)).toBeLessThan(1);
    expect(isWarm(character(0, STRUCK, STEP))).toBe(true);
  });

  it('glows a hit green, and a loud one brighter, long after they were struck', () => {
    const hit = character(1, LONG_AFTER, OTHER_STEP);
    const loud = character(2, LONG_AFTER, OTHER_STEP);
    expect(isWarm(hit)).toBe(false);
    expect(brightness(loud)).toBeGreaterThan(brightness(hit));
  });

  it('flashes a struck hit orange, bright enough to bloom, and fades it back', () => {
    const flash = character(1, STRUCK, STEP);
    expect(isWarm(flash)).toBe(true);
    expect(flash.r).toBeGreaterThan(1);
    const fading = character(1, STRUCK + 2 * STEP_SECONDS, OTHER_STEP);
    expect(brightness(fading)).toBeLessThan(brightness(flash));
  });

  it('leaves a rest dark under its cap, until its step plays', () => {
    expect(brightness(underCap(0, LONG_AFTER, OTHER_STEP))).toBe(0);
    expect(isWarm(underCap(0, STRUCK, STEP))).toBe(true);
  });

  it("lights a hit's cap faintly, and from below in orange when it is struck", () => {
    const resting = underCap(1, LONG_AFTER, OTHER_STEP);
    const struck = underCap(1, STRUCK, STEP);
    expect(brightness(resting)).toBeGreaterThan(0);
    expect(brightness(resting)).toBeLessThan(0.2);
    expect(isWarm(struck)).toBe(true);
    expect(brightness(struck)).toBeGreaterThan(10 * brightness(resting));
  });

  it('writes into the colour it is given, so a frame makes no new ones', () => {
    const into = unlit();
    expect(characterLight(keyOf(1), STRUCK, STEP, into)).toBe(into);
    expect(underCapLight(keyOf(1), STRUCK, STEP, into)).toBe(into);
  });
});
