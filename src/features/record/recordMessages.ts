import { defineMessages } from '@/domain/i18n/locales';
import type { TakeRole } from '@/domain/recording/guidedTakes';

import type { TakeStatus } from './useSoundRecording';

type SpokenStatus = Exclude<TakeStatus['status'], 'kept'>;
type Forgetting = 'kept' | 'forgotten' | 'failed';

/**
 * The words of recording your own sounds in every language. The sound wanted for each role is
 * told with things found around any home.
 */
export const RECORD_MESSAGES = defineMessages({
  en: {
    title: 'Your sounds',
    kicker: 'Your sounds',
    headline: 'Make any sound',
    lead: 'Knock, clap, tap a cup, click your tongue. Each sound goes where it fits in the beat.',
    record: 'Record',
    stopRecording: 'Stop recording',
    statuses: {
      ready: 'Tap the button, make one sound, and tap again.',
      recording: 'Listening. Make the sound now.',
      'too-quiet': 'That was too quiet to use. Hold the phone closer and try again.',
      'no-microphone': 'The app cannot hear you. Let it use the microphone in Settings.',
      failed: 'The microphone did not record. Try again.',
    } satisfies Record<SpokenStatus, string>,
    soundedLike: (role: TakeRole) =>
      `That sounded like ${{ low: 'a low thump', snap: 'a sharp crack', tick: 'a short tick' }[role]}.`,
    openSettings: 'Open Settings',
    makeBeats: 'Make beats',
    privacy:
      'A drum plays wherever there is no sound of yours. Your sounds stay on this phone; nothing is uploaded.',
    roles: { low: 'low', snap: 'snap', tick: 'tick' } satisfies Record<TakeRole, string>,
    wanted: {
      low: 'A low thump',
      snap: 'A sharp crack',
      tick: 'A short tick',
    } satisfies Record<TakeRole, string>,
    hints: {
      low: 'Knock on a table, tap the bottom of a cup, or say "boom".',
      snap: 'Clap, snap your fingers, or slap a book shut.',
      tick: 'Tap a glass with a spoon, click your tongue, or say "ts".',
    } satisfies Record<TakeRole, string>,
    waveform: 'The waveform of the take',
    play: 'Play',
    playRole: (role: string) => `Play the ${role}`,
    moveTo: (role: string) => `To ${role}`,
    moveRole: (role: string, next: string) => `Move the ${role} to the ${next}`,
    delete: 'Delete',
    deleteRole: (role: string) => `Delete the ${role}`,
    forget: {
      states: {
        kept: 'The sounds you record or bring in stay on this phone, and are never uploaded.',
        forgotten: 'Your sounds are deleted.',
        failed: 'Your sounds could not be deleted. Try again.',
      } satisfies Record<Forgetting, string>,
      ask: 'Delete your sounds?',
      askAbout:
        'Every sound you recorded or brought in goes. Beats that used them play the app’s own sounds in their place.',
      cancel: 'Cancel',
      delete: 'Delete',
      button: 'Delete my sounds',
    },
  },
  bg: {
    title: 'Твоите звуци',
    kicker: 'Твоите звуци',
    headline: 'Издай какъвто и да е звук',
    lead: 'Почукай, пляскай, чукни чаша, цъкни с език. Всеки звук отива там, където му е мястото в ритъма.',
    record: 'Запис',
    stopRecording: 'Спри записа',
    statuses: {
      ready: 'Докосни бутона, издай един звук и докосни пак.',
      recording: 'Слушам. Издай звука сега.',
      'too-quiet': 'Беше твърде тихо. Приближи телефона и опитай пак.',
      'no-microphone': 'Приложението не те чува. Разреши му микрофона в Настройки.',
      failed: 'Микрофонът не записа. Опитай пак.',
    },
    soundedLike: (role: TakeRole) =>
      `Прозвуча като ${{ low: 'нисък удар', snap: 'остър плясък', tick: 'кратко тиктакане' }[role]}.`,
    openSettings: 'Отвори Настройки',
    makeBeats: 'Направи ритми',
    privacy:
      'Където няма твой звук, свири барабан. Звуците ти остават на този телефон; нищо не се качва.',
    roles: { low: 'Нисък', snap: 'Плясък', tick: 'Тик' },
    wanted: {
      low: 'Нисък удар',
      snap: 'Остър плясък',
      tick: 'Кратко тиктакане',
    },
    hints: {
      low: 'Почукай по маса, чукни дъното на чаша или кажи „бум“.',
      snap: 'Пляскай, щракни с пръсти или затвори рязко книга.',
      tick: 'Чукни чаша с лъжичка, цъкни с език или кажи „тс“.',
    },
    waveform: 'Звуковата вълна на записа',
    play: 'Пусни',
    playRole: (role: string) => `Пусни „${role}“`,
    moveTo: (role: string) => `Към „${role}“`,
    moveRole: (role: string, next: string) => `Премести „${role}“ в „${next}“`,
    delete: 'Изтрий',
    deleteRole: (role: string) => `Изтрий „${role}“`,
    forget: {
      states: {
        kept: 'Звуците, които записваш или внасяш, остават на този телефон и никога не се качват.',
        forgotten: 'Звуците ти са изтрити.',
        failed: 'Звуците ти не можаха да се изтрият. Опитай пак.',
      },
      ask: 'Да изтрия ли звуците ти?',
      askAbout:
        'Изчезва всеки звук, който си записал или внесъл. Ритмите, които ги ползват, свирят на тяхно място звуците на приложението.',
      cancel: 'Отказ',
      delete: 'Изтрий',
      button: 'Изтрий звуците ми',
    },
  },
  es: {
    title: 'Tus sonidos',
    kicker: 'Tus sonidos',
    headline: 'Haz cualquier sonido',
    lead: 'Golpea, aplaude, toca una taza, chasquea la lengua. Cada sonido va donde encaja en el ritmo.',
    record: 'Grabar',
    stopRecording: 'Detener la grabación',
    statuses: {
      ready: 'Toca el botón, haz un sonido y vuelve a tocar.',
      recording: 'Escuchando. Haz el sonido ahora.',
      'too-quiet': 'Fue demasiado bajo. Acerca el teléfono e inténtalo de nuevo.',
      'no-microphone': 'La app no te oye. Permítele usar el micrófono en Ajustes.',
      failed: 'El micrófono no grabó. Inténtalo de nuevo.',
    },
    soundedLike: (role: TakeRole) =>
      `Sonó como ${{ low: 'un golpe grave', snap: 'un chasquido seco', tick: 'un tic corto' }[role]}.`,
    openSettings: 'Abrir Ajustes',
    makeBeats: 'Hacer ritmos',
    privacy:
      'Donde no hay un sonido tuyo suena un tambor. Tus sonidos se quedan en este teléfono; no se sube nada.',
    roles: { low: 'Grave', snap: 'Chasquido', tick: 'Tic' },
    wanted: {
      low: 'Un golpe grave',
      snap: 'Un chasquido seco',
      tick: 'Un tic corto',
    },
    hints: {
      low: 'Golpea una mesa, el fondo de una taza o di «bum».',
      snap: 'Aplaude, chasquea los dedos o cierra un libro de golpe.',
      tick: 'Toca un vaso con una cuchara, chasquea la lengua o di «ts».',
    },
    waveform: 'La forma de onda de la toma',
    play: 'Reproducir',
    playRole: (role: string) => `Reproducir «${role}»`,
    moveTo: (role: string) => `A «${role}»`,
    moveRole: (role: string, next: string) => `Mover «${role}» a «${next}»`,
    delete: 'Eliminar',
    deleteRole: (role: string) => `Eliminar «${role}»`,
    forget: {
      states: {
        kept: 'Los sonidos que grabas o traes se quedan en este teléfono y nunca se suben.',
        forgotten: 'Tus sonidos se han eliminado.',
        failed: 'No se pudieron eliminar tus sonidos. Inténtalo de nuevo.',
      },
      ask: '¿Eliminar tus sonidos?',
      askAbout:
        'Se va cada sonido que grabaste o trajiste. Los ritmos que los usaban tocan los sonidos de la app en su lugar.',
      cancel: 'Cancelar',
      delete: 'Eliminar',
      button: 'Eliminar mis sonidos',
    },
  },
  de: {
    title: 'Deine Sounds',
    kicker: 'Deine Sounds',
    headline: 'Mach irgendein Geräusch',
    lead: 'Klopfen, klatschen, an eine Tasse tippen, mit der Zunge schnalzen. Jeder Sound kommt dahin, wo er in den Beat passt.',
    record: 'Aufnehmen',
    stopRecording: 'Aufnahme stoppen',
    statuses: {
      ready: 'Tippe auf den Knopf, mach ein Geräusch und tippe noch einmal.',
      recording: 'Ich höre zu. Mach das Geräusch jetzt.',
      'too-quiet': 'Das war zu leise. Halte das Telefon näher und versuche es noch einmal.',
      'no-microphone': 'Die App hört dich nicht. Erlaube ihr das Mikrofon in den Einstellungen.',
      failed: 'Das Mikrofon hat nicht aufgenommen. Versuche es noch einmal.',
    },
    soundedLike: (role: TakeRole) =>
      `Das klang wie ${{ low: 'ein tiefer Schlag', snap: 'ein scharfer Knall', tick: 'ein kurzes Ticken' }[role]}.`,
    openSettings: 'Einstellungen öffnen',
    makeBeats: 'Beats machen',
    privacy:
      'Wo kein Sound von dir ist, spielt eine Trommel. Deine Sounds bleiben auf diesem Telefon; nichts wird hochgeladen.',
    roles: { low: 'Tief', snap: 'Knall', tick: 'Tick' },
    wanted: {
      low: 'Ein tiefer Schlag',
      snap: 'Ein scharfer Knall',
      tick: 'Ein kurzes Ticken',
    },
    hints: {
      low: 'Klopf auf einen Tisch, tipp auf den Boden einer Tasse oder sag „bumm“.',
      snap: 'Klatsch, schnipp mit den Fingern oder schlag ein Buch zu.',
      tick: 'Tipp mit einem Löffel an ein Glas, schnalz mit der Zunge oder sag „ts“.',
    },
    waveform: 'Die Wellenform der Aufnahme',
    play: 'Abspielen',
    playRole: (role: string) => `„${role}“ abspielen`,
    moveTo: (role: string) => `Zu „${role}“`,
    moveRole: (role: string, next: string) => `„${role}“ zu „${next}“ verschieben`,
    delete: 'Löschen',
    deleteRole: (role: string) => `„${role}“ löschen`,
    forget: {
      states: {
        kept: 'Die Sounds, die du aufnimmst oder importierst, bleiben auf diesem Telefon und werden nie hochgeladen.',
        forgotten: 'Deine Sounds sind gelöscht.',
        failed: 'Deine Sounds konnten nicht gelöscht werden. Versuche es noch einmal.',
      },
      ask: 'Deine Sounds löschen?',
      askAbout:
        'Jeder Sound, den du aufgenommen oder importiert hast, verschwindet. Beats, die sie benutzt haben, spielen an ihrer Stelle die Sounds der App.',
      cancel: 'Abbrechen',
      delete: 'Löschen',
      button: 'Meine Sounds löschen',
    },
  },
});
