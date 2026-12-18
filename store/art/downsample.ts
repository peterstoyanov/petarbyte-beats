import { srgbToLinear } from './src/color.ts';

/**
 * An image as bytes, row by row: four channels (RGBA) as a browser draws it, or three (RGB), what
 * a store asks for when it says "no alpha".
 */
export type Pixels = {
  readonly width: number;
  readonly height: number;
  readonly data: Uint8Array;
};

const CHANNELS_IN = 4;
const CHANNELS_OUT = 3;
const MAX_BYTE = 255;

/** sRGB bytes as linear light, looked up rather than worked out for every pixel. */
const LINEAR = Float64Array.from({ length: MAX_BYTE + 1 }, (_, byte) =>
  srgbToLinear(byte / MAX_BYTE),
);

const toSrgbByte = (linear: number, dither: number): number => {
  const value = linear <= 0.0031308 ? linear * 12.92 : 1.055 * linear ** (1 / 2.4) - 0.055;
  return Math.min(MAX_BYTE, Math.max(0, Math.round(value * MAX_BYTE + dither)));
};

/**
 * A 4 x 4 ordered dither, in fractions of one level, centred on 0. Spread over a dark gradient it
 * keeps 8-bit bands from showing, and being fixed it gives the same bytes on every render.
 */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(
  (rank) => (rank + 0.5) / 16 - 0.5,
);
const BAYER_SIZE = 4;

/**
 * Halves an image drawn at twice the size, each pixel the average of the four it covers. The
 * average is taken in linear light, as light adds up, so edges and thin lines keep their weight
 * rather than going dark. It takes RGBA and gives RGB: the alpha is dropped.
 */
export const downsampleByTwo = ({ width, height, data }: Pixels): Pixels => {
  if (width % 2 !== 0 || height % 2 !== 0) {
    throw new Error(`Only an even size halves exactly, not ${width} x ${height}.`);
  }
  if (data.length !== width * height * CHANNELS_IN) {
    throw new Error(`${width} x ${height} RGBA takes ${width * height * CHANNELS_IN} bytes.`);
  }
  const outWidth = width / 2;
  const outHeight = height / 2;
  const out = new Uint8Array(outWidth * outHeight * CHANNELS_OUT);
  const linearAt = (x: number, y: number, channel: number): number =>
    LINEAR[data[(y * width + x) * CHANNELS_IN + channel] ?? 0] ?? 0;

  for (let y = 0; y < outHeight; y += 1) {
    for (let x = 0; x < outWidth; x += 1) {
      const dither = BAYER[(y % BAYER_SIZE) * BAYER_SIZE + (x % BAYER_SIZE)] ?? 0;
      for (let channel = 0; channel < CHANNELS_OUT; channel += 1) {
        const sum =
          linearAt(2 * x, 2 * y, channel) +
          linearAt(2 * x + 1, 2 * y, channel) +
          linearAt(2 * x, 2 * y + 1, channel) +
          linearAt(2 * x + 1, 2 * y + 1, channel);
        out[(y * outWidth + x) * CHANNELS_OUT + channel] = toSrgbByte(sum / 4, dither);
      }
    }
  }
  return { width: outWidth, height: outHeight, data: out };
};
