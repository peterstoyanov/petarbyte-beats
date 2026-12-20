import { defineMessages } from '@/domain/i18n/locales';

/** The words of sharing a beat in every language. MIDI and WAV are named as every app names them. */
export const SHARE_MESSAGES = defineMessages({
  en: {
    title: 'Share',
    about: 'A link opens the beat in the web studio; MIDI opens in any DAW, WAV in any player.',
    copyLink: 'Copy link',
    copyLinkSpoken: 'Copy a link to the beat',
    copyCode: 'Copy code',
    copyCodeSpoken: 'Copy the code',
    midiSpoken: 'Share as MIDI',
    rendering: 'Rendering…',
    renderingSpoken: 'Rendering the WAV',
    wavSpoken: 'Share as WAV',
    codeCopied: 'Code copied.',
    linkCopied: 'Link copied. The whole beat is inside the link.',
    linkCopiedWithDrums:
      'Link copied. Your own sounds stay on this phone, so the web studio plays its own in their place.',
    linkCopiedWithOrchestra:
      'Link copied. The orchestra lives in the app, so the web studio plays its strings, flute, sax and brass in its place.',
    copyFailed: 'Could not copy. Try again.',
    shareFailed: 'Could not share the file. Try again.',
    renderFailed: 'Could not render the WAV. Try again.',
    noSharing: 'This device has no way to share a file.',
    midiTitle: 'Share the beat as MIDI',
    wavTitle: 'Share the beat as WAV',
  },
  bg: {
    title: 'Сподели',
    about:
      'Линкът отваря ритъма в уеб студиото; MIDI се отваря във всяка DAW програма, WAV във всеки плейър.',
    copyLink: 'Копирай линк',
    copyLinkSpoken: 'Копирай линк към ритъма',
    copyCode: 'Копирай кода',
    copyCodeSpoken: 'Копирай кода',
    midiSpoken: 'Сподели като MIDI',
    rendering: 'Създавам…',
    renderingSpoken: 'Създавам WAV файла',
    wavSpoken: 'Сподели като WAV',
    codeCopied: 'Кодът е копиран.',
    linkCopied: 'Линкът е копиран. Целият ритъм е вътре в линка.',
    linkCopiedWithDrums:
      'Линкът е копиран. Твоите звуци остават на този телефон, затова уеб студиото свири своите на тяхно място.',
    linkCopiedWithOrchestra:
      'Линкът е копиран. Оркестърът живее в приложението, затова уеб студиото свири на негово място своите струнни, флейта, саксофон и духови.',
    copyFailed: 'Не успях да копирам. Опитай пак.',
    shareFailed: 'Не успях да споделя файла. Опитай пак.',
    renderFailed: 'Не успях да създам WAV файла. Опитай пак.',
    noSharing: 'Това устройство няма как да споделя файлове.',
    midiTitle: 'Сподели ритъма като MIDI',
    wavTitle: 'Сподели ритъма като WAV',
  },
  es: {
    title: 'Compartir',
    about:
      'Un enlace abre el ritmo en el estudio web; MIDI se abre en cualquier DAW y WAV en cualquier reproductor.',
    copyLink: 'Copiar enlace',
    copyLinkSpoken: 'Copiar un enlace al ritmo',
    copyCode: 'Copiar código',
    copyCodeSpoken: 'Copiar el código',
    midiSpoken: 'Compartir como MIDI',
    rendering: 'Generando…',
    renderingSpoken: 'Generando el WAV',
    wavSpoken: 'Compartir como WAV',
    codeCopied: 'Código copiado.',
    linkCopied: 'Enlace copiado. Todo el ritmo va dentro del enlace.',
    linkCopiedWithDrums:
      'Enlace copiado. Tus propios sonidos se quedan en este teléfono, así que el estudio web toca los suyos en su lugar.',
    linkCopiedWithOrchestra:
      'Enlace copiado. La orquesta vive en la app, así que el estudio web toca en su lugar sus cuerdas, flauta, saxo y metales.',
    copyFailed: 'No se pudo copiar. Inténtalo de nuevo.',
    shareFailed: 'No se pudo compartir el archivo. Inténtalo de nuevo.',
    renderFailed: 'No se pudo generar el WAV. Inténtalo de nuevo.',
    noSharing: 'Este dispositivo no tiene forma de compartir un archivo.',
    midiTitle: 'Compartir el ritmo como MIDI',
    wavTitle: 'Compartir el ritmo como WAV',
  },
  de: {
    title: 'Teilen',
    about:
      'Ein Link öffnet den Beat im Webstudio; MIDI öffnet sich in jeder DAW, WAV in jedem Player.',
    copyLink: 'Link kopieren',
    copyLinkSpoken: 'Einen Link zum Beat kopieren',
    copyCode: 'Code kopieren',
    copyCodeSpoken: 'Code kopieren',
    midiSpoken: 'Als MIDI teilen',
    rendering: 'Wird erstellt…',
    renderingSpoken: 'WAV wird erstellt',
    wavSpoken: 'Als WAV teilen',
    codeCopied: 'Code kopiert.',
    linkCopied: 'Link kopiert. Der ganze Beat steckt im Link.',
    linkCopiedWithDrums:
      'Link kopiert. Deine eigenen Sounds bleiben auf diesem Telefon, darum spielt das Webstudio seine eigenen an ihrer Stelle.',
    linkCopiedWithOrchestra:
      'Link kopiert. Das Orchester lebt in der App, darum spielt das Webstudio an seiner Stelle seine Streicher, Flöte, Saxofon und Blechbläser.',
    copyFailed: 'Kopieren fehlgeschlagen. Versuche es noch einmal.',
    shareFailed: 'Die Datei konnte nicht geteilt werden. Versuche es noch einmal.',
    renderFailed: 'Die WAV konnte nicht erstellt werden. Versuche es noch einmal.',
    noSharing: 'Dieses Gerät kann keine Dateien teilen.',
    midiTitle: 'Beat als MIDI teilen',
    wavTitle: 'Beat als WAV teilen',
  },
});
