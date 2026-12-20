import { defineMessages } from '@/domain/i18n/locales';

/**
 * The words of the screen a failure shows, in every language. The failure's own message stays as
 * it was thrown, so it can be reported as it is.
 */
export const ERROR_MESSAGES = defineMessages({
  en: { title: 'Something went wrong', tryAgain: 'Try again' },
  bg: { title: 'Нещо се обърка', tryAgain: 'Опитай пак' },
  es: { title: 'Algo salió mal', tryAgain: 'Intentar de nuevo' },
  de: { title: 'Etwas ist schiefgelaufen', tryAgain: 'Erneut versuchen' },
});
