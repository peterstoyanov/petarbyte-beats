/** A colour in linear light, where 1 is white and above it brighter still; a three.js Color is one. */
export type Rgb = { r: number; g: number; b: number };

const HEX_COLOR = /^#[0-9a-f]{6}$/i;
const MAX_BYTE = 255;

/**
 * One channel of an sRGB colour, from 0 to 1, as linear light: the curve the sRGB standard
 * defines, and the one three.js decodes an sRGB colour with.
 */
export const srgbToLinear = (value: number): number =>
  value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;

/** A '#rrggbb' colour as linear light, times a level: above 1 it is brighter than white. */
export const linearOf = (hex: string, level = 1): Readonly<Rgb> => {
  if (!HEX_COLOR.test(hex)) throw new Error(`${hex} is not a #rrggbb colour.`);
  const channel = (index: number) =>
    srgbToLinear(parseInt(hex.slice(1 + 2 * index, 3 + 2 * index), 16) / MAX_BYTE) * level;
  return { r: channel(0), g: channel(1), b: channel(2) };
};
