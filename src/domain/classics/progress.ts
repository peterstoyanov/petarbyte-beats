import { STARS_TO_OPEN_NEXT, type ClassicTheme, type Level } from './classics';

/** The four stars of a theme, one for each way to learn it, in the order they are earned. */
export const STARS = ['listen', 'play', 'read', 'code'] as const;

export type Star = (typeof STARS)[number];

/** The stars earned, by theme id. */
export type ClassicsProgress = Readonly<Record<string, readonly Star[]>>;

export const NO_PROGRESS: ClassicsProgress = {};

export const starsOf = (progress: ClassicsProgress, theme: ClassicTheme): readonly Star[] =>
  progress[theme.id] ?? [];

export const hasStar = (progress: ClassicsProgress, theme: ClassicTheme, star: Star): boolean =>
  starsOf(progress, theme).includes(star);

/** The progress with one more star, or the same progress when the star was earned before. */
export const withStar = (
  progress: ClassicsProgress,
  theme: ClassicTheme,
  star: Star,
): ClassicsProgress => {
  const stars = starsOf(progress, theme);
  if (stars.includes(star)) return progress;
  return { ...progress, [theme.id]: STARS.filter((each) => each === star || stars.includes(each)) };
};

export const starsInLevel = (progress: ClassicsProgress, level: Level): number =>
  level.themes.reduce((sum, theme) => sum + starsOf(progress, theme).length, 0);

export const totalStars = (progress: ClassicsProgress): number =>
  Object.values(progress).reduce((sum, stars) => sum + stars.length, 0);

/** Whether a level can be played: the first always, each other once the one before has its stars. */
export const isLevelOpen = (
  progress: ClassicsProgress,
  levels: readonly Level[],
  index: number,
): boolean => {
  if (index === 0) return true;
  const before = levels[index - 1];
  return before !== undefined && starsInLevel(progress, before) >= STARS_TO_OPEN_NEXT;
};

/**
 * The progress a saved file holds. Stars of themes the app no longer has, and anything that is not
 * a star, are left out, so an old or damaged file never breaks the list.
 */
export const progressIn = (saved: unknown, themeIds: ReadonlySet<string>): ClassicsProgress => {
  if (typeof saved !== 'object' || saved === null || Array.isArray(saved)) return NO_PROGRESS;
  const progress: Record<string, readonly Star[]> = {};
  for (const [id, stars] of Object.entries(saved)) {
    if (!themeIds.has(id) || !Array.isArray(stars)) continue;
    const values: readonly unknown[] = stars;
    const kept = STARS.filter((star) => values.includes(star));
    if (kept.length > 0) progress[id] = kept;
  }
  return progress;
};

/** The stars of both, as when stars earned while the file was read join those in it. */
export const mergedProgress = (
  saved: ClassicsProgress,
  shown: ClassicsProgress,
): ClassicsProgress => {
  const merged: Record<string, readonly Star[]> = {};
  for (const id of new Set([...Object.keys(saved), ...Object.keys(shown)])) {
    merged[id] = STARS.filter(
      (star) => saved[id]?.includes(star) === true || shown[id]?.includes(star) === true,
    );
  }
  return merged;
};
