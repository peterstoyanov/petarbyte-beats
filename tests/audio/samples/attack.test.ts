import { describe, expect, it } from '@jest/globals';

import { attackSeconds } from '@/audio/samples/attack';

const RATE = 1000;

/** Silence for the given number of samples, then a sound that fades. */
const recording = (silent: number, sound = [0.2, 1, 0.6, 0.3]) =>
  Float32Array.from([...Array.from({ length: silent }, () => 0), ...sound]);

describe('attackSeconds', () => {
  it('finds where the sound starts after the silence a decoder leaves, a moment early', () => {
    // 27 ms of silence, then the sound: it starts 1 ms before.
    expect(attackSeconds(recording(27), RATE)).toBeCloseTo(0.026);
  });

  it('ignores a whisper of noise before the sound', () => {
    const noisy = recording(30);
    noisy[5] = 0.01;
    expect(attackSeconds(noisy, RATE)).toBeCloseTo(0.029);
  });

  it('starts at once a recording that starts with its sound, or that is silent', () => {
    expect(attackSeconds(recording(0), RATE)).toBe(0);
    expect(attackSeconds(new Float32Array(100), RATE)).toBe(0);
  });
});
