import { describe, expect, it } from '@jest/globals';

import { DRUM_ROLES, GENRE_FAMILIES, type Genre } from '@/domain/composer/genre';
import { GENRE_IDS, GENRES, isGenreId } from '@/domain/composer/genres';
import { bridgesOf, leadInsOf, triadQuality } from '@/domain/composer/harmony';
import { SONG_LIMITS } from '@/domain/song/limits';
import { DRUMS, INSTRUMENTS } from '@/domain/sounds/catalog';

const ENTRIES: readonly (readonly [string, Genre])[] = GENRE_IDS.map((id) => [id, GENRES[id]]);

/** Every bar a genre plays, with where it is played. */
const barsOf = (genre: Genre): string[] => {
  const { drums } = genre;
  const drumParts = [drums.kick, drums.snare, drums.hat, drums.clap, drums.openHat, drums.perc];
  return [
    ...drumParts.flatMap((part) => (part ? [...part.verse, ...(part.chorus ?? [])] : [])),
    ...(genre.bass.rhythm === 'kick' ? [] : genre.bass.rhythm),
    ...genre.chords.verse,
    ...(genre.chords.chorus ?? []),
    ...genre.lead.verse,
    ...genre.lead.hook,
  ];
};

describe('GENRES', () => {
  it('has twenty-six genres on four shelves', () => {
    expect(GENRE_IDS).toHaveLength(26);
    expect(GENRE_IDS).toEqual(Object.keys(GENRES));
    for (const family of GENRE_FAMILIES) {
      expect(ENTRIES.some(([, genre]) => genre.family === family)).toBe(true);
    }
  });

  it.each(ENTRIES)('%s plays at a tempo and a swing a song can have', (_, genre) => {
    expect(genre.bpm.min).toBeGreaterThanOrEqual(SONG_LIMITS.bpm.min);
    expect(genre.bpm.max).toBeLessThanOrEqual(SONG_LIMITS.bpm.max);
    expect(genre.bpm.min).toBeLessThanOrEqual(genre.bpm.max);
    expect(genre.swing.max).toBeLessThanOrEqual(SONG_LIMITS.swing.max);
  });

  it.each(ENTRIES)(
    '%s builds every song from an intro to an outro, through a chorus',
    (_, genre) => {
      for (const form of genre.forms) {
        expect(form[0]).toBe('intro');
        expect(form.at(-1)).toBe('outro');
        expect(form).toContain('chorus');
      }
    },
  );

  it.each(ENTRIES)(
    '%s plays only major and minor chords, in every scale it is written in',
    (_, genre) => {
      for (const scale of genre.scales) {
        const progressions = [
          ...genre.progressions.verse,
          ...genre.progressions.chorus,
          ...leadInsOf(genre.progressions, scale),
          ...bridgesOf(genre.progressions, scale),
        ];
        for (const progression of progressions) {
          expect([1, 2, 4, 8]).toContain(progression.length);
          for (const degree of progression) {
            expect([`${scale} ${degree}`, triadQuality(scale, degree)]).toEqual([
              `${scale} ${degree}`,
              expect.stringMatching(/^(major|minor)$/),
            ]);
          }
        }
      }
    },
  );

  it.each(ENTRIES)('%s writes every bar in steps a bar can hold', (_, genre) => {
    for (const bar of barsOf(genre)) {
      expect(bar).toMatch(/^[xX.]+$/);
      expect(16 % bar.length).toBe(0);
    }
    for (const fill of genre.drums.fills) expect(fill).toMatch(/^[xX.]{4}$/);
  });

  it.each(ENTRIES)('%s plays sounds that exist, each where it can play', (_, genre) => {
    const { drums } = genre;
    for (const role of DRUM_ROLES) {
      const sound =
        role === 'crash' ? drums.crash : role === 'riser' ? drums.riser : drums[role]?.sound;
      if (sound !== undefined) expect(Object.hasOwn(DRUMS, sound)).toBe(true);
    }
    for (const sound of genre.bass.sounds) expect(INSTRUMENTS[sound].group).not.toBe('Winds');
    for (const sounds of [genre.chords.sounds, genre.lead.sounds, genre.pad?.sounds ?? []]) {
      for (const sound of sounds) expect(Object.hasOwn(INSTRUMENTS, sound)).toBe(true);
    }
  });

  it.each(ENTRIES)('%s names its percussion apart from its other drums', (_, genre) => {
    const perc = genre.drums.perc?.sound;
    if (perc !== undefined) {
      expect(DRUM_ROLES.map((role) => role.toLowerCase())).not.toContain(perc);
    }
  });
});

describe('isGenreId', () => {
  it('knows the genres and nothing else', () => {
    expect(isGenreId('trap')).toBe(true);
    expect(isGenreId('polka')).toBe(false);
    expect(isGenreId(7)).toBe(false);
  });
});
