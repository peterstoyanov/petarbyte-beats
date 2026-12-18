import { describe, expect, it } from '@jest/globals';

import { CLIPS } from '../../../../store/art/src/video/clips';
import { barSeconds, FILM_SECONDS, planFilm, shotAt } from '../../../../store/art/src/video/film';
import { loadFilmSongs } from '../../../../store/art/src/video/filmSongs';

const songs = loadFilmSongs();
const film = planFilm(songs);

/** How many of its song's bars have passed at a time in the film. */
const barsInto = (time: number) => {
  const part = [...film.songs].reverse().find((candidate) => candidate.start <= time);
  if (part === undefined) throw new Error(`No song plays at ${time} s.`);
  return (time - part.start) / barSeconds(songs[part.song]);
};

describe('planFilm', () => {
  it('runs its shots end to end, from the first frame to the last', () => {
    expect(film.seconds).toBe(FILM_SECONDS);
    expect(film.shots[0]?.start).toBe(0);
    expect(film.shots.at(-1)?.end).toBe(FILM_SECONDS);
    film.shots.slice(1).forEach((shot, index) => {
      expect(shot.start).toBe(film.shots[index]?.end);
    });
  });

  it('cuts only on downbeats', () => {
    film.shots.forEach((shot) => {
      const bars = barsInto(shot.start);
      expect(bars).toBeCloseTo(Math.round(bars), 9);
    });
  });

  it('picks each song up where the last shot of it left it', () => {
    film.shots.forEach((shot) => {
      const part = film.songs.find((candidate) => candidate.song === shot.song);
      expect(shot.songFrom).toBeCloseTo(shot.start - (part?.start ?? NaN), 9);
    });
  });

  it("plays the first screen's beat, then the library's song to its final downbeat", () => {
    expect(film.songs).toEqual([
      { song: 'overture', start: 0, bars: 4, endsOnDownbeat: false },
      { song: 'boom-bap', start: 10, bars: 6, endsOnDownbeat: true },
    ]);
    expect(barsInto(film.finalDownbeat)).toBeCloseTo(6, 9);
    expect(FILM_SECONDS - film.finalDownbeat).toBeGreaterThanOrEqual(2);
  });

  it('shows each recording while the song it plays is playing', () => {
    film.shots.forEach((shot) => {
      if (shot.picture.kind === 'phone') expect(CLIPS[shot.picture.clip].song).toBe(shot.song);
    });
  });

  it('shows the app within ten seconds and for four fifths of the film, as Google Play asks', () => {
    const phoneShots = film.shots.filter((shot) => shot.picture.kind === 'phone');
    const onPhone = phoneShots.reduce((sum, shot) => sum + shot.end - shot.start, 0);

    expect(phoneShots[0]?.start).toBeLessThan(10);
    expect(onPhone / film.seconds).toBeGreaterThanOrEqual(0.8);
    expect(film.seconds).toBeLessThanOrEqual(30);
  });

  it('closes on the final downbeat', () => {
    expect(film.shots.at(-1)?.start).toBe(film.finalDownbeat);
  });

  it('plays the sequencer only to the beat it is built from, and opens and closes on it', () => {
    film.shots.forEach((shot) => {
      if (shot.picture.kind === 'sequencer' && shot.picture.plays)
        expect(shot.song).toBe('overture');
    });
    expect(film.shots[0]?.picture.kind).toBe('sequencer');
    expect(film.shots.at(-1)?.picture.kind).toBe('sequencer');
  });
});

describe('shotAt', () => {
  it('gives the shot on screen, the next one from its first frame, and the last after the end', () => {
    const [first, second] = film.shots;

    expect(shotAt(film, 0)).toBe(first);
    expect(shotAt(film, first?.end ?? NaN)).toBe(second);
    expect(shotAt(film, FILM_SECONDS + 1)).toBe(film.shots.at(-1));
  });
});
