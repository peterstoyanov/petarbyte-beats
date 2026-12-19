import { describe, expect, it } from '@jest/globals';

import { LOCALES } from '@/domain/i18n/locales';
import { CLASSICS_MESSAGES } from '@/features/classics/classicsMessages';

import { everyPhrase } from '../../support/everyPhrase';

describe('the words of Learn the classics', () => {
  it('say every phrase in every language, as many as English has', () => {
    const english = everyPhrase(CLASSICS_MESSAGES.en);
    for (const locale of LOCALES) {
      const phrases = everyPhrase(CLASSICS_MESSAGES[locale]);
      expect(phrases.map(({ path }) => path)).toEqual(english.map(({ path }) => path));
      for (const { text } of phrases) expect(text.trim()).not.toBe('');
    }
  });

  it('count wrong keys in each language’s grammar', () => {
    expect(CLASSICS_MESSAGES.bg.keys.wrongKeys(1)).toBe('1 грешен клавиш');
    expect(CLASSICS_MESSAGES.bg.keys.wrongKeys(2)).toBe('2 грешни клавиша');
    expect(CLASSICS_MESSAGES.es.keys.wrongKeys(1)).toBe('1 tecla equivocada');
    expect(CLASSICS_MESSAGES.de.keys.wrongKeys(4)).toBe('4 falsche Tasten');
    expect(CLASSICS_MESSAGES.en.keys.wrongKeys(1)).toBe('1 wrong key');
  });
});
