import { describe, expect, it } from '@jest/globals';

import { renderPlan } from '@/domain/export/renderPlan';
import { stepSeconds } from '@/domain/song/timing';

import { planFilm } from '../../../../store/art/src/video/film';
import {
  arrangedForFilm,
  loadFilmSongs,
  stepTimingOf,
} from '../../../../store/art/src/video/filmSongs';

const songs = loadFilmSongs();
const film = planFilm(songs);
const [overturePart, libraryPart] = film.songs;

describe('loadFilmSongs', () => {
  it("opens the first screen's beat and the library's boom bap, as the app does", () => {
    expect(songs.overture.bpm).toBe(96);
    expect(songs['boom-bap'].bpm).toBe(88);
    expect(songs['boom-bap'].swing).toBeGreaterThan(0);
  });
});

describe('stepTimingOf', () => {
  it('gives the steps of a swung two-bar beat', () => {
    const song = songs['boom-bap'];

    expect(stepTimingOf(song)).toEqual({
      stepSeconds: stepSeconds(88),
      swingSeconds: (song.swing / 100) * stepSeconds(88) * 0.5,
      loopSteps: 32,
    });
  });

  it('gives a straight beat no swing', () => {
    expect(stepTimingOf(songs.overture)).toEqual({
      stepSeconds: stepSeconds(96),
      swingSeconds: 0,
      loopSteps: 16,
    });
  });
});

describe('arrangedForFilm', () => {
  it('plays a beat round as often as its part of the film needs', () => {
    if (overturePart === undefined) throw new Error('The film plays no songs.');

    const arranged = arrangedForFilm(songs.overture, overturePart);

    expect(arranged.arrangement).toHaveLength(4);
    expect(renderPlan(arranged).steps).toHaveLength(4 * 16);
  });

  it('ends the last song on its first step alone, its notes left to ring', () => {
    if (libraryPart === undefined) throw new Error('The film plays one song.');
    const song = songs['boom-bap'];

    const arranged = arrangedForFilm(song, libraryPart);
    const ending = arranged.patterns[1];

    expect(arranged.arrangement).toHaveLength(4);
    expect(renderPlan(arranged).steps).toHaveLength(3 * 32 + 16);
    expect(ending?.bars).toBe(1);
    Object.entries(ending?.hits ?? {}).forEach(([channel, hits]) => {
      expect(hits).toHaveLength(16);
      expect(hits.slice(1).every((hit) => hit === 0)).toBe(true);
      expect(hits[0]).toBe(
        song.patterns[0].hits[channel as keyof (typeof song.patterns)[0]['hits']]?.[0],
      );
    });
    const endingNotes = Object.values(ending?.notes ?? {}).flat();
    expect(endingNotes.length).toBeGreaterThan(0);
    expect(endingNotes.every((note) => note.step === 0)).toBe(true);
  });
});
