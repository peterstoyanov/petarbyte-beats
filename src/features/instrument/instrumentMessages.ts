import { defineMessages } from '@/domain/i18n/locales';

/** The words of the instrument choice, wherever notes are played, in every language. */
export const INSTRUMENT_MESSAGES = defineMessages({
  en: {
    kicker: 'Instrument',
    change: 'Change',
    changeSpoken: (instrument: string) => `Instrument: ${instrument}. Change it`,
    title: 'Play it on',
  },
  bg: {
    kicker: 'Инструмент',
    change: 'Смени',
    changeSpoken: (instrument: string) => `Инструмент: ${instrument}. Смени го`,
    title: 'Свири на',
  },
  es: {
    kicker: 'Instrumento',
    change: 'Cambiar',
    changeSpoken: (instrument: string) => `Instrumento: ${instrument}. Cámbialo`,
    title: 'Tocar con',
  },
  de: {
    kicker: 'Instrument',
    change: 'Ändern',
    changeSpoken: (instrument: string) => `Instrument: ${instrument}. Ändern`,
    title: 'Spielen auf',
  },
});
