import { describe, expect, it } from '@jest/globals';

import { downsampleByTwo, type Pixels } from '../../../store/art/downsample';

/** An RGBA image where every pixel is the colour the function gives for its place. */
const image = (
  width: number,
  height: number,
  colorAt: (x: number, y: number) => readonly [number, number, number],
): Pixels => {
  const data = new Uint8Array(width * height * 4);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      data.set([...colorAt(x, y), 255], (y * width + x) * 4);
    }
  }
  return { width, height, data };
};

describe('halving the drawn store art', () => {
  it('halves each side and drops the alpha, giving three bytes a pixel', () => {
    const halved = downsampleByTwo(image(8, 6, () => [10, 20, 30]));
    expect(halved.width).toBe(4);
    expect(halved.height).toBe(3);
    expect(halved.data).toHaveLength(4 * 3 * 3);
  });

  it('keeps a flat colour as it is, the dither moving no byte by more than one', () => {
    const halved = downsampleByTwo(image(8, 8, () => [11, 110, 69]));
    for (let index = 0; index < halved.data.length; index += 3) {
      expect(Math.abs((halved.data[index] ?? 0) - 11)).toBeLessThanOrEqual(1);
      expect(Math.abs((halved.data[index + 1] ?? 0) - 110)).toBeLessThanOrEqual(1);
      expect(Math.abs((halved.data[index + 2] ?? 0) - 69)).toBeLessThanOrEqual(1);
    }
  });

  it('averages in linear light, so fine black and white comes out a true half grey', () => {
    // Averaging the bytes would give 128, visibly too dark; half the light is sRGB 188.
    const checker = image(8, 8, (x, y) => ((x + y) % 2 === 0 ? [255, 255, 255] : [0, 0, 0]));
    const halved = downsampleByTwo(checker);
    halved.data.forEach((byte) => {
      expect(Math.abs(byte - 188)).toBeLessThanOrEqual(1);
    });
  });

  it('gives the same bytes every time, so a render can be checked in', () => {
    const gradient = image(16, 8, (x) => [x * 16, x * 8, 255 - x * 16]);
    expect(downsampleByTwo(gradient).data).toEqual(downsampleByTwo(gradient).data);
  });

  it('refuses a size that does not halve exactly, or bytes that are not that size', () => {
    expect(() => downsampleByTwo(image(7, 6, () => [0, 0, 0]))).toThrow('even size');
    expect(() => downsampleByTwo({ width: 4, height: 4, data: new Uint8Array(4) })).toThrow(
      'RGBA takes 64 bytes',
    );
  });
});
