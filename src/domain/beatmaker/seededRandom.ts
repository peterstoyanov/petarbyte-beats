/** Numbers from 0 up to, but not including, 1, as Math.random gives them. */
export type Random = () => number;

/** The largest seed, and one more than any number a seed can be. */
const SEED_SPAN = 2 ** 32;

/**
 * Numbers that look random but come from the seed alone (mulberry32), so a beat made from a seed
 * is the same beat every time: it can be kept as a seed and made again, and tested.
 */
export const seededRandom = (seed: number): Random => {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / SEED_SPAN;
  };
};

/** A new seed, from any source of random numbers. */
export const randomSeed = (random: Random): number => Math.floor(random() * SEED_SPAN);

/** A whole number from min to max, both included. */
export const randomInteger = (random: Random, min: number, max: number): number =>
  min + Math.floor(random() * (max - min + 1));

/** One of the items, each as likely as the others. */
export const pickOne = <Item>(random: Random, items: readonly [Item, ...Item[]]): Item =>
  items[Math.floor(random() * items.length)] ?? items[0];

/** One of the items, each as likely as its weight says; an item weighing 0 is never picked. */
export const pickWeighted = <Item>(
  random: Random,
  items: readonly [Item, ...Item[]],
  weightOf: (item: Item) => number,
): Item => {
  const weights = items.map((item) => Math.max(0, weightOf(item)));
  let left = random() * weights.reduce((sum, weight) => sum + weight, 0);
  for (const [index, item] of items.entries()) {
    left -= weights[index] ?? 0;
    if (left < 0) return item;
  }
  return items[0];
};
