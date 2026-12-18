import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from '@jest/globals';

/**
 * Google Play refuses a feature graphic that is not exactly 1024 x 500, or that has an alpha
 * channel: it must be a JPEG or a 24-bit PNG. The checked-in render is read as the store reads it.
 */
const FEATURE_GRAPHIC = join(
  __dirname,
  '..',
  '..',
  'fastlane/metadata/android/en-US/images/featureGraphic.png',
);
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
/** PNG colour type 2: red, green and blue, with no alpha and no palette. */
const TRUECOLOR = 2;

/** The image header, which a PNG must begin with, right after its signature. */
const headerOf = (png: Buffer) => ({
  chunk: png.toString('ascii', 12, 16),
  width: png.readUInt32BE(16),
  height: png.readUInt32BE(20),
  bitDepth: png.readUInt8(24),
  colorType: png.readUInt8(25),
});

describe('the Google Play feature graphic', () => {
  const png = readFileSync(FEATURE_GRAPHIC);

  it('is a PNG', () => {
    expect(png.subarray(0, 8).equals(PNG_SIGNATURE)).toBe(true);
    expect(headerOf(png).chunk).toBe('IHDR');
  });

  it('is exactly 1024 x 500, 24-bit, with no alpha', () => {
    expect(headerOf(png)).toEqual({
      chunk: 'IHDR',
      width: 1024,
      height: 500,
      bitDepth: 8,
      colorType: TRUECOLOR,
    });
  });
});
