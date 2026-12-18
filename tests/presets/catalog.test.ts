import { readdirSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from '@jest/globals';

import { GENRE_IDS, GENRES } from '@/domain/composer/genres';
import { SOUND_IDS } from '@/domain/sounds/catalog';
import { findPreset, PRESET_GROUPS, PRESETS, presetsIn } from '@/presets/catalog';
import { openPreset } from '@/presets/openPreset';

import { WRITTEN_CODES } from '../support/presets';

const SONGS_FOLDER = join(__dirname, '..', '..', 'src', 'presets', 'songs');

describe('PRESETS', () => {
  it('lists every song file once, and no song without a file', () => {
    const files = readdirSync(SONGS_FOLDER).filter((file) => file.endsWith('.cs'));
    const listed = WRITTEN_CODES.map(([id]) => `${id}.cs`);

    expect([...listed].sort()).toEqual([...files].sort());
  });

  it('holds the code of each written song as text', () => {
    for (const [, code] of WRITTEN_CODES) {
      expect(code.startsWith('// PetarByte Beats')).toBe(true);
    }
  });

  it('gives every song an id of its own', () => {
    const ids = PRESETS.map((preset) => preset.id);

    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it('has four composed songs in every genre, on the shelf of its family', () => {
    const composed = PRESETS.flatMap((preset) => ('recipe' in preset ? [preset] : []));

    expect(composed).toHaveLength(GENRE_IDS.length * 4);
    for (const genre of GENRE_IDS) {
      const inGenre = composed.filter((preset) => preset.recipe.genre === genre);
      expect(inGenre).toHaveLength(4);
      for (const preset of inGenre) expect(preset.group).toBe(GENRES[genre].family);
    }
  });

  it('describes a composed song by its genre, tempo, key and sounds', () => {
    expect(findPreset('glass-penthouse')?.note).toBe(
      'Trap, 144 BPM, A minor: Grand Piano over Warm Pad and 808 Bass',
    );
  });
});

describe('presetsIn', () => {
  it('keeps the order of the web studio menu', () => {
    expect(presetsIn('songs').map((preset) => preset.title)).toEqual([
      'Neon Rooftop',
      'Golden Hour',
      'Late Night Study',
      'Gray Streets',
      'Afro Sun',
      'Highway 86',
      'Warehouse',
      'Acid Rain',
      'Pixel Quest',
      'Old School',
      'Slow Motion',
    ]);
  });

  it('has 11 songs, 104 composed in four families, 10 classical pieces, 2 for orchestra, 6 loops and 6 starters', () => {
    const counts = PRESET_GROUPS.map((group) => presetsIn(group.id).length);
    expect(counts).toEqual([11, 24, 24, 36, 20, 10, 2, 6, 6]);
  });

  it('plays every sound of the studio in at least one song', () => {
    const played = new Set(
      PRESETS.flatMap((preset) => openPreset(preset).channels.map((channel) => channel.sound)),
    );
    expect(SOUND_IDS.filter((id) => !played.has(id))).toEqual([]);
  });
});

describe('findPreset', () => {
  it('finds a preset by its id', () => {
    expect(findPreset('fur-elise')?.title).toBe('Für Elise');
  });

  it('gives undefined for an id that is not built in', () => {
    expect(findPreset('no-such-song')).toBeUndefined();
  });
});
