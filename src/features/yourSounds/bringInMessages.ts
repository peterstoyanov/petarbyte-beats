import { defineMessages } from '@/domain/i18n/locales';

import type { BringInProblem } from './bringIn';

/** Why a file could not be brought in, in every language. */
export const BRING_IN_MESSAGES = defineMessages({
  en: {
    problem: (problem: BringInProblem): string => {
      switch (problem.kind) {
        case 'notSoundFont':
          return 'This file is not a SoundFont.';
        case 'compressed':
          return 'This SoundFont keeps its recordings compressed (SF3). Save it as an SF2 file first.';
        case 'incomplete':
          return 'This SoundFont is incomplete.';
        case 'noInstruments':
          return 'This SoundFont has no instruments.';
        case 'notSound':
          return 'This file is not a sound the phone can play. Try WAV, AIFF, MP3, M4A or a SoundFont (.sf2).';
        case 'silent':
          return 'This file is silent.';
        case 'unreadable':
          return 'The file could not be read. Try another, or the same file saved again.';
        case 'noRecordings':
          return `"${problem.preset}" has no recordings to play.`;
        case 'tooLarge':
          return `"${problem.preset}" is too large for a phone to play. Pick a smaller one.`;
      }
    },
  },
  bg: {
    problem: (problem: BringInProblem): string => {
      switch (problem.kind) {
        case 'notSoundFont':
          return 'Този файл не е SoundFont.';
        case 'compressed':
          return 'Този SoundFont пази записите си компресирани (SF3). Запази го първо като SF2.';
        case 'incomplete':
          return 'Този SoundFont е непълен.';
        case 'noInstruments':
          return 'В този SoundFont няма инструменти.';
        case 'notSound':
          return 'Телефонът не може да пусне този файл. Опитай WAV, AIFF, MP3, M4A или SoundFont (.sf2).';
        case 'silent':
          return 'Този файл е тих.';
        case 'unreadable':
          return 'Файлът не се прочете. Опитай друг или същия, записан отново.';
        case 'noRecordings':
          return `„${problem.preset}“ няма записи, които да свири.`;
        case 'tooLarge':
          return `„${problem.preset}“ е твърде голям за телефон. Избери по-малък.`;
      }
    },
  },
  es: {
    problem: (problem: BringInProblem): string => {
      switch (problem.kind) {
        case 'notSoundFont':
          return 'Este archivo no es un SoundFont.';
        case 'compressed':
          return 'Este SoundFont guarda sus grabaciones comprimidas (SF3). Guárdalo primero como SF2.';
        case 'incomplete':
          return 'Este SoundFont está incompleto.';
        case 'noInstruments':
          return 'Este SoundFont no tiene instrumentos.';
        case 'notSound':
          return 'El teléfono no puede reproducir este archivo. Prueba WAV, AIFF, MP3, M4A o un SoundFont (.sf2).';
        case 'silent':
          return 'Este archivo está en silencio.';
        case 'unreadable':
          return 'No se pudo leer el archivo. Prueba otro, o el mismo guardado de nuevo.';
        case 'noRecordings':
          return `«${problem.preset}» no tiene grabaciones que tocar.`;
        case 'tooLarge':
          return `«${problem.preset}» es demasiado grande para un teléfono. Elige uno más pequeño.`;
      }
    },
  },
  de: {
    problem: (problem: BringInProblem): string => {
      switch (problem.kind) {
        case 'notSoundFont':
          return 'Diese Datei ist kein SoundFont.';
        case 'compressed':
          return 'Dieses SoundFont speichert seine Aufnahmen komprimiert (SF3). Speichere es zuerst als SF2.';
        case 'incomplete':
          return 'Dieses SoundFont ist unvollständig.';
        case 'noInstruments':
          return 'Dieses SoundFont hat keine Instrumente.';
        case 'notSound':
          return 'Das Telefon kann diese Datei nicht abspielen. Versuche WAV, AIFF, MP3, M4A oder ein SoundFont (.sf2).';
        case 'silent':
          return 'Diese Datei ist stumm.';
        case 'unreadable':
          return 'Die Datei konnte nicht gelesen werden. Versuche eine andere oder dieselbe neu gespeichert.';
        case 'noRecordings':
          return `„${problem.preset}“ hat keine Aufnahmen zum Spielen.`;
        case 'tooLarge':
          return `„${problem.preset}“ ist zu groß für ein Telefon. Wähle ein kleineres.`;
      }
    },
  },
});
