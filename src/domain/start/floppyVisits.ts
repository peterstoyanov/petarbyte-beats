/** The visit to the start screen Floppy first drops by on: not the first, which has enough to say. */
const FIRST_FLOPPY_VISIT = 2;
/** He comes back every few visits after that: often enough to be missed, rarely enough to be welcome. */
const VISITS_BETWEEN = 3;

/**
 * Which of his tips Floppy brings on a visit to the start screen, counted from 1, or undefined when
 * he stays away. He brings them in turn, and starts again after the last.
 */
export const floppyTipOn = (visit: number, tipCount: number): number | undefined => {
  const since = visit - FIRST_FLOPPY_VISIT;
  if (tipCount <= 0 || since < 0 || since % VISITS_BETWEEN !== 0) return undefined;
  return (since / VISITS_BETWEEN) % tipCount;
};
