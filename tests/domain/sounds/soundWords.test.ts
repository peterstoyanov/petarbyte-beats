import { describe, expect, it } from '@jest/globals';

import { LOCALES } from '@/domain/i18n/locales';
import { SOUND_GROUPS, SOUND_IDS, soundLabel, soundsIn } from '@/domain/sounds/catalog';
import { soundGroupLabelIn, soundLabelIn } from '@/domain/sounds/soundWords';

describe('soundWords', () => {
  it('names every sound in English as the catalog does', () => {
    for (const id of SOUND_IDS) expect(soundLabelIn(id, 'en')).toBe(soundLabel(id));
    expect(soundGroupLabelIn('Keys', 'en')).toBe('Keys and mallets');
  });

  it('names the sounds of a group apart in every language, so none can be mistaken', () => {
    for (const locale of LOCALES) {
      for (const group of SOUND_GROUPS) {
        const names = soundsIn(group).map((id) => soundLabelIn(id, locale));
        expect(new Set(names).size).toBe(names.length);
        expect(soundGroupLabelIn(group, locale).trim()).not.toBe('');
      }
    }
  });

  it('names sounds as each language’s musicians do', () => {
    expect(soundLabelIn('piano', 'bg')).toBe('Роял');
    expect(soundLabelIn('cellos', 'es')).toBe('Violonchelos');
    expect(soundLabelIn('violas', 'de')).toBe('Bratschen');
    expect(soundGroupLabelIn('Drums', 'es')).toBe('Batería');
  });
});
