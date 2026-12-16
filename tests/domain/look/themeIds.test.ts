import { describe, expect, it } from '@jest/globals';

import { DEFAULT_THEME_ID, isThemeId, THEME_IDS } from '@/domain/look/themeIds';

describe('isThemeId', () => {
  it('knows every theme the web studio remembers', () => {
    expect(THEME_IDS.every(isThemeId)).toBe(true);
  });

  it('turns down text that names no theme', () => {
    expect(isThemeId('vaporwave')).toBe(false);
    expect(isThemeId('')).toBe(false);
    expect(isThemeId('OS')).toBe(false);
  });

  it('starts from a theme it knows', () => {
    expect(isThemeId(DEFAULT_THEME_ID)).toBe(true);
  });
});
