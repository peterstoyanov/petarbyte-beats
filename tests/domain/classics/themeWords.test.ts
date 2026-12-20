import { describe, expect, it } from '@jest/globals';

import { findTheme, THEMES, type ClassicTheme } from '@/domain/classics/classics';
import { choiceLabel } from '@/domain/classics/quiz';
import {
  composerName,
  composerShort,
  keyTitleIn,
  nicknameIn,
  shortWorkIn,
  storyIn,
  workTitleIn,
} from '@/domain/classics/themeWords';
import { LOCALES } from '@/domain/i18n/locales';

const theme = (id: string): ClassicTheme => {
  const found = findTheme(id);
  if (found === undefined) throw new Error(`No theme ${id}`);
  return found;
};

describe('the themes in every language', () => {
  it('tell every theme’s story in its own words in each language', () => {
    for (const locale of LOCALES) {
      const stories = THEMES.map((each) => storyIn(each, locale));
      expect(new Set(stories).size).toBe(THEMES.length);
      if (locale !== 'en') {
        for (const each of THEMES) expect(storyIn(each, locale)).not.toBe(each.story);
      }
    }
  });

  it('name every symphony with its number and key, never falling back to English', () => {
    for (const locale of LOCALES.filter((each) => each !== 'en')) {
      for (const each of THEMES) {
        if (each.work === 'Symphonie fantastique' && locale === 'de') continue;
        expect(workTitleIn(each, locale)).not.toContain('Symphony');
      }
    }
  });

  it('write titles as each language does', () => {
    const eroica = theme('beethoven-3-eroica');
    expect(workTitleIn(eroica, 'en')).toBe('Symphony No. 3 in E-flat major, Eroica');
    expect(workTitleIn(eroica, 'bg')).toBe('Симфония № 3 в ми бемол мажор „Героична“');
    expect(workTitleIn(eroica, 'es')).toBe('Sinfonía n.º 3 en mi bemol mayor «Heroica»');
    expect(workTitleIn(eroica, 'de')).toBe('Sinfonie Nr. 3 Es-Dur „Eroica“');
    expect(workTitleIn(theme('beethoven-6-arrival'), 'bg')).toBe(
      'Симфония № 6 във фа мажор „Пасторална“',
    );
    expect(workTitleIn(theme('haydn-45-farewell'), 'de')).toBe(
      'Sinfonie Nr. 45 fis-Moll „Abschiedssinfonie“',
    );
    expect(workTitleIn(theme('schubert-8-unfinished'), 'de')).toBe(
      'Sinfonie Nr. 8 h-Moll „Die Unvollendete“',
    );
    expect(workTitleIn(theme('schubert-5'), 'de')).toBe('Sinfonie Nr. 5 B-Dur');
    expect(workTitleIn(theme('berlioz-fields'), 'bg')).toBe('Фантастична симфония');
    expect(shortWorkIn(theme('mozart-40'), 'es')).toBe('Sinfonía n.º 40');
    expect(nicknameIn(theme('mozart-40'), 'bg')).toBeUndefined();
  });

  it('name composers as each language writes them', () => {
    expect(composerName('tchaikovsky', 'en')).toBe('Pyotr Ilyich Tchaikovsky');
    expect(composerName('tchaikovsky', 'de')).toBe('Pjotr Iljitsch Tschaikowsky');
    expect(composerShort('beethoven', 'bg')).toBe('Бетовен');
    expect(composerShort('mozart', 'es')).toBe('Mozart');
    expect(choiceLabel(theme('dvorak-9-largo'), 'bg')).toBe('Дворжак, Из Новия свят');
    expect(choiceLabel(theme('beethoven-5-fate'), 'es')).toBe('Beethoven, Sinfonía n.º 5');
  });

  it('say the key of the signature, with German’s own names for B and the flats', () => {
    expect(keyTitleIn({ fifths: -3, mode: 'major' }, 'en')).toBe('E-flat major');
    expect(keyTitleIn({ fifths: 3, mode: 'minor' }, 'bg')).toBe('фа диез минор');
    expect(keyTitleIn({ fifths: -4, mode: 'major' }, 'es')).toBe('la bemol mayor');
    expect(keyTitleIn({ fifths: -2, mode: 'major' }, 'de')).toBe('B-Dur');
    expect(keyTitleIn({ fifths: 2, mode: 'minor' }, 'de')).toBe('h-Moll');
    expect(keyTitleIn({ fifths: -4, mode: 'major' }, 'de')).toBe('As-Dur');
    expect(keyTitleIn({ fifths: -5, mode: 'major' }, 'de')).toBe('Des-Dur');
    expect(keyTitleIn({ fifths: 7, mode: 'minor' }, 'de')).toBe('ais-Moll');
    expect(keyTitleIn({ fifths: 0, mode: 'major' }, 'de')).toBe('C-Dur');
  });
});
