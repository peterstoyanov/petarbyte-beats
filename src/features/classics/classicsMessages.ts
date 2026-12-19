import type { Star } from '@/domain/classics/progress';
import { defineMessages, pluralOf } from '@/domain/i18n/locales';

/** The words of Learn the classics in every language. Tempo names and note names stay as written. */
export const CLASSICS_MESSAGES = defineMessages({
  en: {
    screenTitle: 'Learn the classics',
    quizTitle: 'Name that symphony',
    studioTitle: 'Studio',
    missing: (id: string) => `There is no theme called “${id}”.`,
    home: {
      lead: (themes: number) =>
        `${themes} themes from the great symphonies. Hear each one, play it, read it, then write it as code.`,
      stars: (stars: number, all: number) => `${stars} of ${all} stars`,
      levelStars: (stars: number, all: number) => `${stars} of ${all}`,
      quizAbout: 'Ten themes by ear. How many do you know?',
      quizHint: 'Hear a theme and pick the symphony it is from',
      lock: (stars: number, level: string) => `Earn ${stars} stars in ${level} to open it`,
      locked: 'Locked',
    },
    theme: {
      modes: { listen: 'Listen', play: 'Play', read: 'Read', code: 'Code' } satisfies Record<
        Star,
        string
      >,
      modesName: 'Way to learn',
      hints: {
        listen: 'Hear it to the end and follow the notes as they light up.',
        play: 'The next key glows. Play the theme note by note.',
        read: 'No glow this time. Read the lit note on the staff and find its key.',
        code: 'The same notes as the studio writes them. Read each one off the staff to fill the gaps.',
      } satisfies Record<Star, string>,
      listen: 'Listen',
      listenSpoken: 'Listen to the theme',
      stop: 'Stop',
      stopSpoken: 'Stop the theme',
      seconds: (seconds: number) => `${seconds} s`,
      staffSpoken: (key: string, beats: number, unit: number, notes: number) =>
        `The theme on a staff, in ${key}, ${beats} ${unit} time, ${notes} notes`,
      story: 'The story',
      openInStudio: 'Open it in the studio',
      studioAbout: 'Change the notes, add drums, make it yours.',
    },
    keys: {
      glowLead: 'Play the glowing key.',
      staffLead: 'Play the lit note on the staff.',
      noteOf: (note: number, total: number) => `Note ${note} of ${total}.`,
      wrongKeys: (count: number) => (count === 1 ? '1 wrong key' : `${count} wrong keys`),
      soFar: (wrongKeys: string) => `${wrongKeys} so far.`,
      played: 'Played to the end. The Play star is yours.',
      readClean: 'Read without a wrong key. The Read star is yours.',
      readWith: (wrongKeys: string) => `Read with ${wrongKeys}. The Read star is yours.`,
      tooMany: (wrongKeys: string, most: number) =>
        `${wrongKeys}. ${most} or fewer earns the Read star.`,
      again: 'Play it again',
    },
    code: {
      done: 'Every note filled in. The Code star is yours.',
      which: (blank: number, total: number) =>
        `Which note is lit on the staff? Blank ${blank} of ${total}.`,
      not: (note: string) => `Not ${note}.`,
      noteSpoken: (note: string) => `The note ${note}`,
    },
    quiz: {
      yourScore: 'Your score',
      score: (score: number, rounds: number) => `${score} of ${rounds}`,
      round: (round: number, rounds: number, right: number) =>
        `Round ${round} of ${rounds} · ${right} right`,
      hearAgain: 'Hear it again',
      hearAgainSpoken: 'Hear the theme again',
      stop: 'Stop',
      stopSpoken: 'Stop the theme',
      question: 'Which symphony is it from?',
      right: 'Right.',
      notQuite: 'Not quite.',
      next: 'Next',
      learn: 'Learn this theme',
      playAgain: 'Play again',
      verdicts: {
        all: 'Every one. You know your symphonies.',
        most: 'A fine ear. Learn the ones you missed and try again.',
        some: 'A good start. Each theme you learn makes the next game easier.',
        few: 'Every theme here has a story. Learn a few, then come back.',
      },
    },
  },
  bg: {
    screenTitle: 'Научи класиката',
    quizTitle: 'Познай симфонията',
    studioTitle: 'Студио',
    missing: (id: string) => `Няма тема с името „${id}“.`,
    home: {
      lead: (themes: number) =>
        `${themes} теми от великите симфонии. Чуй всяка, изсвири я, прочети я и после я напиши като код.`,
      stars: (stars: number, all: number) => `${stars} от ${all} звезди`,
      levelStars: (stars: number, all: number) => `${stars} от ${all}`,
      quizAbout: 'Десет теми на слух. Колко от тях познаваш?',
      quizHint: 'Чуй тема и избери от коя симфония е',
      lock: (stars: number, level: string) =>
        `Спечели ${stars} звезди в ${level}, за да го отключиш`,
      locked: 'Заключено',
    },
    theme: {
      modes: { listen: 'Чуй', play: 'Свири', read: 'Чети', code: 'Код' },
      modesName: 'Начин на учене',
      hints: {
        listen: 'Чуй я докрай и следи нотите, докато светват.',
        play: 'Следващият клавиш свети. Изсвири темата нота по нота.',
        read: 'Този път нищо не свети. Прочети светнатата нота на петолинието и намери клавиша ѝ.',
        code: 'Същите ноти, както ги пише студиото. Прочети всяка от петолинието, за да попълниш празните места.',
      },
      listen: 'Чуй',
      listenSpoken: 'Чуй темата',
      stop: 'Спри',
      stopSpoken: 'Спри темата',
      seconds: (seconds: number) => `${seconds} с`,
      staffSpoken: (key: string, beats: number, unit: number, notes: number) =>
        `Темата на петолиние, в ${key}, размер ${beats}/${unit}, ${notes} ноти`,
      story: 'Историята',
      openInStudio: 'Отвори я в студиото',
      studioAbout: 'Промени нотите, добави барабани, направи я своя.',
    },
    keys: {
      glowLead: 'Натисни светещия клавиш.',
      staffLead: 'Натисни светнатата нота от петолинието.',
      noteOf: (note: number, total: number) => `Нота ${note} от ${total}.`,
      wrongKeys: (count: number) =>
        pluralOf('bg', count) === 'one' ? '1 грешен клавиш' : `${count} грешни клавиша`,
      soFar: (wrongKeys: string) => `Досега: ${wrongKeys}.`,
      played: 'Изсвирено докрай. Звездата за свирене е твоя.',
      readClean: 'Прочетено без грешен клавиш. Звездата за четене е твоя.',
      readWith: (wrongKeys: string) => `Прочетено с ${wrongKeys}. Звездата за четене е твоя.`,
      tooMany: (wrongKeys: string, most: number) =>
        `${wrongKeys}. С ${most} или по-малко печелиш звездата за четене.`,
      again: 'Изсвири я пак',
    },
    code: {
      done: 'Всички ноти са попълнени. Звездата за код е твоя.',
      which: (blank: number, total: number) =>
        `Коя нота свети на петолинието? Празно място ${blank} от ${total}.`,
      not: (note: string) => `Не е ${note}.`,
      noteSpoken: (note: string) => `Нотата ${note}`,
    },
    quiz: {
      yourScore: 'Твоят резултат',
      score: (score: number, rounds: number) => `${score} от ${rounds}`,
      round: (round: number, rounds: number, right: number) =>
        `Рунд ${round} от ${rounds} · ${right} верни`,
      hearAgain: 'Чуй я пак',
      hearAgainSpoken: 'Чуй темата пак',
      stop: 'Спри',
      stopSpoken: 'Спри темата',
      question: 'От коя симфония е?',
      right: 'Вярно.',
      notQuite: 'Не съвсем.',
      next: 'Напред',
      learn: 'Научи тази тема',
      playAgain: 'Играй пак',
      verdicts: {
        all: 'Всички до една. Познаваш симфониите си.',
        most: 'Добър слух. Научи пропуснатите и опитай пак.',
        some: 'Добро начало. Всяка научена тема прави следващата игра по-лесна.',
        few: 'Всяка тема тук има своя история. Научи няколко и се върни.',
      },
    },
  },
  es: {
    screenTitle: 'Aprende los clásicos',
    quizTitle: 'Adivina la sinfonía',
    studioTitle: 'Estudio',
    missing: (id: string) => `No hay ningún tema llamado «${id}».`,
    home: {
      lead: (themes: number) =>
        `${themes} temas de las grandes sinfonías. Escucha cada uno, tócalo, léelo y luego escríbelo como código.`,
      stars: (stars: number, all: number) => `${stars} de ${all} estrellas`,
      levelStars: (stars: number, all: number) => `${stars} de ${all}`,
      quizAbout: 'Diez temas de oído. ¿Cuántos conoces?',
      quizHint: 'Escucha un tema y elige de qué sinfonía es',
      lock: (stars: number, level: string) => `Gana ${stars} estrellas en ${level} para abrirlo`,
      locked: 'Bloqueado',
    },
    theme: {
      modes: { listen: 'Escuchar', play: 'Tocar', read: 'Leer', code: 'Código' },
      modesName: 'Forma de aprender',
      hints: {
        listen: 'Escúchalo hasta el final y sigue las notas mientras se iluminan.',
        play: 'La siguiente tecla brilla. Toca el tema nota a nota.',
        read: 'Esta vez nada brilla. Lee la nota iluminada en el pentagrama y encuentra su tecla.',
        code: 'Las mismas notas, como las escribe el estudio. Lee cada una en el pentagrama para llenar los huecos.',
      },
      listen: 'Escuchar',
      listenSpoken: 'Escuchar el tema',
      stop: 'Parar',
      stopSpoken: 'Parar el tema',
      seconds: (seconds: number) => `${seconds} s`,
      staffSpoken: (key: string, beats: number, unit: number, notes: number) =>
        `El tema en un pentagrama, en ${key}, compás de ${beats} por ${unit}, ${notes} notas`,
      story: 'La historia',
      openInStudio: 'Abrirlo en el estudio',
      studioAbout: 'Cambia las notas, añade batería, hazlo tuyo.',
    },
    keys: {
      glowLead: 'Toca la tecla que brilla.',
      staffLead: 'Toca la nota iluminada en el pentagrama.',
      noteOf: (note: number, total: number) => `Nota ${note} de ${total}.`,
      wrongKeys: (count: number) =>
        pluralOf('es', count) === 'one' ? '1 tecla equivocada' : `${count} teclas equivocadas`,
      soFar: (wrongKeys: string) => `Hasta ahora, ${wrongKeys}.`,
      played: 'Tocado hasta el final. La estrella de Tocar es tuya.',
      readClean: 'Leído sin una tecla equivocada. La estrella de Leer es tuya.',
      readWith: (wrongKeys: string) => `Leído con ${wrongKeys}. La estrella de Leer es tuya.`,
      tooMany: (wrongKeys: string, most: number) =>
        `${wrongKeys}. Con ${most} o menos ganas la estrella de Leer.`,
      again: 'Tocarlo otra vez',
    },
    code: {
      done: 'Todas las notas completadas. La estrella de Código es tuya.',
      which: (blank: number, total: number) =>
        `¿Qué nota está iluminada en el pentagrama? Hueco ${blank} de ${total}.`,
      not: (note: string) => `No es ${note}.`,
      noteSpoken: (note: string) => `La nota ${note}`,
    },
    quiz: {
      yourScore: 'Tu puntuación',
      score: (score: number, rounds: number) => `${score} de ${rounds}`,
      round: (round: number, rounds: number, right: number) =>
        `Ronda ${round} de ${rounds} · ${right} aciertos`,
      hearAgain: 'Escuchar otra vez',
      hearAgainSpoken: 'Escuchar el tema otra vez',
      stop: 'Parar',
      stopSpoken: 'Parar el tema',
      question: '¿De qué sinfonía es?',
      right: 'Correcto.',
      notQuite: 'No exactamente.',
      next: 'Siguiente',
      learn: 'Aprender este tema',
      playAgain: 'Jugar otra vez',
      verdicts: {
        all: 'Todas. Conoces tus sinfonías.',
        most: 'Buen oído. Aprende las que fallaste y vuelve a intentarlo.',
        some: 'Un buen comienzo. Cada tema que aprendes hace más fácil el siguiente juego.',
        few: 'Cada tema tiene su historia. Aprende algunos y vuelve.',
      },
    },
  },
  de: {
    screenTitle: 'Klassiker lernen',
    quizTitle: 'Errate die Sinfonie',
    studioTitle: 'Studio',
    missing: (id: string) => `Es gibt kein Thema namens „${id}“.`,
    home: {
      lead: (themes: number) =>
        `${themes} Themen aus den großen Sinfonien. Hör jedes an, spiel es, lies es und schreib es dann als Code.`,
      stars: (stars: number, all: number) => `${stars} von ${all} Sternen`,
      levelStars: (stars: number, all: number) => `${stars} von ${all}`,
      quizAbout: 'Zehn Themen nach Gehör. Wie viele kennst du?',
      quizHint: 'Hör ein Thema und wähle die Sinfonie, aus der es stammt',
      lock: (stars: number, level: string) =>
        `Sammle ${stars} Sterne in ${level}, um es freizuschalten`,
      locked: 'Gesperrt',
    },
    theme: {
      modes: { listen: 'Hören', play: 'Spielen', read: 'Lesen', code: 'Code' },
      modesName: 'Art zu lernen',
      hints: {
        listen: 'Hör es bis zum Ende und folge den Noten, wie sie aufleuchten.',
        play: 'Die nächste Taste leuchtet. Spiel das Thema Note für Note.',
        read: 'Diesmal leuchtet nichts. Lies die erleuchtete Note im Notensystem und finde ihre Taste.',
        code: 'Dieselben Noten, wie das Studio sie schreibt. Lies jede im Notensystem ab, um die Lücken zu füllen.',
      },
      listen: 'Hören',
      listenSpoken: 'Das Thema hören',
      stop: 'Stopp',
      stopSpoken: 'Das Thema stoppen',
      seconds: (seconds: number) => `${seconds} s`,
      staffSpoken: (key: string, beats: number, unit: number, notes: number) =>
        `Das Thema im Notensystem, in ${key}, ${beats}/${unit}-Takt, ${notes} Noten`,
      story: 'Die Geschichte',
      openInStudio: 'Im Studio öffnen',
      studioAbout: 'Ändere die Noten, füge Drums hinzu, mach es zu deinem.',
    },
    keys: {
      glowLead: 'Spiel die leuchtende Taste.',
      staffLead: 'Spiel die erleuchtete Note im Notensystem.',
      noteOf: (note: number, total: number) => `Note ${note} von ${total}.`,
      wrongKeys: (count: number) =>
        pluralOf('de', count) === 'one' ? '1 falsche Taste' : `${count} falsche Tasten`,
      soFar: (wrongKeys: string) => `Bisher ${wrongKeys}.`,
      played: 'Bis zum Ende gespielt. Der Stern fürs Spielen gehört dir.',
      readClean: 'Ohne falsche Taste gelesen. Der Stern fürs Lesen gehört dir.',
      readWith: (wrongKeys: string) => `Mit ${wrongKeys} gelesen. Der Stern fürs Lesen gehört dir.`,
      tooMany: (wrongKeys: string, most: number) =>
        `${wrongKeys}. Mit ${most} oder weniger gibt es den Stern fürs Lesen.`,
      again: 'Noch einmal spielen',
    },
    code: {
      done: 'Alle Noten ausgefüllt. Der Stern für Code gehört dir.',
      which: (blank: number, total: number) =>
        `Welche Note leuchtet im Notensystem? Lücke ${blank} von ${total}.`,
      not: (note: string) => `Nicht ${note}.`,
      noteSpoken: (note: string) => `Die Note ${note}`,
    },
    quiz: {
      yourScore: 'Dein Ergebnis',
      score: (score: number, rounds: number) => `${score} von ${rounds}`,
      round: (round: number, rounds: number, right: number) =>
        `Runde ${round} von ${rounds} · ${right} richtig`,
      hearAgain: 'Noch einmal hören',
      hearAgainSpoken: 'Das Thema noch einmal hören',
      stop: 'Stopp',
      stopSpoken: 'Das Thema stoppen',
      question: 'Aus welcher Sinfonie stammt es?',
      right: 'Richtig.',
      notQuite: 'Nicht ganz.',
      next: 'Weiter',
      learn: 'Dieses Thema lernen',
      playAgain: 'Noch einmal spielen',
      verdicts: {
        all: 'Alle. Du kennst deine Sinfonien.',
        most: 'Ein feines Gehör. Lerne die verpassten und versuch es noch einmal.',
        some: 'Ein guter Anfang. Jedes gelernte Thema macht das nächste Spiel leichter.',
        few: 'Jedes Thema hier hat eine Geschichte. Lerne ein paar und komm dann wieder.',
      },
    },
  },
});
