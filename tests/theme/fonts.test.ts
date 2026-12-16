import { describe, expect, it } from '@jest/globals';

import { THEME_IDS } from '@/domain/look/themeIds';
import { FONTS } from '@/theme/fonts';
import { themeWithId } from '@/theme/theme';

/** The monospaced fonts iOS and Android come with, which the app has no need to load. */
const SYSTEM_FONTS = ['Menlo', 'monospace'];

describe('FONTS', () => {
  it('loads every font a theme sets text or code in, so none falls back to the system font', () => {
    const families = THEME_IDS.flatMap((id) => {
      const theme = themeWithId(id);
      return [...Object.values(theme.typography).map((style) => style.fontFamily), theme.codeFont];
    });
    const bundled = families.filter(
      (family): family is string => family !== undefined && !SYSTEM_FONTS.includes(family),
    );

    expect(bundled.length).toBeGreaterThan(0);
    for (const family of bundled) expect(Object.keys(FONTS)).toContain(family);
  });
});
