import { defineMessages } from '@/domain/i18n/locales';

/** A question offered under the chat: what the chip says, and what it asks. */
type Starter = { readonly label: string; readonly question: string };

/** The questions offered before anything is asked; the last asks how the code plays the beat. */
type Starters = {
  readonly music: readonly Starter[];
  readonly code: Starter;
};

/**
 * The coach's own words in every language: its sheet, its chat, the lesson under way and the
 * list of lessons. What it answers lives with the topics and lessons in the domain.
 */
export const COACH_MESSAGES = defineMessages({
  en: {
    title: 'Coach',
    done: 'Done',
    close: 'Close the coach',
    tabs: { chat: 'Chat', lessons: 'Lessons' },
    yourQuestion: 'Your question',
    ask: 'Ask',
    askHint: (hasCode: boolean): string =>
      hasCode ? 'Ask about the beat or the code' : 'Ask about the beat',
    starters: {
      music: [
        { label: 'What is BPM?', question: 'What is BPM?' },
        { label: 'How do I make a trap beat?', question: 'How do I make a trap beat?' },
        { label: 'What is a chord?', question: 'What is a chord?' },
        { label: 'What is sidechain?', question: 'What is sidechain?' },
      ],
      code: { label: 'How does the code play the beat?', question: 'loop' },
    } satisfies Starters,
    hello: 'Hi, I am the coach.',
    greeting: (hasCode: boolean) =>
      `Ask me anything about the beat${hasCode ? ' or the code' : ''}, in plain words: "what is a chord", "make it faster", "add a flute", "open warehouse". Tap a button under an answer to try it.`,
    unknown:
      'I do not know that one yet. I know about rhythm, notes and chords, the mix, music styles, the code (variables, strings, loops, methods, objects) and every button here. Try one of these:',
    line: (line: number) => `Line ${line}`,
    lesson: {
      stop: 'Stop the lesson',
      next: 'Next lesson',
      close: 'Close',
      help: 'Do it for me',
      show: 'Show me',
      finished: (lesson: number, title: string) => `✓ Lesson ${lesson} done: ${title}.`,
      passed: '✓ Nice. ',
      heading: (lesson: number, lessons: number, step: number, steps: number) =>
        `Lesson ${lesson} of ${lessons}, step ${step} of ${steps}`,
    },
    list: {
      progress: (done: number, lessons: number) => `${done} of ${lessons} done`,
      about: (music: string, code: string) => `Music: ${music}. Code: ${code}.`,
      row: (lesson: number, title: string, isDone: boolean) =>
        `Lesson ${lesson}: ${title}${isDone ? ', done' : ''}.`,
    },
  },
  bg: {
    title: 'Коуч',
    done: 'Готово',
    close: 'Затвори коуча',
    tabs: { chat: 'Чат', lessons: 'Уроци' },
    yourQuestion: 'Твоят въпрос',
    ask: 'Питай',
    askHint: (hasCode: boolean) => (hasCode ? 'Питай за ритъма или кода' : 'Питай за ритъма'),
    starters: {
      music: [
        { label: 'Какво е BPM?', question: 'Какво е BPM?' },
        { label: 'Как се прави трап бийт?', question: 'Как се прави трап бийт?' },
        { label: 'Какво е акорд?', question: 'Какво е акорд?' },
        { label: 'Какво е сайдчейн?', question: 'Какво е сайдчейн?' },
      ],
      code: { label: 'Как кодът свири ритъма?', question: 'цикъл' },
    },
    hello: 'Здрасти, аз съм коучът.',
    greeting: (hasCode: boolean) =>
      `Питай ме каквото искаш за ритъма${hasCode ? ' или кода' : ''}, с прости думи: „какво е акорд“, „по-бързо“, „добави флейта“, „отвори warehouse“. Докосни бутон под отговора, за да го опиташ.`,
    unknown:
      'Това още не го знам. Знам за ритъма, нотите и акордите, микса, музикалните стилове, кода (променливи, низове, цикли, методи, обекти) и всеки бутон тук. Опитай някое от тези:',
    line: (line: number) => `Ред ${line}`,
    lesson: {
      stop: 'Спри урока',
      next: 'Следващ урок',
      close: 'Затвори',
      help: 'Направи го вместо мен',
      show: 'Покажи ми',
      finished: (lesson: number, title: string) => `✓ Урок ${lesson} е завършен: ${title}.`,
      passed: '✓ Браво. ',
      heading: (lesson: number, lessons: number, step: number, steps: number) =>
        `Урок ${lesson} от ${lessons}, стъпка ${step} от ${steps}`,
    },
    list: {
      progress: (done: number, lessons: number) => `${done} от ${lessons} завършени`,
      about: (music: string, code: string) => `Музика: ${music}. Код: ${code}.`,
      row: (lesson: number, title: string, isDone: boolean) =>
        `Урок ${lesson}: ${title}${isDone ? ', завършен' : ''}.`,
    },
  },
  es: {
    title: 'Coach',
    done: 'Listo',
    close: 'Cerrar el coach',
    tabs: { chat: 'Chat', lessons: 'Lecciones' },
    yourQuestion: 'Tu pregunta',
    ask: 'Preguntar',
    askHint: (hasCode: boolean) =>
      hasCode ? 'Pregunta sobre el ritmo o el código' : 'Pregunta sobre el ritmo',
    starters: {
      music: [
        { label: '¿Qué es el BPM?', question: '¿Qué es el BPM?' },
        { label: '¿Cómo hago un ritmo de trap?', question: '¿Cómo hago un ritmo de trap?' },
        { label: '¿Qué es un acorde?', question: '¿Qué es un acorde?' },
        { label: '¿Qué es el sidechain?', question: '¿Qué es el sidechain?' },
      ],
      code: { label: '¿Cómo toca el código el ritmo?', question: 'bucle' },
    },
    hello: 'Hola, soy el coach.',
    greeting: (hasCode: boolean) =>
      `Pregúntame lo que quieras sobre el ritmo${hasCode ? ' o el código' : ''}, con palabras sencillas: «qué es un acorde», «más rápido», «añade una flauta», «abre warehouse». Toca un botón bajo una respuesta para probarlo.`,
    unknown:
      'Eso todavía no lo sé. Sé de ritmo, notas y acordes, la mezcla, estilos musicales, el código (variables, cadenas, bucles, métodos, objetos) y cada botón de aquí. Prueba uno de estos:',
    line: (line: number) => `Línea ${line}`,
    lesson: {
      stop: 'Parar la lección',
      next: 'Siguiente lección',
      close: 'Cerrar',
      help: 'Hazlo por mí',
      show: 'Muéstramelo',
      finished: (lesson: number, title: string) => `✓ Lección ${lesson} hecha: ${title}.`,
      passed: '✓ Muy bien. ',
      heading: (lesson: number, lessons: number, step: number, steps: number) =>
        `Lección ${lesson} de ${lessons}, paso ${step} de ${steps}`,
    },
    list: {
      progress: (done: number, lessons: number) => `${done} de ${lessons} hechas`,
      about: (music: string, code: string) => `Música: ${music}. Código: ${code}.`,
      row: (lesson: number, title: string, isDone: boolean) =>
        `Lección ${lesson}: ${title}${isDone ? ', hecha' : ''}.`,
    },
  },
  de: {
    title: 'Coach',
    done: 'Fertig',
    close: 'Coach schließen',
    tabs: { chat: 'Chat', lessons: 'Lektionen' },
    yourQuestion: 'Deine Frage',
    ask: 'Fragen',
    askHint: (hasCode: boolean) => (hasCode ? 'Frag zum Beat oder zum Code' : 'Frag zum Beat'),
    starters: {
      music: [
        { label: 'Was ist BPM?', question: 'Was ist BPM?' },
        { label: 'Wie mache ich einen Trap-Beat?', question: 'Wie mache ich einen Trap-Beat?' },
        { label: 'Was ist ein Akkord?', question: 'Was ist ein Akkord?' },
        { label: 'Was ist Sidechain?', question: 'Was ist Sidechain?' },
      ],
      code: { label: 'Wie spielt der Code den Beat?', question: 'schleife' },
    },
    hello: 'Hallo, ich bin der Coach.',
    greeting: (hasCode: boolean) =>
      `Frag mich alles zum Beat${hasCode ? ' oder zum Code' : ''}, in einfachen Worten: „was ist ein Akkord“, „schneller“, „füge eine Flöte hinzu“, „öffne warehouse“. Tippe auf eine Taste unter einer Antwort, um es auszuprobieren.`,
    unknown:
      'Das weiß ich noch nicht. Ich kenne mich aus mit Rhythmus, Noten und Akkorden, dem Mix, Musikstilen, dem Code (Variablen, Strings, Schleifen, Methoden, Objekte) und jeder Taste hier. Probier eine davon:',
    line: (line: number) => `Zeile ${line}`,
    lesson: {
      stop: 'Lektion beenden',
      next: 'Nächste Lektion',
      close: 'Schließen',
      help: 'Mach es für mich',
      show: 'Zeig es mir',
      finished: (lesson: number, title: string) => `✓ Lektion ${lesson} geschafft: ${title}.`,
      passed: '✓ Gut gemacht. ',
      heading: (lesson: number, lessons: number, step: number, steps: number) =>
        `Lektion ${lesson} von ${lessons}, Schritt ${step} von ${steps}`,
    },
    list: {
      progress: (done: number, lessons: number) => `${done} von ${lessons} geschafft`,
      about: (music: string, code: string) => `Musik: ${music}. Code: ${code}.`,
      row: (lesson: number, title: string, isDone: boolean) =>
        `Lektion ${lesson}: ${title}${isDone ? ', geschafft' : ''}.`,
    },
  },
});
