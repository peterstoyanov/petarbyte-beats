import { defineMessages } from '@/domain/i18n/locales';

/** The words of the language sheet. Each language is named in its own words, in every language. */
export const LANGUAGE_MESSAGES = defineMessages({
  en: {
    title: 'LANGUAGE',
    close: 'Close',
    closeSpoken: 'Close the languages',
    phone: 'The phone’s language',
    phoneNow: (language: string) => `Now ${language}`,
  },
  bg: {
    title: 'ЕЗИК',
    close: 'Затвори',
    closeSpoken: 'Затвори езиците',
    phone: 'Езикът на телефона',
    phoneNow: (language: string) => `Сега ${language}`,
  },
  es: {
    title: 'IDIOMA',
    close: 'Cerrar',
    closeSpoken: 'Cerrar los idiomas',
    phone: 'El idioma del teléfono',
    phoneNow: (language: string) => `Ahora ${language}`,
  },
  de: {
    title: 'SPRACHE',
    close: 'Schließen',
    closeSpoken: 'Die Sprachen schließen',
    phone: 'Sprache des Telefons',
    phoneNow: (language: string) => `Gerade ${language}`,
  },
});
