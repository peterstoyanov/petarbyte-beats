import { FADE_OUT_SECONDS, type Film, type Shot } from './film';

/**
 * How words arrive: as the app's own Rise (src/ui/Rise.tsx) moves them, fading in as they settle
 * into place along the same curve, in the same time. On a film the parts come further apart than
 * on a screen, so each line reads as it lands.
 */
export const RISE = {
  seconds: 0.46,
  staggerSeconds: 0.11,
  /** In pixels of the 1080p frame: a settle, not a slide. */
  distance: 24,
  /** The app's curve: fast at first and long in the landing, as a critically damped spring. */
  curve: [0.2, 0.8, 0.2, 1],
} as const;
/** Words rise this long after their shot starts, so the cut lands first. */
const DELAY_SECONDS = 0.15;
/** Words that change at the next cut fade out over this long before it. */
const LEAVE_SECONDS = 0.25;

export type CaptionRole = 'kicker' | 'headline' | 'footnote';

/** A line of words as it is at a moment. */
export type CaptionLine = {
  readonly role: CaptionRole;
  readonly text: string;
  /** Its place among the lines, from the top. */
  readonly row: number;
  readonly opacity: number;
  /** How far below its place it is, in pixels of the 1080p frame. */
  readonly drop: number;
};

/**
 * The words on screen at a moment. A line that stays the same across a cut stays put; one that
 * changes fades out before the cut and the new one rises in after it.
 */
export const captionAt = (film: Film, time: number): CaptionLine[] => {
  const index = film.shots.findIndex((shot) => time < shot.end);
  const shotIndex = index === -1 ? film.shots.length - 1 : index;
  const shot = film.shots[shotIndex];
  if (shot === undefined) return [];
  return linesOf(shot).flatMap((text, row) => {
    if (text === undefined) return [];
    const since = firstShotWith(film.shots, shotIndex, row);
    const until = lastShotWith(film.shots, shotIndex, row);
    const rise = riseAt(time - since.start - DELAY_SECONDS, row);
    const isLast = until === film.shots.at(-1);
    const leaving = isLast ? 1 : clamp((until.end - time) / LEAVE_SECONDS);
    return [
      { role: ROLES[row] ?? 'footnote', text, row, ...rise, opacity: rise.opacity * leaving },
    ];
  });
};

/** What each line of a caption is, from the top. */
const ROLES: readonly CaptionRole[] = ['kicker', 'headline', 'headline', 'footnote'];

const linesOf = (shot: Shot): readonly (string | undefined)[] => [
  shot.caption.kicker,
  ...shot.caption.headline,
  shot.caption.footnote,
];

/** How a line is risen, at a time since its rise began, by its place among the lines. */
export const riseAt = (seconds: number, order: number): { opacity: number; drop: number } => {
  const progress = settle(clamp((seconds - order * RISE.staggerSeconds) / RISE.seconds));
  return { opacity: progress, drop: (1 - progress) * RISE.distance };
};

/** How much of the picture and the sound is left as the film fades out at its end. */
export const fadeOutAt = (film: Film, time: number): number =>
  clamp((film.seconds - time) / FADE_OUT_SECONDS);

/** The first of the shots in a row that show the same text on a line as this one. */
const firstShotWith = (shots: readonly Shot[], index: number, row: number): Shot => {
  let first = index;
  while (first > 0 && lineOf(shots[first - 1], row) === lineOf(shots[index], row)) first--;
  return shots[first] ?? shots[index] ?? fail();
};

/** The last of the shots in a row that show the same text on a line as this one. */
const lastShotWith = (shots: readonly Shot[], index: number, row: number): Shot => {
  let last = index;
  while (last < shots.length - 1 && lineOf(shots[last + 1], row) === lineOf(shots[index], row)) {
    last++;
  }
  return shots[last] ?? fail();
};

const lineOf = (shot: Shot | undefined, row: number): string | undefined =>
  shot === undefined ? undefined : linesOf(shot)[row];

const fail = (): never => {
  throw new Error('A shot was looked for outside the film.');
};

/**
 * The app's Rise curve, cubic-bezier(0.2, 0.8, 0.2, 1), at a point of the way through, as CSS
 * draws it: the curve's x is found for the point, by halving, and its y is how far it has come.
 */
export const settle = (progress: number): number => {
  if (progress <= 0) return 0;
  if (progress >= 1) return 1;
  const [x1, y1, x2, y2] = RISE.curve;
  const along = (t: number, first: number, second: number) =>
    3 * (1 - t) ** 2 * t * first + 3 * (1 - t) * t ** 2 * second + t ** 3;
  let low = 0;
  let high = 1;
  for (let halving = 0; halving < 40; halving++) {
    const middle = (low + high) / 2;
    if (along(middle, x1, x2) < progress) low = middle;
    else high = middle;
  }
  return along((low + high) / 2, y1, y2);
};

const clamp = (value: number): number => Math.min(1, Math.max(0, value));
