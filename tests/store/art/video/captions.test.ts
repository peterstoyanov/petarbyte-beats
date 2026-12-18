import { describe, expect, it } from '@jest/globals';

import {
  captionAt,
  fadeOutAt,
  RISE,
  riseAt,
  settle,
} from '../../../../store/art/src/video/captions';
import { FADE_OUT_SECONDS, planFilm } from '../../../../store/art/src/video/film';
import { loadFilmSongs } from '../../../../store/art/src/video/filmSongs';

const film = planFilm(loadFilmSongs());
/** Long enough after a cut for every line to have risen. */
const RISEN = 1.2;

const lineOf = (time: number, role: string, row?: number) =>
  captionAt(film, time).find(
    (line) => line.role === role && (row === undefined || line.row === row),
  );

describe('settle', () => {
  it('starts and ends where the curve does, fast at first and long in the landing', () => {
    expect(settle(0)).toBeCloseTo(0, 6);
    expect(settle(1)).toBeCloseTo(1, 6);
    expect(settle(0.25)).toBeGreaterThan(0.6);
    const points = Array.from({ length: 21 }, (_, index) => settle(index / 20));
    points.slice(1).forEach((point, index) => {
      expect(point).toBeGreaterThanOrEqual(points[index] ?? Infinity);
    });
  });
});

describe('riseAt', () => {
  it('is hidden below its place before it rises, and in place once it has', () => {
    expect(riseAt(-0.1, 0)).toEqual({ opacity: 0, drop: RISE.distance });
    expect(riseAt(RISE.seconds, 0).opacity).toBeCloseTo(1, 6);
    expect(riseAt(RISE.seconds, 0).drop).toBeCloseTo(0, 6);
  });

  it('starts each line a beat after the one above it', () => {
    expect(riseAt(RISE.staggerSeconds, 1).opacity).toBeCloseTo(0, 6);
    expect(riseAt(RISE.staggerSeconds + RISE.seconds, 1).opacity).toBeCloseTo(1, 6);
  });
});

describe('captionAt', () => {
  const [opening, firstScreenOpening, firstScreen, , csharp, python] = film.shots;
  const closing = film.shots.at(-1);
  if (
    opening === undefined ||
    firstScreenOpening === undefined ||
    firstScreen === undefined ||
    csharp === undefined ||
    python === undefined ||
    closing === undefined
  ) {
    throw new Error('The film is shorter than its storyboard.');
  }

  it("shows each shot's words once they have risen", () => {
    const lines = captionAt(film, firstScreen.start + RISEN);

    expect(lines.map((line) => line.text)).toEqual([
      firstScreen.caption.kicker,
      ...firstScreen.caption.headline,
    ]);
    lines.forEach((line) => expect(line.opacity).toBeCloseTo(1, 6));
  });

  it('keeps words that stay the same across a cut where they are', () => {
    expect(firstScreenOpening.caption).toBe(opening.caption);
    expect(lineOf(opening.end, 'headline', 1)?.opacity).toBeCloseTo(1, 6);
    expect(lineOf(opening.end, 'headline', 1)?.drop).toBeCloseTo(0, 6);
  });

  it('lets the words go before a cut that changes them, and raises the new ones after it', () => {
    expect(lineOf(firstScreenOpening.end - 0.01, 'headline', 1)?.opacity).toBeLessThan(0.1);
    expect(lineOf(firstScreen.start, 'headline', 1)?.opacity).toBe(0);
  });

  it('keeps the headline still across cuts that change only the language', () => {
    expect(lineOf(python.start, 'headline', 1)?.opacity).toBeCloseTo(1, 6);
    expect(lineOf(python.start, 'kicker')?.opacity).toBe(0);
    expect(lineOf(csharp.end - 0.01, 'kicker')?.opacity).toBeLessThan(0.1);
  });

  it('sets the footnote in last, under the closing words, from the final downbeat', () => {
    expect(closing.start).toBe(film.finalDownbeat);
    expect(lineOf(film.finalDownbeat - 0.01, 'footnote')).toBeUndefined();
    const justAfter = film.finalDownbeat + RISE.seconds;
    expect(lineOf(justAfter, 'footnote')?.opacity ?? 1).toBeLessThan(
      lineOf(justAfter, 'headline', 2)?.opacity ?? 0,
    );
    expect(lineOf(film.finalDownbeat + RISEN, 'footnote')).toMatchObject({
      text: closing.caption.footnote,
      row: 3,
      opacity: 1,
    });
  });

  it('keeps the closing words to the end', () => {
    expect(lineOf(film.seconds, 'headline', 1)?.opacity).toBeCloseTo(1, 6);
  });
});

describe('fadeOutAt', () => {
  it('leaves the film whole until its last moment, then fades it to nothing', () => {
    expect(fadeOutAt(film, film.seconds - FADE_OUT_SECONDS - 0.01)).toBe(1);
    expect(fadeOutAt(film, film.seconds - FADE_OUT_SECONDS / 2)).toBeCloseTo(0.5, 6);
    expect(fadeOutAt(film, film.seconds)).toBe(0);
  });
});
