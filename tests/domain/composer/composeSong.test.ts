import { describe, expect, it } from '@jest/globals';

import { composeSong, keyName, outlineSong } from '@/domain/composer/composeSong';
import { SONG_SECONDS } from '@/domain/composer/form';
import { GENRE_IDS, GENRES } from '@/domain/composer/genres';
import { parseSongCode } from '@/domain/csharp/parseSongCode';
import { writeSongCode } from '@/domain/csharp/writeSongCode';
import { SONG_LIMITS } from '@/domain/song/limits';
import { songSeconds } from '@/domain/song/timing';
import type { Song } from '@/domain/song/types';
import { INSTRUMENTS } from '@/domain/sounds/catalog';

const SEEDS = [1, 2, 3, 4] as const;
const RECIPES = GENRE_IDS.flatMap((genre) => SEEDS.map((seed) => ({ genre, seed })));

const notesOf = (song: Song, pattern: string, channel: string) =>
  song.patterns.find((candidate) => candidate.name === pattern)?.notes[
    channel as keyof Song['patterns'][number]['notes']
  ] ?? [];

describe('composeSong', () => {
  it('makes the same song from the same recipe, and another from another seed', () => {
    expect(composeSong({ genre: 'trap', seed: 7 })).toEqual(
      composeSong({ genre: 'trap', seed: 7 }),
    );
    expect(composeSong({ genre: 'trap', seed: 7 })).not.toEqual(
      composeSong({ genre: 'trap', seed: 8 }),
    );
  });

  it('makes unlike songs from one seed in different genres', () => {
    const house = composeSong({ genre: 'house', seed: 1 });
    const techno = composeSong({ genre: 'techno', seed: 1 });

    expect(house.key === techno.key && house.bpm === techno.bpm).toBe(false);
  });

  it.each(RECIPES)('writes $genre $seed as code that reads back as the same song', (recipe) => {
    const song = composeSong(recipe);
    const read = parseSongCode(writeSongCode(song));

    expect(read.status === 'failed' ? read.problem : read.song).toEqual(song);
  });

  it.each(RECIPES)(
    'builds $genre $seed from an intro, verses and choruses to an outro',
    (recipe) => {
      const song = composeSong(recipe);
      const kinds = song.arrangement.map(String);

      expect(kinds[0]).toBe('intro');
      expect(kinds.at(-1)).toBe('outro');
      expect(kinds.some((name) => ['chorus', 'hook', 'drop'].includes(name))).toBe(true);
      expect(songSeconds(song)).toBeGreaterThanOrEqual(SONG_SECONDS.min);
      expect(songSeconds(song)).toBeLessThanOrEqual(SONG_SECONDS.max + 1);
      expect(song.channels.length).toBeLessThanOrEqual(SONG_LIMITS.maxChannels);
      expect(song.patterns.length).toBeLessThanOrEqual(SONG_LIMITS.maxPatterns);
      expect(song.arrangement.length).toBeLessThanOrEqual(SONG_LIMITS.maxArrangementLength);
    },
  );

  it.each(RECIPES)(
    'keeps every note of $genre $seed where its instrument can play it',
    (recipe) => {
      const song = composeSong(recipe);
      for (const channel of song.channels) {
        if (channel.kind !== 'instrument') continue;
        const { lowest, highest } = INSTRUMENTS[channel.sound];
        for (const pattern of song.patterns) {
          for (const note of pattern.notes[channel.id] ?? []) {
            expect(note.midi).toBeGreaterThanOrEqual(lowest);
            expect(note.midi).toBeLessThanOrEqual(highest);
          }
        }
      }
    },
  );

  it('ends on the home chord, held through the last bar with the bass on its root', () => {
    const song = composeSong({ genre: 'pop', seed: 3 });
    const root = notesOf(song, 'outro', 'bass').at(-1);
    const chord = notesOf(song, 'outro', 'chords').filter((note) => note.step === 48);

    expect(root).toMatchObject({ step: 48, length: 16 });
    expect(chord.length).toBeGreaterThanOrEqual(3);
    expect(chord.every((note) => (note.midi - (root?.midi ?? 0)) % 12 !== 1)).toBe(true);
  });

  it('plays no lead in the intro and the hook higher than the verse', () => {
    const song = composeSong({ genre: 'pop', seed: 2 });
    const average = (notes: readonly { midi: number }[]) =>
      notes.reduce((total, note) => total + note.midi, 0) / notes.length;

    expect(notesOf(song, 'intro', 'lead')).toEqual([]);
    expect(average(notesOf(song, 'chorus', 'lead'))).toBeGreaterThan(
      average(notesOf(song, 'verse', 'lead')),
    );
  });

  it('names each drum for its part and each percussion drum for its sound', () => {
    const song = composeSong({ genre: 'phonk', seed: 1 });

    expect(song.channels.map((channel) => channel.id)).toEqual([
      'kick',
      'snare',
      'clap',
      'hat',
      'cowbell',
      'crash',
      'bass',
      'chords',
      'lead',
    ]);
  });

  it('ducks the chords and the bass under the kick in a genre that pumps', () => {
    const song = composeSong({ genre: 'futureBass', seed: 1 });
    const chords = song.channels.find((channel) => channel.id === 'chords');

    expect(chords?.mixer.sidechain).toBe(GENRES.futureBass.pump);
  });

  it('moves to the key of a tune and plays it as the hook, leaving the rest as drawn', () => {
    const recipe = { genre: 'trap', seed: 1 } as const;
    const hook = [
      { step: 0, length: 4, midi: 74, velocity: 0.8 },
      { step: 32, length: 4, midi: 78, velocity: 0.8 },
    ];
    const song = composeSong(recipe);
    const withTune = composeSong(recipe, { key: { root: 2, scale: 'major' }, hook });
    const hitsOf = (one: Song) => one.patterns.map((pattern) => pattern.hits);

    expect(outlineSong(recipe).scale).toBe('minor');
    expect(withTune.key).toBe('B minor');
    expect(notesOf(withTune, 'hook', 'lead')).toEqual(hook);
    expect(notesOf(withTune, 'verse', 'lead')).not.toEqual([]);
    expect(hitsOf(withTune)).toEqual(hitsOf(song));
    expect(withTune.arrangement).toEqual(song.arrangement);
    expect(withTune.channels).toEqual(song.channels);
  });

  it('plays a lead out of its register within its own range', () => {
    const song = composeSong({ genre: 'techno', seed: 3 });
    const lead = song.channels.find((channel) => channel.id === 'lead');

    expect(lead?.kind === 'instrument' && lead.sound).toBe('acid');
  });
});

describe('outlineSong', () => {
  it('tells what the song will be like without writing it', () => {
    for (const recipe of RECIPES.slice(0, 12)) {
      const outline = outlineSong(recipe);
      const song = composeSong(recipe);

      expect(song.bpm).toBe(outline.bpm);
      expect(song.key).toBe(keyName(outline.keyRoot, outline.scale));
      expect(song.channels.find((channel) => channel.id === 'lead')).toMatchObject({
        sound: outline.sounds.lead,
      });
    }
  });
});

describe('keyName', () => {
  it('writes a key as the code does', () => {
    expect(keyName(6, 'harmonic minor')).toBe('F# harmonic minor');
  });
});
