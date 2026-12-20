import type { CoachText } from '@/domain/coach/coachText';
import { defineMessages } from '@/domain/i18n/locales';

import type { FloppySpeech } from './useFloppy';

/** What Floppy says in the studio, and his buttons, in every language. His name stays his own. */
export const HELPER_MESSAGES = defineMessages({
  en: {
    speech: {
      offer: [
        '**Hey!** Want me to show you how to make a beat? Two minutes, no experience needed.',
      ],
      menu: ['**Hi!** What shall we do?'],
    } satisfies Record<FloppySpeech, CoachText>,
    close: 'Close',
    showMe: 'Show me',
    notNow: 'Not now',
    firstBeat: 'Make my first beat',
    ask: 'Ask a question',
    writeCode: 'Write it in code',
    book: 'Read the book',
  },
  bg: {
    speech: {
      offer: ['**Хей!** Да ти покажа ли как се прави ритъм? Две минути, без никакъв опит.'],
      menu: ['**Здрасти!** Какво ще правим?'],
    },
    close: 'Затвори',
    showMe: 'Покажи ми',
    notNow: 'Не сега',
    firstBeat: 'Първият ми ритъм',
    ask: 'Задай въпрос',
    writeCode: 'Напиши го с код',
    book: 'Прочети книгата',
  },
  es: {
    speech: {
      offer: ['**¡Hola!** ¿Te enseño a hacer un ritmo? Dos minutos, sin experiencia previa.'],
      menu: ['**¡Hola!** ¿Qué hacemos?'],
    },
    close: 'Cerrar',
    showMe: 'Enséñame',
    notNow: 'Ahora no',
    firstBeat: 'Hacer mi primer ritmo',
    ask: 'Hacer una pregunta',
    writeCode: 'Escribirlo en código',
    book: 'Leer el libro',
  },
  de: {
    speech: {
      offer: [
        '**Hey!** Soll ich dir zeigen, wie man einen Beat macht? Zwei Minuten, ganz ohne Vorkenntnisse.',
      ],
      menu: ['**Hi!** Was machen wir?'],
    },
    close: 'Schließen',
    showMe: 'Zeig es mir',
    notNow: 'Nicht jetzt',
    firstBeat: 'Meinen ersten Beat machen',
    ask: 'Eine Frage stellen',
    writeCode: 'In Code schreiben',
    book: 'Das Buch lesen',
  },
});
