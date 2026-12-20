import { describe, expect, it } from '@jest/globals';

import { LOCALES } from '@/domain/i18n/locales';
import {
  findPreset,
  PRESET_GROUPS,
  PRESETS,
  presetGroupIn,
  presetNoteIn,
  presetTitleIn,
  type Preset,
} from '@/presets/catalog';

const CYRILLIC = /[Ѐ-ӿ]/;

const presetNamed = (id: string): Preset => {
  const preset = findPreset(id);
  if (preset === undefined) throw new Error(`No song ${id}`);
  return preset;
};

describe('the song list in every language', () => {
  it('gives every song a title and a line in every language', () => {
    for (const locale of LOCALES) {
      for (const preset of PRESETS) {
        expect(presetTitleIn(preset, locale).trim()).not.toBe('');
        expect(presetNoteIn(preset, locale).trim()).not.toBe('');
      }
    }
  });

  it('names every shelf in full and on its chip in every language', () => {
    for (const locale of LOCALES) {
      for (const { id } of PRESET_GROUPS) {
        const { label, short } = presetGroupIn(id, locale);
        expect(label.trim()).not.toBe('');
        expect(short.trim()).not.toBe('');
      }
    }
  });

  it('calls the classics by the names each language knows them by', () => {
    const furElise = presetNamed('fur-elise');
    expect(presetTitleIn(furElise, 'bg')).toBe('За Елиза');
    expect(presetTitleIn(furElise, 'es')).toBe('Para Elisa');
    expect(presetTitleIn(furElise, 'de')).toBe('Für Elise');
  });

  it('keeps an original song its title, and says its line in the language', () => {
    const composed = PRESETS.find((preset) => !('code' in preset));
    if (composed === undefined) throw new Error('No composed song');
    expect(presetTitleIn(composed, 'bg')).toBe(composed.title);
    const line = presetNoteIn(composed, 'bg');
    expect(line).toMatch(CYRILLIC);
    expect(line).toContain('BPM');
    expect(presetNoteIn(composed, 'en')).toBe(composed.note);
  });

  it('says the line of every written song in the language', () => {
    for (const preset of PRESETS.filter((candidate) => 'code' in candidate)) {
      expect(presetNoteIn(preset, 'bg')).toMatch(CYRILLIC);
      expect(presetNoteIn(preset, 'de')).not.toBe(preset.note);
    }
  });
});
