import { describe, expect, it } from '@jest/globals';

import { chooseDrums, sectionDrums, type DrumChoice } from '@/domain/composer/drums';
import type { Genre } from '@/domain/composer/genre';
import { GENRES } from '@/domain/composer/genres';
import { seededRandom } from '@/domain/random/seededRandom';
import { formatDrumSteps } from '@/domain/song/drumSteps';
import type { DrumStep } from '@/domain/song/types';

const bars = (steps: readonly DrumStep[] | undefined) =>
  steps ? formatDrumSteps(steps).split('|') : [];

/** A genre without ghost notes, so what its drums play can be told exactly. */
const steady = (genre: Genre): Genre => ({
  ...genre,
  drums: {
    ...genre.drums,
    kick: { ...genre.drums.kick, ghosts: 0 },
    snare: { ...genre.drums.snare, ghosts: 0 },
    hat: { ...genre.drums.hat, ghosts: 0 },
  },
});

const HOUSE = steady(GENRES.house);
const BOOM_BAP = steady(GENRES.boomBap);
const PHONK = steady(GENRES.phonk);

const drumsOf = (genre: Genre, kind: Parameters<typeof sectionDrums>[0]['kind']) => {
  const choice: DrumChoice = chooseDrums(genre.drums, seededRandom(4));
  return { choice, drums: sectionDrums({ kind, genre, choice, random: seededRandom(5) }) };
};

describe('chooseDrums', () => {
  it('picks one bar for each drum the genre plays, for its verses and its choruses', () => {
    const choice = chooseDrums(GENRES.trap.drums, seededRandom(1));

    expect(Object.keys(choice.verse).sort()).toEqual(['clap', 'hat', 'kick', 'openHat', 'snare']);
    expect(choice.verse.kick).toHaveLength(16);
    expect(choice.fill).toHaveLength(4);
  });
});

describe('sectionDrums', () => {
  it('grooves through a verse and ends its phrase with a fill on the snare', () => {
    const { choice, drums } = drumsOf(BOOM_BAP, 'verse');
    const verseSnare = formatDrumSteps(choice.verse.snare ?? []);
    const fill = formatDrumSteps(choice.fill);

    expect(bars(drums.kick)).toEqual(Array(4).fill(formatDrumSteps(choice.verse.kick ?? [])));
    expect(bars(drums.snare).slice(0, 3)).toEqual(Array(3).fill(verseSnare));
    expect(bars(drums.snare)[3]?.endsWith(fill)).toBe(true);
    expect(drums.crash).toBeUndefined();
  });

  it('adds a crash on top of a chorus, with its clap, open hat and percussion', () => {
    const { drums } = drumsOf(GENRES.trap, 'chorus');

    expect(bars(drums.crash)).toEqual(['X...............', ...Array(3).fill('................')]);
    expect(drums.clap?.some((step) => step > 0)).toBe(true);
    expect(drums.openHat?.some((step) => step > 0)).toBe(true);
  });

  it('builds into a dance chorus with a faster and faster snare roll and drops the kick out', () => {
    const { drums } = drumsOf(HOUSE, 'pre');

    expect(bars(drums.snare)).toEqual([
      'x...x...x...x...',
      'x.x.x.x.x.x.x.x.',
      'xxxxxxxxxxxxxxxx',
      'XXXXXXXXXXXXXXXX',
    ]);
    expect(bars(drums.kick)[3]).toBe('................');
    expect(bars(drums.riser)[3]).toBe('X...............');
  });

  it('lifts into a chorus elsewhere with a longer fill, one kick on the last bar', () => {
    const { choice, drums } = drumsOf(BOOM_BAP, 'pre');
    const fill = formatDrumSteps(choice.fill);

    expect(bars(drums.snare)[3]?.endsWith(fill + fill)).toBe(true);
    expect(bars(drums.kick)[3]).toBe('X...............');
  });

  it('leaves the kick out of a bridge and brings the snare back for its last beat', () => {
    const { choice, drums } = drumsOf(BOOM_BAP, 'bridge');

    expect(drums.kick).toBeUndefined();
    expect(bars(drums.snare).slice(0, 3)).toEqual(Array(3).fill('................'));
    expect(bars(drums.snare)[3]?.endsWith(formatDrumSteps(choice.fill))).toBe(true);
  });

  it('opens a song on its chords with the drums out for two bars', () => {
    const { drums } = drumsOf(BOOM_BAP, 'intro');

    expect(bars(drums.hat).slice(0, 2)).toEqual(['................', '................']);
    expect(bars(drums.hat)[2]).not.toBe('................');
    expect(drums.kick).toBeUndefined();
  });

  it('opens a dance track on its kick, the snare coming in halfway', () => {
    const { drums } = drumsOf(HOUSE, 'intro');

    expect(bars(drums.kick)).toEqual(Array(4).fill('X...X...X...X...'));
    expect(bars(drums.snare).slice(0, 2)).toEqual(['................', '................']);
  });

  it('keeps the percussion of a genre that plays it all through', () => {
    expect(drumsOf(PHONK, 'verse').drums.perc?.some((step) => step > 0)).toBe(true);
    expect(drumsOf(PHONK, 'intro').drums.perc).toBeUndefined();
    expect(drumsOf(steady(GENRES.amapiano), 'intro').drums.perc?.some((step) => step > 0)).toBe(
      true,
    );
  });

  it('ends on one last kick and crash, with nothing after them', () => {
    const { drums } = drumsOf(BOOM_BAP, 'outro');

    expect(bars(drums.kick)[3]).toBe('X...............');
    expect(bars(drums.crash)[3]).toBe('X...............');
    expect(bars(drums.snare)[3]).toBe('................');
    expect(bars(drums.hat)[3]).toBe('................');
  });

  it('adds quiet hits on the rests of a drum with ghost notes', () => {
    const genre = GENRES.trap;
    const choice = chooseDrums(genre.drums, seededRandom(2));
    const ghosted = { ...genre, drums: { ...genre.drums, hat: { ...genre.drums.hat, ghosts: 1 } } };
    const drums = sectionDrums({ kind: 'verse', genre: ghosted, choice, random: seededRandom(3) });

    expect(drums.hat?.every((step) => step > 0)).toBe(true);
  });
});
