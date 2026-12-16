/** The web studio's themes, by the ids it remembers them under. */
export const THEME_IDS = ['os', 'amber', 'dos', 'beige', 'synth', 'coast', 'modern'] as const;

export type ThemeId = (typeof THEME_IDS)[number];

export const DEFAULT_THEME_ID: ThemeId = 'os';

export const isThemeId = (text: string): text is ThemeId => THEME_IDS.some((id) => id === text);
