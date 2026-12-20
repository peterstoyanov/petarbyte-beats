import type { GenreId } from '@/domain/composer/genres';
import type { Locale } from '@/domain/i18n/locales';

type Translated = Exclude<Locale, 'en'>;

/** The written songs, by id, whose words are given in every language. */
export type WrittenPresetId =
  | 'neon-rooftop'
  | 'golden-hour'
  | 'late-night-study'
  | 'gray-streets'
  | 'afro-sun'
  | 'highway-86'
  | 'warehouse'
  | 'acid-rain'
  | 'pixel-quest'
  | 'old-school'
  | 'slow-motion'
  | 'fur-elise'
  | 'bach-prelude-in-c'
  | 'canon-in-d'
  | 'minuet-in-g'
  | 'ode-to-joy'
  | 'new-world-largo'
  | 'mountain-king'
  | 'greensleeves'
  | 'gymnopedie-1'
  | 'brahms-lullaby'
  | 'synthwave'
  | 'boom-bap'
  | 'house'
  | 'trap'
  | 'acid'
  | 'empty'
  | 'bossa-nights'
  | 'island-steel'
  | 'funk-machine'
  | 'bass-pressure'
  | 'cathedral'
  | 'music-box-dreams'
  | 'ode-to-joy-orchestra'
  | 'new-world-largo-orchestra';

/** The shelves of the song list, as the menu names them in full and on a chip. */
export type PresetGroupWords = { readonly label: string; readonly short: string };

export const GROUP_WORDS = {
  bg: {
    songs: { label: 'Песни (около 1:30, звучат и по радиото)', short: 'Песни' },
    hipHop: { label: 'Хип-хоп и R&B', short: 'Хип-хоп' },
    latin: { label: 'Латино, афро и Карибите', short: 'Латино' },
    electronic: { label: 'Електронна', short: 'Електронна' },
    band: { label: 'Поп, група и филмова', short: 'Поп и група' },
    classical: { label: 'Класическо пиано (обществено достояние)', short: 'Класика' },
    orchestra: { label: 'За оркестър (обществено достояние)', short: 'Оркестър' },
    loops: { label: 'Кратки цикли', short: 'Цикли' },
    starters: { label: 'Начални точки: стил за всеки звук', short: 'Начало' },
  },
  es: {
    songs: { label: 'Canciones (unos 1:30, como en la radio)', short: 'Canciones' },
    hipHop: { label: 'Hip hop y R&B', short: 'Hip hop' },
    latin: { label: 'Latino, afro y caribeño', short: 'Latino' },
    electronic: { label: 'Electrónica', short: 'Electrónica' },
    band: { label: 'Pop, banda y cine', short: 'Pop y banda' },
    classical: { label: 'Piano clásico (dominio público)', short: 'Clásico' },
    orchestra: { label: 'Para orquesta (dominio público)', short: 'Orquesta' },
    loops: { label: 'Bucles cortos', short: 'Bucles' },
    starters: { label: 'Puntos de partida: un estilo para cada sonido', short: 'Para empezar' },
  },
  de: {
    songs: { label: 'Songs (etwa 1:30, wie im Radio)', short: 'Songs' },
    hipHop: { label: 'Hip-Hop und R&B', short: 'Hip-Hop' },
    latin: { label: 'Latin, Afro und Karibik', short: 'Latin' },
    electronic: { label: 'Elektronisch', short: 'Elektronisch' },
    band: { label: 'Pop, Band und Film', short: 'Pop und Band' },
    classical: { label: 'Klassisches Klavier (gemeinfrei)', short: 'Klassik' },
    orchestra: { label: 'Für Orchester (gemeinfrei)', short: 'Orchester' },
    loops: { label: 'Kurze Loops', short: 'Loops' },
    starters: { label: 'Startpunkte: ein Stil für jeden Sound', short: 'Startpunkte' },
  },
} as const satisfies Record<Translated, Record<string, PresetGroupWords>>;

/*
 * Genres keep the names their scenes use everywhere (Trap, House, Afrobeats), but for the few
 * named in plain words.
 */
const GENRE_NAMES = {
  bg: { disco: 'Фънк и диско', cinematic: 'Филмова' },
  es: { disco: 'Funk y disco', cinematic: 'Cinematográfica' },
  de: { disco: 'Funk und Disco', cinematic: 'Filmmusik' },
} as const satisfies Record<Translated, Partial<Record<GenreId, string>>>;

/** A genre's name in a language, or the name its scene gives it everywhere. */
export const genreNameIn = (genre: GenreId, english: string, locale: Locale): string => {
  if (locale === 'en') return english;
  const names: Partial<Record<GenreId, string>> = GENRE_NAMES[locale];
  return names[genre] ?? english;
};

/** The titles that are not names of their own: the classics, by the names each language knows. */
const TITLES = {
  bg: {
    'fur-elise': 'За Елиза',
    'bach-prelude-in-c': 'Прелюд в до мажор',
    'canon-in-d': 'Канон в ре мажор',
    'minuet-in-g': 'Менует в сол мажор',
    'ode-to-joy': 'Ода на радостта',
    'new-world-largo': 'Ларго, Новия свят',
    'mountain-king': 'В пещерата на планинския цар',
    'brahms-lullaby': 'Приспивна песен',
    'gymnopedie-1': 'Гимнопедия № 1',
    'ode-to-joy-orchestra': 'Ода на радостта, за оркестър',
    'new-world-largo-orchestra': 'Ларго, за оркестър',
    empty: 'Празна',
  },
  es: {
    'fur-elise': 'Para Elisa',
    'bach-prelude-in-c': 'Preludio en do mayor',
    'canon-in-d': 'Canon en re',
    'minuet-in-g': 'Minueto en sol',
    'ode-to-joy': 'Himno a la alegría',
    'new-world-largo': 'Largo, Nuevo Mundo',
    'mountain-king': 'En la gruta del rey de la montaña',
    'brahms-lullaby': 'Canción de cuna',
    'gymnopedie-1': 'Gymnopédie n.º 1',
    'ode-to-joy-orchestra': 'Himno a la alegría, para orquesta',
    'new-world-largo-orchestra': 'Largo, para orquesta',
    empty: 'Vacía',
  },
  de: {
    'fur-elise': 'Für Elise',
    'bach-prelude-in-c': 'Präludium in C-Dur',
    'canon-in-d': 'Kanon in D',
    'minuet-in-g': 'Menuett in G',
    'ode-to-joy': 'Ode an die Freude',
    'new-world-largo': 'Largo, Aus der Neuen Welt',
    'mountain-king': 'In der Halle des Bergkönigs',
    'brahms-lullaby': 'Wiegenlied',
    'gymnopedie-1': 'Gymnopédie Nr. 1',
    'ode-to-joy-orchestra': 'Ode an die Freude, für Orchester',
    'new-world-largo-orchestra': 'Largo, für Orchester',
    empty: 'Leer',
  },
} as const satisfies Record<Translated, Partial<Record<WrittenPresetId, string>>>;

/** A written song's title in a language: the classics by their names there, the rest as named. */
export const writtenTitleIn = (id: WrittenPresetId, english: string, locale: Locale): string => {
  if (locale === 'en') return english;
  const titles: Partial<Record<WrittenPresetId, string>> = TITLES[locale];
  return titles[id] ?? english;
};

/** The line under each written song: the style, the tempo and what to listen for. */
export const WRITTEN_NOTES = {
  bg: {
    'neon-rooftop': 'Trap, 140 BPM: камбанка за кука, дълъг 808, рол на хай-хета',
    'golden-hour': 'Pop, 116 BPM: куплети на пиано, припев със super saw',
    'late-night-study': 'Lo-fi, 82 BPM: Rhodes, камбанки и прашни барабани',
    'gray-streets': 'Drill, 142 BPM: плъзгащ се 808 и студено пиано',
    'afro-sun': 'Afrobeats, 104 BPM: конги, шейкър и пееща плък мелодия',
    'highway-86': 'Synthwave, 104 BPM: арпеджио в тъмното',
    warehouse: 'House, 124 BPM: акорди на пиано и пулсиращ дроп',
    'acid-rain': 'Acid techno, 128 BPM: 303, който жвака',
    'pixel-quest': 'Chiptune, 150 BPM: 8-битова приключенска тема',
    'old-school': 'Boom bap, 90 BPM: Rhodes цикъл със суинг',
    'slow-motion': 'R&B, 72 BPM: електрическо пиано, струнни и 808',
    'fur-elise': 'Бетовен, 1810: темата и епизодът, цялата пиеса',
    'bach-prelude-in-c': 'Й. С. Бах, BWV 846: всеки такт от началото до края',
    'canon-in-d': 'Пахелбел: остинатният бас и прочутите му линии',
    'minuet-in-g': 'Тетрадката на Анна Магдалена Бах: двете половини по два пъти',
    'ode-to-joy': 'Бетовен, Симфония № 9: цялата мелодия три пъти',
    'new-world-largo': 'Дворжак, Симфония № 9: бавната мелодия',
    'mountain-king': 'Григ, „Пер Гюнт“: всеки път по-силно и по-високо',
    greensleeves: 'Английска мелодия от XVI век: три куплета',
    'gymnopedie-1': 'Сати, 1888: люлеещите се акорди и бавната мелодия',
    'brahms-lullaby': 'Брамс, оп. 49 № 4: приспивната песен, три куплета',
    synthwave: 'Super saw, арпеджио, gated барабани, 104 BPM',
    'boom-bap': 'Хип-хоп, 88 BPM, акорди на Rhodes, със суинг',
    house: 'Прав бас барабан, акорди на пиано, бас със сайдчейн',
    trap: 'Половин темпо, 140 BPM, дълъг 808 и камбанки',
    acid: '303 линия, която жвака, 128 BPM',
    empty: 'Започни от нищото',
    'bossa-nights': 'Bossa nova, 128 BPM: класическа китара, акустичен бас, флейта и клавеси',
    'island-steel': 'Calypso, 110 BPM: стийл дръм, маримба, бонго, дайре и дървено блокче',
    'funk-machine': 'Funk, 104 BPM: клавинет, електрическа китара, духови, саксофон и звънец',
    'bass-pressure': 'Dubstep, 140 BPM: wobble и Reese бас, твърд кик, райзър и saw мелодия',
    cathedral: 'Gospel, 72 BPM: орган, хор, арфа и триъгълник',
    'music-box-dreams': 'Lo-fi приспивна, 84 BPM: музикална кутия, калимба и вибрафон',
    'ode-to-joy-orchestra':
      'Бетовен, Симфония № 9: ниските струнни, после виолите и дървените духови, накрая тромпетът отгоре',
    'new-world-largo-orchestra':
      'Дворжак, Симфония № 9: хорал на валдхорните, мелодията на обоя, после струнните',
  },
  es: {
    'neon-rooftop': 'Trap, 140 BPM: un gancho de campana, un 808 largo, redobles de hi-hat',
    'golden-hour': 'Pop, 116 BPM: estrofas de piano y un estribillo de super saw',
    'late-night-study': 'Lo-fi, 82 BPM: Rhodes, campanas y batería polvorienta',
    'gray-streets': 'Drill, 142 BPM: un 808 que se desliza y un piano frío',
    'afro-sun': 'Afrobeats, 104 BPM: congas, shaker y un pluck que canta',
    'highway-86': 'Synthwave, 104 BPM: un arpegio en la oscuridad',
    warehouse: 'House, 124 BPM: acordes de piano y un drop que bombea',
    'acid-rain': 'Acid techno, 128 BPM: un 303 que chirría',
    'pixel-quest': 'Chiptune, 150 BPM: un tema de aventura de 8 bits',
    'old-school': 'Boom bap, 90 BPM: un loop de Rhodes con swing',
    'slow-motion': 'R&B, 72 BPM: piano eléctrico, cuerdas y un 808',
    'fur-elise': 'Beethoven, 1810: el tema y el episodio, la pieza entera',
    'bach-prelude-in-c': 'J. S. Bach, BWV 846: cada compás, de principio a fin',
    'canon-in-d': 'Pachelbel: el bajo obstinado y sus famosas líneas',
    'minuet-in-g': 'Cuaderno de Anna Magdalena Bach: las dos mitades, dos veces',
    'ode-to-joy': 'Beethoven, Sinfonía n.º 9: la melodía entera tres veces',
    'new-world-largo': 'Dvořák, Sinfonía n.º 9: la melodía lenta',
    'mountain-king': 'Grieg, Peer Gynt: cada vez más fuerte y más agudo',
    greensleeves: 'Melodía inglesa del siglo XVI: tres estrofas',
    'gymnopedie-1': 'Satie, 1888: los acordes que se mecen y la melodía lenta',
    'brahms-lullaby': 'Brahms, op. 49 n.º 4: la canción de cuna, tres estrofas',
    synthwave: 'Super saw, arpegio, batería con gate, 104 BPM',
    'boom-bap': 'Hip hop, 88 BPM, acordes de Rhodes, con swing',
    house: 'Bombo a negras, acordes de piano, bajo con sidechain',
    trap: 'Medio tiempo, 140 BPM, un 808 largo y campanas',
    acid: 'Una línea de 303 que chirría, 128 BPM',
    empty: 'Empieza desde cero',
    'bossa-nights': 'Bossa nova, 128 BPM: guitarra española, contrabajo jazz, flauta y claves',
    'island-steel': 'Calipso, 110 BPM: steel drum, marimba, bongó, pandereta y caja china',
    'funk-machine': 'Funk, 104 BPM: clavinet, guitarra eléctrica, metales, saxo y cencerro',
    'bass-pressure':
      'Dubstep, 140 BPM: bajo wobble y Reese, un bombo duro, una subida y una melodía saw',
    cathedral: 'Gospel, 72 BPM: órgano, coro, arpa y triángulo',
    'music-box-dreams': 'Nana lo-fi, 84 BPM: caja de música, kalimba y vibráfono',
    'ode-to-joy-orchestra':
      'Beethoven, Sinfonía n.º 9: cuerdas graves, luego violas y maderas, y la trompeta encima',
    'new-world-largo-orchestra':
      'Dvořák, Sinfonía n.º 9: coral de trompas, la melodía del oboe y luego las cuerdas',
  },
  de: {
    'neon-rooftop': 'Trap, 140 BPM: ein Glocken-Hook, eine lange 808, Hi-Hat-Rolls',
    'golden-hour': 'Pop, 116 BPM: Klavierstrophen, ein Super-Saw-Refrain',
    'late-night-study': 'Lo-fi, 82 BPM: Rhodes, Glocken und staubige Drums',
    'gray-streets': 'Drill, 142 BPM: eine gleitende 808 und ein kaltes Klavier',
    'afro-sun': 'Afrobeats, 104 BPM: Congas, Shaker und ein singender Pluck',
    'highway-86': 'Synthwave, 104 BPM: ein Arpeggio im Dunkeln',
    warehouse: 'House, 124 BPM: Klavierakkorde und ein pumpender Drop',
    'acid-rain': 'Acid Techno, 128 BPM: eine 303, die quietscht',
    'pixel-quest': 'Chiptune, 150 BPM: ein 8-Bit-Abenteuerthema',
    'old-school': 'Boom bap, 90 BPM: ein Rhodes-Loop mit Swing',
    'slow-motion': 'R&B, 72 BPM: E-Piano, Streicher und eine 808',
    'fur-elise': 'Beethoven, 1810: das Thema und die Episode, das ganze Stück',
    'bach-prelude-in-c': 'J. S. Bach, BWV 846: jeder Takt, vom Anfang bis zum Ende',
    'canon-in-d': 'Pachelbel: der Basso ostinato und seine berühmten Linien',
    'minuet-in-g': 'Notenbüchlein für Anna Magdalena Bach: beide Hälften, zweimal',
    'ode-to-joy': 'Beethoven, Sinfonie Nr. 9: die ganze Melodie dreimal',
    'new-world-largo': 'Dvořák, Sinfonie Nr. 9: die langsame Melodie',
    'mountain-king': 'Grieg, Peer Gynt: jedes Mal lauter und höher',
    greensleeves: 'Englische Melodie aus dem 16. Jahrhundert: drei Strophen',
    'gymnopedie-1': 'Satie, 1888: die wiegenden Akkorde und die langsame Melodie',
    'brahms-lullaby': 'Brahms, op. 49 Nr. 4: das Wiegenlied, drei Strophen',
    synthwave: 'Super Saw, Arpeggio, Gated Drums, 104 BPM',
    'boom-bap': 'Hip-Hop, 88 BPM, Rhodes-Akkorde, mit Swing',
    house: 'Four on the Floor, Klavierakkorde, Bass mit Sidechain',
    trap: 'Halftime, 140 BPM, lange 808 und Glocken',
    acid: 'Eine 303-Linie, die quietscht, 128 BPM',
    empty: 'Fang bei null an',
    'bossa-nights': 'Bossa nova, 128 BPM: Konzertgitarre, Jazzbass, Flöte und Claves',
    'island-steel': 'Calypso, 110 BPM: Steeldrum, Marimba, Bongo, Tamburin und Holzblock',
    'funk-machine': 'Funk, 104 BPM: Clavinet, E-Gitarre, Blechbläser, Saxofon und Cowbell',
    'bass-pressure':
      'Dubstep, 140 BPM: Wobble- und Reese-Bass, eine harte Kick, ein Riser, ein Saw-Lead',
    cathedral: 'Gospel, 72 BPM: Orgel, Chor, Harfe und Triangel',
    'music-box-dreams': 'Lo-fi-Wiegenlied, 84 BPM: Spieluhr, Kalimba und Vibrafon',
    'ode-to-joy-orchestra':
      'Beethoven, Sinfonie Nr. 9: tiefe Streicher, dann Bratschen und Holzbläser, dann die Trompete obenauf',
    'new-world-largo-orchestra':
      'Dvořák, Sinfonie Nr. 9: Hornchoral, die Melodie der Oboe, dann die Streicher',
  },
} as const satisfies Record<Translated, Record<WrittenPresetId, string>>;

/** How a composed song's line joins its lead, chords and bass: "Роял над Топъл пад и Бас 808". */
export const SOUNDS_LINE = {
  en: (lead: string, chords: string, bass: string) => `${lead} over ${chords} and ${bass}`,
  bg: (lead: string, chords: string, bass: string) => `${lead} над ${chords} и ${bass}`,
  es: (lead: string, chords: string, bass: string) => `${lead} sobre ${chords} y ${bass}`,
  de: (lead: string, chords: string, bass: string) => `${lead} über ${chords} und ${bass}`,
} as const satisfies Record<Locale, (lead: string, chords: string, bass: string) => string>;
