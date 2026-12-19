import { describe, expect, it } from '@jest/globals';

import {
  defineMessages,
  isLocale,
  localeFor,
  LOCALES,
  orList,
  pluralOf,
} from '@/domain/i18n/locales';

describe('localeFor', () => {
  it('picks the first language the phone prefers that the app is written in', () => {
    expect(localeFor(['bg-BG', 'en-US'])).toBe('bg');
    expect(localeFor(['fr-FR', 'de_AT', 'es'])).toBe('de');
    expect(localeFor(['ES-mx'])).toBe('es');
  });

  it('falls back to English', () => {
    expect(localeFor(['fr-FR', 'ja'])).toBe('en');
    expect(localeFor([])).toBe('en');
  });
});

describe('the locales', () => {
  it('know their own codes', () => {
    expect(LOCALES.every(isLocale)).toBe(true);
    expect(isLocale('fr')).toBe(false);
  });

  it('count one and many as each language does', () => {
    expect(pluralOf('en', 1)).toBe('one');
    expect(pluralOf('bg', 2)).toBe('other');
    expect(pluralOf('de', 0)).toBe('other');
  });

  it('declare a catalog as it is given', () => {
    const catalog = defineMessages({
      en: { hello: 'Hello' },
      bg: { hello: 'Здравей' },
      es: { hello: 'Hola' },
      de: { hello: 'Hallo' },
    });
    expect(catalog.bg.hello).toBe('Здравей');
  });
});

describe('orList', () => {
  it('joins the choices with the language’s own “or”', () => {
    expect(orList('en', ['C#', 'Python', 'Java'])).toBe('C#, Python or Java');
    expect(orList('bg', ['C#', 'Python'])).toBe('C# или Python');
    expect(orList('de', ['C#'])).toBe('C#');
    expect(orList('es', [])).toBe('');
  });
});
