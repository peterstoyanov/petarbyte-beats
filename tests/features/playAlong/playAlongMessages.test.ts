import { describe, expect, it } from '@jest/globals';

import { LOCALES } from '@/domain/i18n/locales';
import { PLAY_ALONG_MESSAGES } from '@/features/playAlong/playAlongMessages';

import { everyPhrase } from '../../support/everyPhrase';

describe('the words of Play along', () => {
  it('say every phrase in every language, as many as English has', () => {
    const english = everyPhrase(PLAY_ALONG_MESSAGES.en);
    for (const locale of LOCALES) {
      const phrases = everyPhrase(PLAY_ALONG_MESSAGES[locale]);
      expect(phrases.map(({ path }) => path)).toEqual(english.map(({ path }) => path));
      for (const { text } of phrases) expect(text.trim()).not.toBe('');
    }
  });

  it('call the game by its name in each language', () => {
    expect(LOCALES.map((locale) => PLAY_ALONG_MESSAGES[locale].title)).toEqual([
      'Play along',
      'Свири с мен',
      'Toca conmigo',
      'Spiel mit',
    ]);
  });
});
