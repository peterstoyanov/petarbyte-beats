import { defineMessages } from '@/domain/i18n/locales';

import type { WelcomeChoice } from './WelcomeSheet';

type ChoiceWords = { readonly title: string; readonly about: string };

/** The welcome in every language. `languages` lists the code languages in that language’s words. */
export const WELCOME_MESSAGES = defineMessages({
  en: {
    close: 'Close',
    closeSpoken: 'Close the welcome',
    title: 'Make music. Read it as code.',
    lead: 'A music studio where every beat is also a program. What do you want to do first?',
    comeBack: 'Come back here any time with Learn on the start screen. Want the theory too? Read ',
    choices: (languages: string): Record<WelcomeChoice, ChoiceWords> => ({
      listen: {
        title: 'Listen first',
        about: 'Play a full song and watch the grid and the code light up',
      },
      'first-beat': {
        title: 'Make my first beat',
        about: 'A short lesson with the coach: a kick, a clap, a loop. No experience needed',
      },
      code: {
        title: 'Write music with code',
        about: `Type a beat in ${languages} and hear it play`,
      },
      producer: {
        title: 'I know music software',
        about: 'The channel rack, piano roll and mixer you already know',
      },
    }),
  },
  bg: {
    close: 'Затвори',
    closeSpoken: 'Затвори посрещането',
    title: 'Прави музика. Чети я като код.',
    lead: 'Музикално студио, в което всеки бийт е и програма. С какво искаш да започнеш?',
    comeBack:
      'Връщаш се тук по всяко време през „Учи“ на началния екран. Искаш и теорията? Прочети ',
    choices: (languages: string): Record<WelcomeChoice, ChoiceWords> => ({
      listen: {
        title: 'Първо да чуя',
        about: 'Пусни цяла песен и гледай как решетката и кодът светват',
      },
      'first-beat': {
        title: 'Първият ми бийт',
        about: 'Кратък урок с коуча: бас барабан, пляскане, луп. Не е нужен опит',
      },
      code: { title: 'Музика с код', about: `Напиши бийт на ${languages} и го чуй` },
      producer: {
        title: 'Познавам музикален софтуер',
        about: 'Channel rack, piano roll и миксер, каквито вече познаваш',
      },
    }),
  },
  es: {
    close: 'Cerrar',
    closeSpoken: 'Cerrar la bienvenida',
    title: 'Haz música. Léela como código.',
    lead: 'Un estudio de música donde cada beat es también un programa. ¿Qué quieres hacer primero?',
    comeBack:
      'Vuelve aquí cuando quieras con Aprende en la pantalla de inicio. ¿Quieres también la teoría? Lee ',
    choices: (languages: string): Record<WelcomeChoice, ChoiceWords> => ({
      listen: {
        title: 'Escuchar primero',
        about: 'Reproduce una canción entera y mira cómo se iluminan la cuadrícula y el código',
      },
      'first-beat': {
        title: 'Hacer mi primer beat',
        about: 'Una lección corta con el coach: un bombo, una palmada, un loop. Sin experiencia',
      },
      code: {
        title: 'Escribir música con código',
        about: `Escribe un beat en ${languages} y escúchalo`,
      },
      producer: {
        title: 'Conozco el software musical',
        about: 'El channel rack, el piano roll y el mezclador que ya conoces',
      },
    }),
  },
  de: {
    close: 'Schließen',
    closeSpoken: 'Die Begrüßung schließen',
    title: 'Mach Musik. Lies sie als Code.',
    lead: 'Ein Musikstudio, in dem jeder Beat auch ein Programm ist. Womit willst du anfangen?',
    comeBack:
      'Komm jederzeit über Lernen auf dem Startbildschirm hierher zurück. Willst du auch die Theorie? Lies ',
    choices: (languages: string): Record<WelcomeChoice, ChoiceWords> => ({
      listen: {
        title: 'Erst zuhören',
        about: 'Spiel einen ganzen Song und sieh zu, wie Raster und Code aufleuchten',
      },
      'first-beat': {
        title: 'Meinen ersten Beat machen',
        about: 'Eine kurze Lektion mit dem Coach: Kick, Clap, Loop. Ohne Vorkenntnisse',
      },
      code: {
        title: 'Musik mit Code schreiben',
        about: `Tippe einen Beat in ${languages} und hör ihn dir an`,
      },
      producer: {
        title: 'Ich kenne Musiksoftware',
        about: 'Channel Rack, Piano Roll und Mixer, die du schon kennst',
      },
    }),
  },
});
