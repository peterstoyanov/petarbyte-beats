import { defineMessages } from '@/domain/i18n/locales';

/** The look sheet’s header in every language. The looks keep their own names. */
export const LOOK_MESSAGES = defineMessages({
  en: { title: 'CHANGE THE LOOK', close: 'Close', closeSpoken: 'Close the looks' },
  bg: { title: 'СМЕНИ ВИЗИЯТА', close: 'Затвори', closeSpoken: 'Затвори визиите' },
  es: { title: 'CAMBIAR EL ASPECTO', close: 'Cerrar', closeSpoken: 'Cerrar los aspectos' },
  de: { title: 'LOOK ÄNDERN', close: 'Schließen', closeSpoken: 'Die Looks schließen' },
});
