import { describe, expect, it } from '@jest/globals';

import { LOCALES } from '@/domain/i18n/locales';
import { BEAT_MAKER_MESSAGES } from '@/features/beatmaker/beatMakerMessages';
import { ERROR_MESSAGES } from '@/features/errors/errorMessages';
import { MISSING_MESSAGES } from '@/features/missing/missingMessages';
import { RECORD_MESSAGES } from '@/features/record/recordMessages';
import { SONGS_MESSAGES } from '@/features/songs/songsMessages';

import { everyPhrase } from '../support/everyPhrase';

const CATALOGS = {
  'beat maker': BEAT_MAKER_MESSAGES,
  record: RECORD_MESSAGES,
  songs: SONGS_MESSAGES,
  error: ERROR_MESSAGES,
  missing: MISSING_MESSAGES,
};

describe('the words of making a beat', () => {
  it.each(Object.entries(CATALOGS))(
    'say every %s phrase in every language, as many as English has',
    (_, catalog) => {
      const english = everyPhrase(catalog.en);
      for (const locale of LOCALES) {
        const phrases = everyPhrase(catalog[locale]);
        expect(phrases.map(({ path }) => path)).toEqual(english.map(({ path }) => path));
        for (const { text } of phrases) expect(text.trim()).not.toBe('');
      }
    },
  );

  it('counts a single hit in the singular', () => {
    expect(BEAT_MAKER_MESSAGES.bg.gridRow('Тик', 1)).toBe('Тик 1 удар');
    expect(BEAT_MAKER_MESSAGES.de.gridRow('Tick', 4)).toBe('Tick 4 Schläge');
  });
});
