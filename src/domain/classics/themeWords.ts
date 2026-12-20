import type { Locale } from '@/domain/i18n/locales';

import { keyName } from './keySignature';
import type { Letter } from './melody';
import {
  COMPOSERS,
  type THEME_SOURCES,
  type ComposerId,
  type KeySignature,
  type ThemeSource,
} from './themes';
import { THEME_STORIES, type Translated } from './themeStories';

type Nickname = NonNullable<
  Extract<(typeof THEME_SOURCES)[number], { nickname: string }>['nickname']
>;
type Accidental = 'flat' | 'sharp' | undefined;
type Mode = KeySignature['mode'];

/** A composer's name in full and as on a card, in the languages that write it differently. */
type ComposerWords = { readonly name: string; readonly short: string };

const COMPOSER_WORDS: Record<Translated, Partial<Record<ComposerId, ComposerWords>>> = {
  bg: {
    beethoven: { name: 'Лудвиг ван Бетовен', short: 'Бетовен' },
    mozart: { name: 'Волфганг Амадеус Моцарт', short: 'Моцарт' },
    haydn: { name: 'Йозеф Хайдн', short: 'Хайдн' },
    schubert: { name: 'Франц Шуберт', short: 'Шуберт' },
    brahms: { name: 'Йоханес Брамс', short: 'Брамс' },
    tchaikovsky: { name: 'Пьотр Илич Чайковски', short: 'Чайковски' },
    dvorak: { name: 'Антонин Дворжак', short: 'Дворжак' },
    berlioz: { name: 'Ектор Берлиоз', short: 'Берлиоз' },
    mahler: { name: 'Густав Малер', short: 'Малер' },
  },
  es: {
    tchaikovsky: { name: 'Piotr Ilich Chaikovski', short: 'Chaikovski' },
  },
  de: {
    tchaikovsky: { name: 'Pjotr Iljitsch Tschaikowsky', short: 'Tschaikowsky' },
  },
};

const NICKNAMES: Record<Translated, Record<Nickname, string>> = {
  bg: {
    Choral: 'Хорова',
    Drumroll: 'С тремолото на тимпаните',
    Eroica: 'Героична',
    Farewell: 'Прощална',
    'From the New World': 'Из Новия свят',
    Jupiter: 'Юпитер',
    London: 'Лондонска',
    Paris: 'Парижка',
    Pastoral: 'Пасторална',
    Pathétique: 'Патетична',
    Surprise: 'Изненада',
    'The Great': 'Голямата',
    Titan: 'Титан',
    Unfinished: 'Недовършената',
  },
  es: {
    Choral: 'Coral',
    Drumroll: 'Redoble de timbal',
    Eroica: 'Heroica',
    Farewell: 'Los adioses',
    'From the New World': 'Del Nuevo Mundo',
    Jupiter: 'Júpiter',
    London: 'Londres',
    Paris: 'París',
    Pastoral: 'Pastoral',
    Pathétique: 'Patética',
    Surprise: 'La sorpresa',
    'The Great': 'La Grande',
    Titan: 'Titán',
    Unfinished: 'Inacabada',
  },
  de: {
    Choral: 'Chorsinfonie',
    Drumroll: 'Mit dem Paukenwirbel',
    Eroica: 'Eroica',
    Farewell: 'Abschiedssinfonie',
    'From the New World': 'Aus der Neuen Welt',
    Jupiter: 'Jupiter',
    London: 'Londoner',
    Paris: 'Pariser',
    Pastoral: 'Pastorale',
    Pathétique: 'Pathétique',
    Surprise: 'Mit dem Paukenschlag',
    'The Great': 'Die Große',
    Titan: 'Titan',
    Unfinished: 'Die Unvollendete',
  },
};

/** The one symphony here known by a title rather than a number. */
const FANTASTIQUE = 'Symphonie fantastique';
const FANTASTIQUE_TITLES: Record<Locale, string> = {
  en: FANTASTIQUE,
  bg: 'Фантастична симфония',
  es: 'Sinfonía fantástica',
  de: FANTASTIQUE,
};

const SOLFEGE: Record<'bg' | 'es', Record<Letter, string>> = {
  bg: { C: 'до', D: 'ре', E: 'ми', F: 'фа', G: 'сол', A: 'ла', B: 'си' },
  es: { C: 'do', D: 're', E: 'mi', F: 'fa', G: 'sol', A: 'la', B: 'si' },
};

/** A key's name: "E-flat major", "ми бемол мажор", "mi bemol mayor", "Es-Dur". */
const keyWords = (locale: Locale, letter: Letter, accidental: Accidental, mode: Mode): string => {
  switch (locale) {
    case 'en':
      return `${letter}${accidental === undefined ? '' : `-${accidental}`} ${mode}`;
    case 'bg':
      return [
        SOLFEGE.bg[letter],
        accidental === 'flat' ? 'бемол' : accidental === 'sharp' ? 'диез' : undefined,
        mode === 'major' ? 'мажор' : 'минор',
      ]
        .filter((word) => word !== undefined)
        .join(' ');
    case 'es':
      return [
        SOLFEGE.es[letter],
        accidental === 'flat' ? 'bemol' : accidental === 'sharp' ? 'sostenido' : undefined,
        mode === 'major' ? 'mayor' : 'menor',
      ]
        .filter((word) => word !== undefined)
        .join(' ');
    case 'de': {
      const tonic = germanTonic(letter, accidental);
      return mode === 'major' ? `${tonic}-Dur` : `${tonic.toLowerCase()}-Moll`;
    }
  }
};

/** German names B "H", B-flat "B", and adds -es and -is for flats and sharps: Es, As, Fis. */
const germanTonic = (letter: Letter, accidental: Accidental): string => {
  if (accidental === undefined) return letter === 'B' ? 'H' : letter;
  if (accidental === 'sharp') return `${letter === 'B' ? 'H' : letter}is`;
  if (letter === 'B') return 'B';
  return letter === 'E' || letter === 'A' ? `${letter}s` : `${letter}es`;
};

const LETTER_LIST = ['A', 'B', 'C', 'D', 'E', 'F', 'G'] as const satisfies readonly Letter[];
const isLetter = (value: string | undefined): value is Letter =>
  LETTER_LIST.some((letter) => letter === value);

type ReadKey = { readonly letter: Letter; readonly accidental: Accidental; readonly mode: Mode };

/** A key from its parts as text, as "E" "flat" "major", or undefined if they are not one. */
const readKey = (
  letter: string | undefined,
  accidental: string | undefined,
  mode: string | undefined,
): ReadKey | undefined => {
  if (!isLetter(letter) || (mode !== 'major' && mode !== 'minor')) return undefined;
  if (accidental === 'flat' || accidental === 'b') return { letter, accidental: 'flat', mode };
  if (accidental === 'sharp' || accidental === '#') return { letter, accidental: 'sharp', mode };
  return { letter, accidental: undefined, mode };
};

const WORK_PATTERN = /^Symphony No\. (\d+) in ([A-G])(?:-(flat|sharp))? (major|minor)$/u;
const KEY_PATTERN = /^([A-G])([b#]?) (major|minor)$/u;

/** A numbered symphony read from its English title, or undefined for one known by a name. */
const numberedWork = (work: string): { number: string; key: ReadKey } | undefined => {
  const [, number, letter, accidental, mode] = WORK_PATTERN.exec(work) ?? [];
  const key = readKey(letter, accidental, mode);
  return number === undefined || key === undefined ? undefined : { number, key };
};

const keyOf = ({ letter, accidental, mode }: ReadKey, locale: Locale): string =>
  keyWords(locale, letter, accidental, mode);

/** "Symphony No. 5", "Симфония № 5", "Sinfonía n.º 5", "Sinfonie Nr. 5". */
const SYMPHONY_NUMBER: Record<Locale, (number: string) => string> = {
  en: (number) => `Symphony No. ${number}`,
  bg: (number) => `Симфония № ${number}`,
  es: (number) => `Sinfonía n.º ${number}`,
  de: (number) => `Sinfonie Nr. ${number}`,
};

/** The number and the key put together, as each language writes a symphony's title. */
const SYMPHONY_TITLE: Record<Locale, (symphony: string, key: string) => string> = {
  en: (symphony, key) => `${symphony} in ${key}`,
  // Bulgarian says «във» before a word that starts with в or ф: «във фа мажор».
  bg: (symphony, key) => `${symphony} ${/^[вф]/u.test(key) ? 'във' : 'в'} ${key}`,
  es: (symphony, key) => `${symphony} en ${key}`,
  de: (symphony, key) => `${symphony} ${key}`,
};

/** A nickname set beside the title, in the quotation marks of each language. */
const WITH_NICKNAME: Record<Locale, (work: string, nickname: string) => string> = {
  en: (work, nickname) => `${work}, ${nickname}`,
  bg: (work, nickname) => `${work} „${nickname}“`,
  es: (work, nickname) => `${work} «${nickname}»`,
  de: (work, nickname) => `${work} „${nickname}“`,
};

/** The composer's full name: "Pyotr Ilyich Tchaikovsky", "Пьотр Илич Чайковски". */
export const composerName = (composer: ComposerId, locale: Locale): string =>
  (locale === 'en' ? undefined : COMPOSER_WORDS[locale][composer]?.name) ??
  COMPOSERS[composer].name;

/** The composer's name as on a card: "Beethoven", "Бетовен". */
export const composerShort = (composer: ComposerId, locale: Locale): string =>
  (locale === 'en' ? undefined : COMPOSER_WORDS[locale][composer]?.short) ??
  COMPOSERS[composer].short;

const isNickname = (value: string): value is Nickname => Object.hasOwn(NICKNAMES.bg, value);

/** The theme's nickname in a language, if it has one: "Eroica", "Героична", "Heroica". */
export const nicknameIn = (theme: ThemeSource, locale: Locale): string | undefined => {
  const { nickname } = theme;
  if (nickname === undefined || locale === 'en' || !isNickname(nickname)) return nickname;
  return NICKNAMES[locale][nickname];
};

/** The symphony without its key: "Symphony No. 5", "Фантастична симфония". */
export const shortWorkIn = (theme: ThemeSource, locale: Locale): string => {
  const numbered = numberedWork(theme.work);
  if (numbered !== undefined) return SYMPHONY_NUMBER[locale](numbered.number);
  return theme.work === FANTASTIQUE ? FANTASTIQUE_TITLES[locale] : theme.work;
};

/** The symphony in full, with its key and nickname: "Симфония № 3 в ми бемол мажор „Героична“". */
export const workTitleIn = (theme: ThemeSource, locale: Locale): string => {
  const numbered = numberedWork(theme.work);
  const work =
    numbered === undefined
      ? shortWorkIn(theme, locale)
      : SYMPHONY_TITLE[locale](
          SYMPHONY_NUMBER[locale](numbered.number),
          keyOf(numbered.key, locale),
        );
  const nickname = nicknameIn(theme, locale);
  return nickname === undefined ? work : WITH_NICKNAME[locale](work, nickname);
};

/** The key of the theme's signature, as people say it: "E-flat major", "ми бемол мажор". */
export const keyTitleIn = (key: KeySignature, locale: Locale): string =>
  keyNameIn(keyName(key), locale);

/**
 * A key the studio names, as "Bb major" or "F# minor", in a language: "си бемол мажор",
 * "fa sostenido menor", "fis-Moll". A key in a mode other than major or minor stays as named.
 */
export const keyNameIn = (studioName: string, locale: Locale): string => {
  const [, letter, accidental, mode] = KEY_PATTERN.exec(studioName) ?? [];
  const read = readKey(letter, accidental, mode);
  return read === undefined ? studioName : keyOf(read, locale);
};

/** The theme's story in a language. */
export const storyIn = (theme: ThemeSource, locale: Locale): string =>
  (locale === 'en' ? undefined : THEME_STORIES[locale].get(theme.id)) ?? theme.story;
