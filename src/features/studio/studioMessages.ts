import { defineMessages } from '@/domain/i18n/locales';

import type { StepLook } from './rack/stepLooks';
import type { StudioView } from './StudioTabs';

/**
 * The studio's own words in every language: its views, its notices, the beat, the mixer and the
 * rename dialog. Channel and pattern names are the song's code, so they are never translated.
 */
export const STUDIO_MESSAGES = defineMessages({
  en: {
    title: 'Studio',
    missing: (id: string) => `There is no song called “${id}”.`,
    draft: {
      title: 'Your song',
      opening: 'Opening your song',
      none: 'There is no song in progress. Open one to start.',
      broken: (problem: string) => `Your song could not be opened: ${problem}`,
      discard: 'Discard it',
    },
    views: {
      rack: 'Beat',
      roll: 'Notes',
      song: 'Song',
      mixer: 'Mix',
      code: 'Code',
    } satisfies Record<StudioView, string>,
    bars: 'Bar',
    bar: (bar: number) => `Bar ${bar}`,
    recordingOn: 'Recording: while it plays, tap a drum’s name or a piano roll key in time.',
    recordingOff: 'Recording off.',
    pianoMissing: 'The piano recordings did not load, so the piano is silent.',
    recordingsMissing:
      'Some of your sounds are no longer on this phone, so the app’s own play in their place.',
    playbackFailed: 'Playback stopped because of an error. Try again.',
    step: (step: number, steps: number) => `Step ${step} of ${steps}`,
    addChannel: 'Add a channel',
    rack: {
      addChannel: 'Add channel',
      hint: 'Tap a step to add a hit; hold it for a loud one. Tap a drum’s name to hear it, an instrument’s to draw its notes; hold a name for its settings. Hold a mute light to solo.',
      mute: (id: string) => `Mute ${id}`,
      soloed: 'soloed',
      solo: 'Solo',
      settings: 'Settings',
      step: (channel: string, step: number) => `${channel}, step ${step}`,
      loudHit: 'Set a loud hit',
      looks: { rest: 'rest', hit: 'hit', loud: 'loud hit', held: 'held' } satisfies Record<
        StepLook,
        string
      >,
      notes: (id: string, notes: number) =>
        `${id}, ${notes === 1 ? '1 note' : `${notes} notes`} in this pattern`,
    },
    mixer: {
      channels: 'Channels',
      none: 'No channels yet. Add one in the rack.',
      master: 'Master',
      opensSettings: 'Opens its settings',
      mute: (id: string) => `Mute ${id}`,
      solo: (id: string) => `Solo ${id}`,
    },
    rename: {
      title: (name: string) => `Rename ${name}`,
      invalid: 'A name is one word, of letters, digits and _, not starting with a digit.',
      taken: 'A pattern or a channel already has that name.',
      cancel: 'Cancel',
      save: 'Save',
    },
  },
  bg: {
    title: 'Студио',
    missing: (id: string) => `Няма песен с име „${id}“.`,
    draft: {
      title: 'Твоята песен',
      opening: 'Отварям песента ти',
      none: 'Няма започната песен. Отвори някоя, за да започнеш.',
      broken: (problem: string) => `Песента ти не можа да се отвори: ${problem}`,
      discard: 'Изхвърли я',
    },
    views: {
      rack: 'Ритъм',
      roll: 'Ноти',
      song: 'Песен',
      mixer: 'Микс',
      code: 'Код',
    },
    bars: 'Такт',
    bar: (bar: number) => `Такт ${bar}`,
    recordingOn:
      'Запис: докато свири, докосвай в ритъм името на барабан или клавиш от пиано ролката.',
    recordingOff: 'Записът е спрян.',
    pianoMissing: 'Записите на пианото не се заредиха, затова пианото мълчи.',
    recordingsMissing:
      'Някои от твоите звуци вече не са на този телефон, затова на тяхно място свирят звуците на приложението.',
    playbackFailed: 'Музиката спря заради грешка. Опитай пак.',
    step: (step: number, steps: number) => `Стъпка ${step} от ${steps}`,
    addChannel: 'Добави канал',
    rack: {
      addChannel: 'Добави канал',
      hint: 'Докосни стъпка, за да добавиш удар; задръж за силен. Докосни името на барабан, за да го чуеш, на инструмент, за да рисуваш нотите му; задръж име за настройките му. Задръж светлинката, за да е само той.',
      mute: (id: string) => `Заглуши ${id}`,
      soloed: 'само той',
      solo: 'Само той',
      settings: 'Настройки',
      step: (channel: string, step: number) => `${channel}, стъпка ${step}`,
      loudHit: 'Силен удар',
      looks: { rest: 'пауза', hit: 'удар', loud: 'силен удар', held: 'задържана' },
      notes: (id: string, notes: number) =>
        `${id}, ${notes === 1 ? '1 нота' : `${notes} ноти`} в този патерн`,
    },
    mixer: {
      channels: 'Канали',
      none: 'Още няма канали. Добави от ритъма.',
      master: 'Общо',
      opensSettings: 'Отваря настройките му',
      mute: (id: string) => `Заглуши ${id}`,
      solo: (id: string) => `Само ${id}`,
    },
    rename: {
      title: (name: string) => `Преименувай ${name}`,
      invalid: 'Името е една дума от латински букви, цифри и _, която не започва с цифра.',
      taken: 'Патерн или канал вече носи това име.',
      cancel: 'Отказ',
      save: 'Запази',
    },
  },
  es: {
    title: 'Estudio',
    missing: (id: string) => `No hay ninguna canción llamada «${id}».`,
    draft: {
      title: 'Tu canción',
      opening: 'Abriendo tu canción',
      none: 'No hay ninguna canción en curso. Abre una para empezar.',
      broken: (problem: string) => `No se pudo abrir tu canción: ${problem}`,
      discard: 'Descartarla',
    },
    views: {
      rack: 'Ritmo',
      roll: 'Notas',
      song: 'Canción',
      mixer: 'Mezcla',
      code: 'Código',
    },
    bars: 'Compás',
    bar: (bar: number) => `Compás ${bar}`,
    recordingOn:
      'Grabando: mientras suena, toca a tiempo el nombre de un tambor o una tecla del piano roll.',
    recordingOff: 'Grabación desactivada.',
    pianoMissing: 'Las grabaciones del piano no se cargaron, así que el piano no suena.',
    recordingsMissing:
      'Algunos de tus sonidos ya no están en este teléfono, así que suenan los de la app en su lugar.',
    playbackFailed: 'La reproducción se detuvo por un error. Inténtalo de nuevo.',
    step: (step: number, steps: number) => `Paso ${step} de ${steps}`,
    addChannel: 'Añadir un canal',
    rack: {
      addChannel: 'Añadir canal',
      hint: 'Toca un paso para añadir un golpe; mantenlo para uno fuerte. Toca el nombre de un tambor para oírlo, el de un instrumento para dibujar sus notas; mantén un nombre para sus ajustes. Mantén una luz de silencio para dejarlo solo.',
      mute: (id: string) => `Silenciar ${id}`,
      soloed: 'en solo',
      solo: 'Solo',
      settings: 'Ajustes',
      step: (channel: string, step: number) => `${channel}, paso ${step}`,
      loudHit: 'Poner un golpe fuerte',
      looks: { rest: 'silencio', hit: 'golpe', loud: 'golpe fuerte', held: 'sostenido' },
      notes: (id: string, notes: number) =>
        `${id}, ${notes === 1 ? '1 nota' : `${notes} notas`} en este patrón`,
    },
    mixer: {
      channels: 'Canales',
      none: 'Aún no hay canales. Añade uno en el ritmo.',
      master: 'Máster',
      opensSettings: 'Abre sus ajustes',
      mute: (id: string) => `Silenciar ${id}`,
      solo: (id: string) => `${id} en solo`,
    },
    rename: {
      title: (name: string) => `Renombrar ${name}`,
      invalid:
        'Un nombre es una sola palabra, de letras sin acentos, dígitos y _, que no empieza por un dígito.',
      taken: 'Un patrón o un canal ya tiene ese nombre.',
      cancel: 'Cancelar',
      save: 'Guardar',
    },
  },
  de: {
    title: 'Studio',
    missing: (id: string) => `Es gibt keinen Song namens „${id}“.`,
    draft: {
      title: 'Dein Song',
      opening: 'Dein Song wird geöffnet',
      none: 'Es ist kein Song in Arbeit. Öffne einen, um anzufangen.',
      broken: (problem: string) => `Dein Song konnte nicht geöffnet werden: ${problem}`,
      discard: 'Verwerfen',
    },
    views: {
      rack: 'Beat',
      roll: 'Noten',
      song: 'Song',
      mixer: 'Mix',
      code: 'Code',
    },
    bars: 'Takt',
    bar: (bar: number) => `Takt ${bar}`,
    recordingOn:
      'Aufnahme: Tippe beim Abspielen im Takt auf den Namen einer Trommel oder eine Taste der Pianorolle.',
    recordingOff: 'Aufnahme aus.',
    pianoMissing: 'Die Klavieraufnahmen wurden nicht geladen, darum bleibt das Klavier stumm.',
    recordingsMissing:
      'Einige deiner Sounds sind nicht mehr auf diesem Telefon, darum spielen die der App an ihrer Stelle.',
    playbackFailed: 'Die Wiedergabe wurde wegen eines Fehlers gestoppt. Versuche es noch einmal.',
    step: (step: number, steps: number) => `Schritt ${step} von ${steps}`,
    addChannel: 'Kanal hinzufügen',
    rack: {
      addChannel: 'Kanal hinzufügen',
      hint: 'Tippe auf einen Schritt für einen Schlag, halte ihn für einen lauten. Tippe auf den Namen einer Trommel, um sie zu hören, auf den eines Instruments, um seine Noten zu zeichnen; halte einen Namen für seine Einstellungen. Halte ein Stummlicht für Solo.',
      mute: (id: string) => `${id} stummschalten`,
      soloed: 'solo',
      solo: 'Solo',
      settings: 'Einstellungen',
      step: (channel: string, step: number) => `${channel}, Schritt ${step}`,
      loudHit: 'Lauten Schlag setzen',
      looks: { rest: 'Pause', hit: 'Schlag', loud: 'lauter Schlag', held: 'gehalten' },
      notes: (id: string, notes: number) =>
        `${id}, ${notes === 1 ? '1 Note' : `${notes} Noten`} in diesem Pattern`,
    },
    mixer: {
      channels: 'Kanäle',
      none: 'Noch keine Kanäle. Füge einen im Beat hinzu.',
      master: 'Master',
      opensSettings: 'Öffnet seine Einstellungen',
      mute: (id: string) => `${id} stummschalten`,
      solo: (id: string) => `${id} solo`,
    },
    rename: {
      title: (name: string) => `${name} umbenennen`,
      invalid:
        'Ein Name ist ein Wort aus Buchstaben ohne Umlaute, Ziffern und _, das nicht mit einer Ziffer beginnt.',
      taken: 'Ein Pattern oder ein Kanal hat diesen Namen schon.',
      cancel: 'Abbrechen',
      save: 'Sichern',
    },
  },
});
