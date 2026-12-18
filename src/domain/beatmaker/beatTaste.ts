import { GENRE_IDS, GENRES, isGenreId, type GenreId } from '@/domain/composer/genres';
import { pickWeighted, randomSeed, type Random } from '@/domain/random/seededRandom';

import { beatFingerprint, planBeat, type BeatPlan, type BeatRecipe } from './makeBeat';

/** A beat as the taste remembers it: its style, and what it plays. */
type Remembered = {
  readonly style: GenreId;
  readonly fingerprint: string;
};

/**
 * What the person thinks of the beats made for them, kept on the phone: the beats they liked, to
 * make more like them, the ones they asked not to hear again, and the ones heard last, so the next
 * beat is not one of them.
 */
export type BeatTaste = {
  /** Newest first. */
  readonly liked: readonly BeatRecipe[];
  readonly skipped: readonly Remembered[];
  readonly recent: readonly Remembered[];
};

export const NO_TASTE: BeatTaste = { liked: [], skipped: [], recent: [] };

/** How many of each the taste keeps; the oldest go first. */
const MAX_LIKED = 50;
const MAX_SKIPPED = 300;
const MAX_RECENT = 40;

/** Every style starts as likely as the others. */
const BASE_WEIGHT = 1;
/** Each beat liked in a style makes it this much more likely... */
const LIKED_WEIGHT = 0.5;
/** ...up to this much in all, so one style never pushes the others out. */
const MAX_LIKED_WEIGHT = 3;
/** Each beat liked in a style makes the others of its family, such as hip hop, a little likelier... */
const FAMILY_LIKED_WEIGHT = 0.2;
/** ...up to this much. */
const MAX_FAMILY_WEIGHT = 1;
/** Each beat skipped in a style makes it this much less likely... */
const SKIPPED_WEIGHT = 0.15;
/** ...down to this, so a style once skipped a lot can still come back. */
const MIN_WEIGHT = 0.2;
/** The style of the beat just heard is this much less likely next, so styles take turns. */
const SAME_STYLE_FACTOR = 0.4;
/** How many seeds to try for a beat that is neither skipped nor heard of late. */
const MAX_TRIES = 24;

/**
 * The recipe of the next beat to make: a style picked by how the person feels about each, and a
 * seed that makes a beat they have not skipped or heard of late.
 */
export const nextRecipe = (taste: BeatTaste, random: Random): BeatRecipe => {
  const style = pickWeighted(random, GENRE_IDS, (id) => styleWeight(taste, id));
  const avoided = new Set([...taste.skipped, ...taste.recent].map((beat) => beat.fingerprint));
  let recipe: BeatRecipe = { style, seed: randomSeed(random) };
  for (
    let tries = 1;
    tries < MAX_TRIES && avoided.has(beatFingerprint(planBeat(recipe)));
    tries++
  ) {
    recipe = { style, seed: randomSeed(random) };
  }
  return recipe;
};

/** The taste once the beat has been heard. */
export const heard = (taste: BeatTaste, plan: BeatPlan): BeatTaste => ({
  ...taste,
  recent: [rememberedOf(plan), ...taste.recent].slice(0, MAX_RECENT),
});

/** The taste once the person has asked not to hear the beat again. */
export const skipped = (taste: BeatTaste, plan: BeatPlan): BeatTaste => ({
  ...taste,
  liked: taste.liked.filter((recipe) => !isSameRecipe(recipe, plan.recipe)),
  skipped: [rememberedOf(plan), ...taste.skipped].slice(0, MAX_SKIPPED),
});

/** The taste once the person has liked the beat, or taken the like back. */
export const withLike = (taste: BeatTaste, recipe: BeatRecipe, isLiked: boolean): BeatTaste => {
  const others = taste.liked.filter((liked) => !isSameRecipe(liked, recipe));
  return { ...taste, liked: isLiked ? [recipe, ...others].slice(0, MAX_LIKED) : others };
};

export const isLikedIn = (taste: BeatTaste, recipe: BeatRecipe): boolean =>
  taste.liked.some((liked) => isSameRecipe(liked, recipe));

/** How likely a style is to come next, against the others. */
export const styleWeight = (taste: BeatTaste, style: GenreId): number => {
  const { family } = GENRES[style];
  const likes = taste.liked.filter((recipe) => recipe.style === style).length;
  const familyLikes = taste.liked.filter(
    (recipe) => recipe.style !== style && GENRES[recipe.style].family === family,
  ).length;
  const skips = taste.skipped.filter((beat) => beat.style === style).length;
  const weight = Math.max(
    MIN_WEIGHT,
    BASE_WEIGHT +
      Math.min(MAX_LIKED_WEIGHT, likes * LIKED_WEIGHT) +
      Math.min(MAX_FAMILY_WEIGHT, familyLikes * FAMILY_LIKED_WEIGHT) -
      skips * SKIPPED_WEIGHT,
  );
  return style === taste.recent[0]?.style ? weight * SAME_STYLE_FACTOR : weight;
};

/**
 * The taste a saved file holds. The file is on the phone and anyone with the phone could edit it,
 * so whatever in it is not a taste is left out, and a file that does not read is no taste at all.
 */
export const tasteFrom = (saved: unknown): BeatTaste => {
  if (!isObject(saved)) return NO_TASTE;
  return {
    liked: listOf(saved.liked, recipeFrom).slice(0, MAX_LIKED),
    skipped: listOf(saved.skipped, rememberedFrom).slice(0, MAX_SKIPPED),
    recent: listOf(saved.recent, rememberedFrom).slice(0, MAX_RECENT),
  };
};

const rememberedOf = (plan: BeatPlan): Remembered => ({
  style: plan.recipe.style,
  fingerprint: beatFingerprint(plan),
});

const isSameRecipe = (one: BeatRecipe, other: BeatRecipe): boolean =>
  one.style === other.style && one.seed === other.seed;

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const listOf = <Item>(value: unknown, itemFrom: (item: unknown) => Item | undefined): Item[] =>
  Array.isArray(value) ? value.flatMap((item: unknown) => itemFrom(item) ?? []) : [];

/** Styles the beat maker once had under other names, as the genres they are now. */
const RENAMED_STYLES: Readonly<Record<string, GenreId>> = { dembow: 'reggaeton' };

/** A style as saved: a genre, or a style from before the genres that one of them took over. */
const styleFrom = (value: unknown): GenreId | undefined => {
  if (isGenreId(value)) return value;
  return typeof value === 'string' && Object.hasOwn(RENAMED_STYLES, value)
    ? RENAMED_STYLES[value]
    : undefined;
};

const recipeFrom = (value: unknown): BeatRecipe | undefined => {
  if (!isObject(value)) return undefined;
  const style = styleFrom(value.style);
  const { seed } = value;
  return style !== undefined && typeof seed === 'number' && Number.isInteger(seed) && seed >= 0
    ? { style, seed }
    : undefined;
};

const rememberedFrom = (value: unknown): Remembered | undefined => {
  if (!isObject(value)) return undefined;
  const style = styleFrom(value.style);
  const { fingerprint } = value;
  return style !== undefined && typeof fingerprint === 'string'
    ? { style, fingerprint }
    : undefined;
};
