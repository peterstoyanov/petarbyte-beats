import { describe, expect, it } from '@jest/globals';

import { THEME_IDS } from '@/domain/look/themeIds';
import { mixColors } from '@/theme/colorMix';
import { MONO_FONT_FAMILY, soundColorIn, themeWithId } from '@/theme/theme';
import { THEMES } from '@/theme/themeTokens';

/** The WCAG contrast of two #rrggbb colors. */
const contrastOf = (first: string, second: string): number => {
  const luminance = (color: string): number => {
    const [red = 0, green = 0, blue = 0] = [1, 3, 5]
      .map((at) => Number.parseInt(color.slice(at, at + 2), 16) / 255)
      .map((channel) =>
        channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
      );
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
  };
  const [lighter = 0, darker = 0] = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (lighter + 0.05) / (darker + 0.05);
};

/** Small text needs 4.5:1 to be read (WCAG AA). */
const READABLE = 4.5;

describe('the themes', () => {
  it("are the web studio's seven, PetarByte OS first", () => {
    expect(THEMES.map((tokens) => tokens.id)).toEqual(THEME_IDS);
    expect(THEMES[0].name).toBe('PetarByte OS');
  });

  it.each(THEME_IDS)('%s reads: every kind of text on its background, and the code', (id) => {
    const { colors, tokenColors } = themeWithId(id);
    for (const text of [colors.label, colors.secondaryLabel, colors.tertiaryLabel]) {
      expect(contrastOf(text, colors.background)).toBeGreaterThanOrEqual(READABLE);
    }
    expect(contrastOf(colors.onAccent, colors.accent)).toBeGreaterThanOrEqual(READABLE);
    // A see-through code background shows the theme's own.
    const codeBackground = colors.codeBackground.startsWith('#')
      ? colors.codeBackground
      : colors.background;
    expect(contrastOf(tokenColors.comment, codeBackground)).toBeGreaterThanOrEqual(READABLE);
  });

  it('sets the terminal themes in Share Tech Mono and the others in the system font', () => {
    expect(themeWithId('os').typography.body.fontFamily).toBe(MONO_FONT_FAMILY);
    expect(themeWithId('dos').codeFont).toBe(MONO_FONT_FAMILY);
    expect(themeWithId('modern').typography.body.fontFamily).toBeUndefined();
    expect(themeWithId('beige').codeFont).not.toBe(MONO_FONT_FAMILY);
  });

  it('gives each sound its group color in the theme, Plucked mixed as the web mixes it', () => {
    const os = themeWithId('os');
    expect(soundColorIn(os, 'kick808')).toBe('#ffc857');
    expect(os.soundGroupColors.Plucked).toBe('#b8e17b');
    expect(soundColorIn(themeWithId('amber'), 'piano')).toBe('#ffb000');
  });

  it('glows only in the themes the web lights', () => {
    expect(themeWithId('os').surfaces.glow).toEqual({
      boxShadow: '0 0 14px rgba(98, 255, 168, 0.45)',
    });
    expect(themeWithId('dos').surfaces.glow).toEqual({});
  });

  it('lets the sky show behind the screens only in the themes that have one', () => {
    expect(themeWithId('synth').colors.screen).toBe('transparent');
    expect(themeWithId('os').colors.screen).toBe(themeWithId('os').colors.background);
  });

  it.each(THEME_IDS)('%s tells a loud step from an empty one', (id) => {
    const { colors, tokens } = themeWithId(id);
    // A see-through cell shows the theme's background.
    const cell = tokens.cell.startsWith('#') ? tokens.cell : colors.background;
    expect(contrastOf(colors.loudStep, cell)).toBeGreaterThanOrEqual(3);
  });

  it('is made once for each theme', () => {
    expect(themeWithId('synth')).toBe(themeWithId('synth'));
  });
});

describe('mixColors', () => {
  it("mixes as the web's color-mix() does", () => {
    expect(mixColors('#ffffff', '#000000', 0.5)).toBe('#808080');
    expect(mixColors('#ff0000', '#0000ff', 1)).toBe('#ff0000');
  });

  it('mixes only #rrggbb colors', () => {
    expect(() => mixColors('red', '#000000', 0.5)).toThrow(/rrggbb/);
  });
});
