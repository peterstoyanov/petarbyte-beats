import { describe, expect, it } from '@jest/globals';

import { linearOf, srgbToLinear } from '../../../store/art/src/color';
import { PALETTE } from '../../../store/art/src/palette';

describe('the store art colours', () => {
  it('decodes sRGB to linear light along the standard curve', () => {
    expect(srgbToLinear(0)).toBe(0);
    expect(srgbToLinear(1)).toBeCloseTo(1);
    expect(srgbToLinear(0.04045)).toBeCloseTo(0.04045 / 12.92);
    // Half the light is about 188 of 255 in sRGB, not 128.
    expect(srgbToLinear(188 / 255)).toBeCloseTo(0.5, 2);
  });

  it('reads a #rrggbb colour as linear light, times its level', () => {
    expect(linearOf('#ffffff')).toEqual({ r: 1, g: 1, b: 1 });
    expect(linearOf('#FF0000', 3)).toEqual({ r: 3, g: 0, b: 0 });
    expect(linearOf('#bcbcbc').g).toBeCloseTo(0.5, 2);
  });

  it('refuses anything that is not #rrggbb, rather than drawing black', () => {
    expect(() => linearOf('#fff')).toThrow('#rrggbb');
    expect(() => linearOf('rebeccapurple')).toThrow('#rrggbb');
  });

  it('can read every colour of the palette', () => {
    Object.values(PALETTE).forEach((hex) => {
      expect(() => linearOf(hex)).not.toThrow();
    });
  });
});
