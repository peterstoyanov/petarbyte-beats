import type { GameScore } from './game';

/** The best a theme has been played along in time: its stars and how accurate it was. */
export type PlayAlongBest = {
  readonly stars: number;
  readonly accuracy: number;
};

/** The best of each theme played along, by its id. */
export type PlayAlongBests = Readonly<Record<string, PlayAlongBest>>;

export const NO_BESTS: PlayAlongBests = {};

const MOST_STARS = 3;

const isBest = (value: unknown): value is PlayAlongBest => {
  if (typeof value !== 'object' || value === null) return false;
  if (!('stars' in value) || !('accuracy' in value)) return false;
  const { stars, accuracy } = value;
  return (
    typeof stars === 'number' &&
    Number.isInteger(stars) &&
    stars >= 0 &&
    stars <= MOST_STARS &&
    typeof accuracy === 'number' &&
    accuracy >= 0 &&
    accuracy <= 1
  );
};

/**
 * The bests kept in a file, read as JSON: those of themes that still exist and that read as a
 * best. Anything else is left out rather than trusted.
 */
export const bestsIn = (saved: unknown, themeIds: ReadonlySet<string>): PlayAlongBests => {
  if (typeof saved !== 'object' || saved === null) return NO_BESTS;
  return Object.fromEntries(
    Object.entries(saved).filter(([id, best]) => themeIds.has(id) && isBest(best)),
  );
};

/**
 * The bests with a game's score taken in, when it beats the theme's best; otherwise as they were.
 * A game with no note played is no best at all.
 */
export const withScore = (
  bests: PlayAlongBests,
  themeId: string,
  score: Pick<GameScore, 'stars' | 'accuracy'>,
): PlayAlongBests => {
  if (score.accuracy <= 0) return bests;
  const before = bests[themeId];
  const isBetter =
    before === undefined ||
    score.stars > before.stars ||
    (score.stars === before.stars && score.accuracy > before.accuracy);
  return isBetter
    ? { ...bests, [themeId]: { stars: score.stars, accuracy: score.accuracy } }
    : bests;
};
