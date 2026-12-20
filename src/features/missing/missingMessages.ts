import { defineMessages } from '@/domain/i18n/locales';

/** The words of a link to something that is not there, in every language. */
export const MISSING_MESSAGES = defineMessages({
  en: {
    goToStart: 'Go to the start',
    notFound: 'Not found',
    nothingHere: 'There is nothing here. The link may be old or mistyped.',
  },
  bg: {
    goToStart: 'Към началото',
    notFound: 'Няма го',
    nothingHere: 'Тук няма нищо. Връзката може да е стара или сгрешена.',
  },
  es: {
    goToStart: 'Ir al inicio',
    notFound: 'No encontrado',
    nothingHere: 'Aquí no hay nada. El enlace puede ser antiguo o estar mal escrito.',
  },
  de: {
    goToStart: 'Zum Anfang',
    notFound: 'Nicht gefunden',
    nothingHere: 'Hier ist nichts. Der Link ist vielleicht alt oder falsch geschrieben.',
  },
});
