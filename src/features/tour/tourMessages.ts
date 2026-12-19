import { defineMessages } from '@/domain/i18n/locales';

/** The numbers the tour quotes, counted from what the app holds. */
export type TourCounts = {
  readonly genres: number;
  readonly languages: string;
  readonly lessons: number;
  readonly themes: number;
  readonly instruments: number;
  readonly songs: number;
  readonly composedSongs: number;
  readonly drums: number;
  readonly looks: number;
};

export type FeatureWords = {
  readonly title: string;
  /** What it is, in one sentence that sells it. */
  readonly pitch: string;
  /** How to use it, step by step, with the names the screens use. */
  readonly steps: readonly string[];
  readonly tryLabel: string;
};

export type FeatureId =
  | 'your-sounds'
  | 'your-tune'
  | 'video'
  | 'code'
  | 'coach'
  | 'classics'
  | 'orchestra'
  | 'bring-in'
  | 'songs'
  | 'studio'
  | 'share'
  | 'looks';

type FeaturesWords = (counts: TourCounts) => Readonly<Record<FeatureId, FeatureWords>>;

/** The words of Floppy's tour: its title, its greeting and every feature. */
export const TOUR_MESSAGES = defineMessages({
  en: {
    screenTitle: 'What it can do',
    kicker: 'FLOPPY’S TOUR',
    headline: 'Everything we can do, one tap from trying it.',
    features: ((counts) => ({
      'your-sounds': {
        title: 'Beats from your own sounds',
        pitch: `Knock on a table, clap, say “ts”: they become the kick, the snare and the hat of whole songs in ${counts.genres} genres.`,
        steps: [
          'Open Your sounds on the start screen and record a few short sounds, in any order.',
          'Each is sorted into the low, the snap or the tick by how it sounds. Move one if it lands wrong.',
          'Press Make beats. Like a beat, turn it down, or open it in the studio.',
        ],
        tryLabel: 'Record my sounds',
      },
      'your-tune': {
        title: 'A tune you hum',
        pitch:
          'Hum or whistle a few notes, and every beat plays them as its hook, moved to their key.',
        steps: [
          'Record your sounds, then press The hook.',
          'Hum or whistle a short tune. The app hears its notes and its key.',
          'Every song now carries your tune. Only the notes are kept, never the sound of your voice.',
        ],
        tryLabel: 'Hum a tune',
      },
      video: {
        title: 'A video for reels',
        pitch:
          'An upright 9:16 video of the hook, its steps lighting up as it plays, in the genre’s own colors.',
        steps: [
          'Make a beat from your sounds.',
          'Press Make a video. It is made on this phone, with nothing uploaded.',
          'Share it from the share sheet, straight to your short-video apps.',
        ],
        tryLabel: 'Make a beat for a video',
      },
      code: {
        title: 'Every beat is code',
        pitch: `The song is a real program, line for line the same in ${counts.languages}. Change a line and hear it at once.`,
        steps: [
          'Open the Code tab in the studio, and pick a language over the code.',
          'Tap a step on the Beat tab and watch its line change; edit the line and watch the step.',
          'A typo shows the line it is on and leaves the music as it was.',
        ],
        tryLabel: 'Write a beat in code',
      },
      coach: {
        title: `A coach and ${counts.lessons} lessons`,
        pitch: 'From the first kick to a whole song, a step at a time, with no experience needed.',
        steps: [
          'Start a lesson: the coach says what to tap and waits for you.',
          'Press Help at any time to ask about a line of code or a part of the studio.',
          'Floppy, the little disk in headphones, offers a hand when the studio is quiet.',
        ],
        tryLabel: 'Start the first lesson',
      },
      classics: {
        title: 'Learn the classics',
        pitch: `${counts.themes} themes from the great symphonies, learned four ways: hear, play, read and code.`,
        steps: [
          'Pick a theme in the first level, Adagio, and listen as its notes light up on the score.',
          'Play it with the keys glowing, then from the score alone, then fill in its code.',
          'Each way earns a star; twelve open the next level. Name that symphony tests your ear.',
        ],
        tryLabel: 'Learn the classics',
      },
      orchestra: {
        title: `${counts.instruments} instruments and an orchestra`,
        pitch:
          'A grand piano, harp and mallets played from recordings, and a whole orchestra from violins to tuba.',
        steps: [
          'Press Add channel on the Beat tab, and pick an instrument.',
          'Draw its notes on the Notes tab, with scales and chords to keep them in key.',
          'Listen to Ode to Joy played by the orchestra, then make it yours.',
        ],
        tryLabel: 'Hear the orchestra',
      },
      'bring-in': {
        title: 'Your own instruments',
        pitch:
          'Bring in any recording, or an instrument from a SoundFont (.sf2), and play it on every key.',
        steps: [
          'In a channel’s sound list, press Bring in a sound and pick a file.',
          'Keep a recording as A hit or as An instrument, in tune with the pitch the app hears.',
          'A SoundFont keeps every recording, key range and loop. It stays on this phone.',
        ],
        tryLabel: 'Open the studio',
      },
      songs: {
        title: `${counts.songs} songs to start from`,
        pitch: `${counts.composedSongs} whole songs by the app’s own composer, with intros, verses, hooks and outros, and the classics.`,
        steps: [
          'Open Songs, pick a shelf, and press Play on any song.',
          'Open it in the studio and change anything: it becomes your song.',
          'Playing a composed song? Make it with my sounds plays it on your knock, clap and tick.',
        ],
        tryLabel: 'Browse the songs',
      },
      studio: {
        title: 'A studio in your pocket',
        pitch: `A step sequencer with ${counts.drums} drums, a piano roll, a mixer with effects, and up to 16 patterns.`,
        steps: [
          'Beat: tap steps, with swing and accents. Notes: draw melodies and chords.',
          'Song: lay patterns out into a song. Mix: volume, pan, filter, reverb, delay and sidechain.',
          'Tap tempo, metronome, undo and redo are on the transport.',
        ],
        tryLabel: 'Open a song in the studio',
      },
      share: {
        title: 'Take it anywhere',
        pitch:
          'Share the beat as WAV, as MIDI for any studio, or as a link that opens in the web studio.',
        steps: [
          'Open the Song tab in the studio and find Share.',
          'WAV plays anywhere. MIDI opens in any music program.',
          'Copy link opens the very same beat in the web studio.',
        ],
        tryLabel: 'Open a song to share',
      },
      looks: {
        title: `${counts.looks} looks`,
        pitch: 'From a modern dark studio to an old green CRT with scanlines and curved glass.',
        steps: [
          'Press Look at the foot of the start screen.',
          'Pick a look. Every screen, the code and the notes follow it.',
        ],
        tryLabel: 'Change the look',
      },
    })) satisfies FeaturesWords,
  },
  bg: {
    screenTitle: 'Какво може',
    kicker: 'ОБИКОЛКАТА НА ФЛОПИ',
    headline: 'Всичко, което можем, на едно докосване от опитването.',
    features: (counts) => ({
      'your-sounds': {
        title: 'Бийтове от твоите звуци',
        pitch: `Чукни по масата, плесни, кажи „тс“: те стават бас барабанът, малкият барабан и хайхетът на цели песни в ${counts.genres} жанра.`,
        steps: [
          'Отвори „Твоите звуци“ на началния екран и запиши няколко кратки звука, в какъвто ред искаш.',
          'Всеки се разпределя като нисък, плясък или тиктакане според звученето си. Премести го, ако е попаднал грешно.',
          'Натисни „Направи бийтове“. Харесай бийт, отхвърли го или го отвори в студиото.',
        ],
        tryLabel: 'Запиши моите звуци',
      },
      'your-tune': {
        title: 'Мелодия, която тананикаш',
        pitch:
          'Затананикай или изсвири няколко ноти и всеки бийт ги свири като хук, в тяхната тоналност.',
        steps: [
          'Запиши звуците си, после натисни „Хукът“.',
          'Затананикай или изсвири кратка мелодия. Приложението чува нотите и тоналността ѝ.',
          'Всяка песен вече носи твоята мелодия. Пазят се само нотите, никога звукът на гласа ти.',
        ],
        tryLabel: 'Затананикай мелодия',
      },
      video: {
        title: 'Видео за рийлс',
        pitch:
          'Вертикално видео 9:16 на хука, със стъпките, които светват, докато свири, в цветовете на жанра.',
        steps: [
          'Направи бийт от своите звуци.',
          'Натисни „Направи видео“. Прави се на телефона, нищо не се качва.',
          'Сподели го от менюто за споделяне, направо в приложенията за кратки видеа.',
        ],
        tryLabel: 'Направи бийт за видео',
      },
      code: {
        title: 'Всеки бийт е код',
        pitch: `Песента е истинска програма, ред по ред същата на ${counts.languages}. Промени ред и го чуваш веднага.`,
        steps: [
          'Отвори раздела „Код“ в студиото и избери език над кода.',
          'Натисни стъпка в „Бийт“ и виж как редът ѝ се променя; промени реда и виж стъпката.',
          'Печатна грешка показва реда, на който е, и оставя музиката както си беше.',
        ],
        tryLabel: 'Напиши бийт с код',
      },
      coach: {
        title: `Коуч и ${counts.lessons} урока`,
        pitch: 'От първия бас барабан до цяла песен, стъпка по стъпка, без нужда от опит.',
        steps: [
          'Започни урок: коучът казва какво да натиснеш и те изчаква.',
          'Натисни „Помощ“ по всяко време, за да попиташ за ред код или част от студиото.',
          'Флопи, малката дискета със слушалки, предлага помощ, когато в студиото е тихо.',
        ],
        tryLabel: 'Започни първия урок',
      },
      classics: {
        title: 'Учи класиката',
        pitch: `${counts.themes} теми от великите симфонии, научени по четири начина: чуй, свири, чети и програмирай.`,
        steps: [
          'Избери тема от първото ниво, Adagio, и слушай как нотите ѝ светват на нотния лист.',
          'Изсвири я със светещи клавиши, после само по нотите, после попълни кода ѝ.',
          'Всеки начин носи звезда; дванадесет отключват следващото ниво. „Познай симфонията“ проверява слуха ти.',
        ],
        tryLabel: 'Учи класиката',
      },
      orchestra: {
        title: `${counts.instruments} инструмента и оркестър`,
        pitch:
          'Роял, арфа и ударни с тонове, свирени от записи, и цял оркестър от цигулки до туба.',
        steps: [
          'Натисни „Добави канал“ в „Бийт“ и избери инструмент.',
          'Нарисувай нотите му в „Ноти“, със скали и акорди, които го държат в тоналност.',
          'Чуй „Ода на радостта“ в изпълнение на оркестъра, после я направи своя.',
        ],
        tryLabel: 'Чуй оркестъра',
      },
      'bring-in': {
        title: 'Твоите инструменти',
        pitch:
          'Вкарай какъвто и да е запис или инструмент от SoundFont (.sf2) и го свири на всеки клавиш.',
        steps: [
          'В списъка със звуци на канал натисни „Вкарай звук“ и избери файл.',
          'Запази запис като удар или като инструмент, настроен по височината, която приложението чува.',
          'SoundFont пази всеки запис, обхват на клавишите и цикъл. Остава на този телефон.',
        ],
        tryLabel: 'Отвори студиото',
      },
      songs: {
        title: `${counts.songs} песни за начало`,
        pitch: `${counts.composedSongs} цели песни от композитора на приложението, с интро, куплети, хукове и аутро, плюс класиката.`,
        steps: [
          'Отвори „Песни“, избери рафт и натисни „Пусни“ на която и да е песен.',
          'Отвори я в студиото и промени каквото искаш: става твоя песен.',
          'Слушаш композирана песен? „Направи я с моите звуци“ я свири с твоето чукване, плясък и тиктакане.',
        ],
        tryLabel: 'Разгледай песните',
      },
      studio: {
        title: 'Студио в джоба',
        pitch: `Секвенсър със стъпки и ${counts.drums} барабана, пиано рол, миксер с ефекти и до 16 шаблона.`,
        steps: [
          'Бийт: натискай стъпки, със суинг и акценти. Ноти: рисувай мелодии и акорди.',
          'Песен: подреди шаблоните в песен. Микс: сила, панорама, филтър, реверб, дилей и сайдчейн.',
          'Темпо с потупване, метроном, отмяна и повторение са на транспорта.',
        ],
        tryLabel: 'Отвори песен в студиото',
      },
      share: {
        title: 'Вземи го навсякъде',
        pitch:
          'Сподели бийта като WAV, като MIDI за всяко студио или като линк, който се отваря в уеб студиото.',
        steps: [
          'Отвори раздела „Песен“ в студиото и намери „Сподели“.',
          'WAV свири навсякъде. MIDI се отваря във всяка музикална програма.',
          '„Копирай линк“ отваря същия бийт в уеб студиото.',
        ],
        tryLabel: 'Отвори песен за споделяне',
      },
      looks: {
        title: `${counts.looks} визии`,
        pitch: 'От модерно тъмно студио до стар зелен монитор с редове и извито стъкло.',
        steps: [
          'Натисни „Визия“ в долната част на началния екран.',
          'Избери визия. Всеки екран, кодът и нотите я следват.',
        ],
        tryLabel: 'Промени визията',
      },
    }),
  },
  es: {
    screenTitle: 'Qué puede hacer',
    kicker: 'EL TOUR DE FLOPPY',
    headline: 'Todo lo que podemos hacer, a un toque de probarlo.',
    features: (counts) => ({
      'your-sounds': {
        title: 'Beats con tus propios sonidos',
        pitch: `Golpea la mesa, aplaude, di «ts»: se convierten en el bombo, la caja y el hi-hat de canciones enteras en ${counts.genres} géneros.`,
        steps: [
          'Abre Tus sonidos en la pantalla de inicio y graba unos cuantos sonidos cortos, en cualquier orden.',
          'Cada uno se clasifica como grave, chasquido o tic según cómo suena. Muévelo si cae donde no debe.',
          'Pulsa Hacer beats. Dale me gusta a un beat, descártalo o ábrelo en el estudio.',
        ],
        tryLabel: 'Grabar mis sonidos',
      },
      'your-tune': {
        title: 'Una melodía que tarareas',
        pitch: 'Tararea o silba unas notas y cada beat las toca como gancho, en su tonalidad.',
        steps: [
          'Graba tus sonidos y pulsa El gancho.',
          'Tararea o silba una melodía corta. La app oye sus notas y su tonalidad.',
          'Cada canción lleva ahora tu melodía. Solo se guardan las notas, nunca el sonido de tu voz.',
        ],
        tryLabel: 'Tararear una melodía',
      },
      video: {
        title: 'Un vídeo para reels',
        pitch:
          'Un vídeo vertical 9:16 del gancho, con sus pasos iluminándose mientras suena, en los colores del género.',
        steps: [
          'Haz un beat con tus sonidos.',
          'Pulsa Hacer un vídeo. Se crea en este teléfono, sin subir nada.',
          'Compártelo desde el menú de compartir, directo a tus apps de vídeos cortos.',
        ],
        tryLabel: 'Hacer un beat para un vídeo',
      },
      code: {
        title: 'Cada beat es código',
        pitch: `La canción es un programa de verdad, línea a línea igual en ${counts.languages}. Cambia una línea y escúchalo al instante.`,
        steps: [
          'Abre la pestaña Código en el estudio y elige un lenguaje sobre el código.',
          'Toca un paso en la pestaña Beat y mira cómo cambia su línea; edita la línea y mira el paso.',
          'Una errata muestra la línea en la que está y deja la música como estaba.',
        ],
        tryLabel: 'Escribir un beat en código',
      },
      coach: {
        title: `Un coach y ${counts.lessons} lecciones`,
        pitch: 'Del primer bombo a una canción entera, paso a paso, sin experiencia previa.',
        steps: [
          'Empieza una lección: el coach te dice qué tocar y te espera.',
          'Pulsa Ayuda cuando quieras para preguntar por una línea de código o una parte del estudio.',
          'Floppy, el pequeño disquete con auriculares, te echa una mano cuando el estudio está tranquilo.',
        ],
        tryLabel: 'Empezar la primera lección',
      },
      classics: {
        title: 'Aprende los clásicos',
        pitch: `${counts.themes} temas de las grandes sinfonías, aprendidos de cuatro maneras: escuchar, tocar, leer y programar.`,
        steps: [
          'Elige un tema del primer nivel, Adagio, y escucha cómo sus notas se iluminan en la partitura.',
          'Tócalo con las teclas iluminadas, después solo con la partitura y luego completa su código.',
          'Cada manera da una estrella; doce abren el siguiente nivel. Adivina la sinfonía pone a prueba tu oído.',
        ],
        tryLabel: 'Aprender los clásicos',
      },
      orchestra: {
        title: `${counts.instruments} instrumentos y una orquesta`,
        pitch:
          'Un piano de cola, arpa y láminas tocados desde grabaciones, y una orquesta entera de violines a tuba.',
        steps: [
          'Pulsa Añadir canal en la pestaña Beat y elige un instrumento.',
          'Dibuja sus notas en la pestaña Notas, con escalas y acordes que las mantienen en tono.',
          'Escucha el Himno de la alegría tocado por la orquesta y hazlo tuyo.',
        ],
        tryLabel: 'Escuchar la orquesta',
      },
      'bring-in': {
        title: 'Tus propios instrumentos',
        pitch:
          'Trae cualquier grabación, o un instrumento de un SoundFont (.sf2), y tócalo en todas las teclas.',
        steps: [
          'En la lista de sonidos de un canal, pulsa Traer un sonido y elige un archivo.',
          'Guarda una grabación como golpe o como instrumento, afinado a la altura que oye la app.',
          'Un SoundFont conserva cada grabación, rango de teclas y bucle. Se queda en este teléfono.',
        ],
        tryLabel: 'Abrir el estudio',
      },
      songs: {
        title: `${counts.songs} canciones para empezar`,
        pitch: `${counts.composedSongs} canciones completas del compositor propio de la app, con intros, estrofas, ganchos y outros, y los clásicos.`,
        steps: [
          'Abre Canciones, elige una estantería y pulsa Reproducir en cualquier canción.',
          'Ábrela en el estudio y cambia lo que quieras: pasa a ser tu canción.',
          '¿Suena una canción compuesta? Hazla con mis sonidos la toca con tu golpe, tu palmada y tu tic.',
        ],
        tryLabel: 'Ver las canciones',
      },
      studio: {
        title: 'Un estudio en el bolsillo',
        pitch: `Un secuenciador por pasos con ${counts.drums} percusiones, un piano roll, un mezclador con efectos y hasta 16 patrones.`,
        steps: [
          'Beat: toca pasos, con swing y acentos. Notas: dibuja melodías y acordes.',
          'Canción: ordena los patrones en una canción. Mezcla: volumen, panorama, filtro, reverb, delay y sidechain.',
          'Tap tempo, metrónomo, deshacer y rehacer están en el transporte.',
        ],
        tryLabel: 'Abrir una canción en el estudio',
      },
      share: {
        title: 'Llévalo a todas partes',
        pitch:
          'Comparte el beat como WAV, como MIDI para cualquier estudio o como un enlace que se abre en el estudio web.',
        steps: [
          'Abre la pestaña Canción en el estudio y busca Compartir.',
          'El WAV suena en cualquier parte. El MIDI se abre en cualquier programa de música.',
          'Copiar enlace abre el mismo beat en el estudio web.',
        ],
        tryLabel: 'Abrir una canción para compartir',
      },
      looks: {
        title: `${counts.looks} aspectos`,
        pitch:
          'De un estudio moderno y oscuro a un viejo monitor verde con líneas de barrido y cristal curvo.',
        steps: [
          'Pulsa Aspecto al pie de la pantalla de inicio.',
          'Elige un aspecto. Todas las pantallas, el código y las notas lo siguen.',
        ],
        tryLabel: 'Cambiar el aspecto',
      },
    }),
  },
  de: {
    screenTitle: 'Was es kann',
    kicker: 'FLOPPYS TOUR',
    headline: 'Alles, was wir können, einen Tipp vom Ausprobieren entfernt.',
    features: (counts) => ({
      'your-sounds': {
        title: 'Beats aus deinen eigenen Sounds',
        pitch: `Klopf auf den Tisch, klatsch, sag „ts“: daraus werden Kick, Snare und Hi-Hat ganzer Songs in ${counts.genres} Genres.`,
        steps: [
          'Öffne „Deine Sounds“ auf dem Startbildschirm und nimm ein paar kurze Sounds auf, in beliebiger Reihenfolge.',
          'Jeder wird nach seinem Klang als tief, Schnalzer oder Tick einsortiert. Verschieb ihn, falls er falsch landet.',
          'Tippe auf „Beats machen“. Gib einem Beat ein Like, verwirf ihn oder öffne ihn im Studio.',
        ],
        tryLabel: 'Meine Sounds aufnehmen',
      },
      'your-tune': {
        title: 'Eine Melodie, die du summst',
        pitch:
          'Summ oder pfeif ein paar Töne, und jeder Beat spielt sie als Hook, in ihrer Tonart.',
        steps: [
          'Nimm deine Sounds auf und tippe dann auf „Der Hook“.',
          'Summ oder pfeif eine kurze Melodie. Die App hört ihre Töne und ihre Tonart.',
          'Jeder Song trägt jetzt deine Melodie. Gespeichert werden nur die Töne, nie der Klang deiner Stimme.',
        ],
        tryLabel: 'Eine Melodie summen',
      },
      video: {
        title: 'Ein Video für Reels',
        pitch:
          'Ein Hochkant-Video im Format 9:16 vom Hook, dessen Steps beim Spielen aufleuchten, in den Farben des Genres.',
        steps: [
          'Mach einen Beat aus deinen Sounds.',
          'Tippe auf „Video machen“. Es entsteht auf diesem Telefon, nichts wird hochgeladen.',
          'Teile es über das Teilen-Menü, direkt in deine Kurzvideo-Apps.',
        ],
        tryLabel: 'Einen Beat für ein Video machen',
      },
      code: {
        title: 'Jeder Beat ist Code',
        pitch: `Der Song ist ein echtes Programm, Zeile für Zeile gleich in ${counts.languages}. Ändere eine Zeile und hör es sofort.`,
        steps: [
          'Öffne im Studio den Tab „Code“ und wähle über dem Code eine Sprache.',
          'Tippe im Tab „Beat“ einen Step und sieh, wie sich seine Zeile ändert; ändere die Zeile und sieh den Step.',
          'Ein Tippfehler zeigt die Zeile, in der er steht, und lässt die Musik, wie sie war.',
        ],
        tryLabel: 'Einen Beat in Code schreiben',
      },
      coach: {
        title: `Ein Coach und ${counts.lessons} Lektionen`,
        pitch:
          'Von der ersten Kick bis zum ganzen Song, Schritt für Schritt, ganz ohne Vorkenntnisse.',
        steps: [
          'Starte eine Lektion: Der Coach sagt, was du tippen sollst, und wartet auf dich.',
          'Tippe jederzeit auf „Hilfe“, um nach einer Codezeile oder einem Teil des Studios zu fragen.',
          'Floppy, die kleine Diskette mit Kopfhörern, hilft dir, wenn es im Studio ruhig ist.',
        ],
        tryLabel: 'Die erste Lektion starten',
      },
      classics: {
        title: 'Lerne die Klassiker',
        pitch: `${counts.themes} Themen der großen Sinfonien, auf vier Arten gelernt: hören, spielen, lesen und programmieren.`,
        steps: [
          'Wähle ein Thema der ersten Stufe, Adagio, und hör zu, wie seine Noten in der Partitur aufleuchten.',
          'Spiel es mit leuchtenden Tasten, dann nur nach Noten, dann füll seinen Code aus.',
          'Jede Art bringt einen Stern; zwölf öffnen die nächste Stufe. „Errate die Sinfonie“ testet dein Gehör.',
        ],
        tryLabel: 'Die Klassiker lernen',
      },
      orchestra: {
        title: `${counts.instruments} Instrumente und ein Orchester`,
        pitch:
          'Ein Flügel, Harfe und Mallets aus Aufnahmen, und ein ganzes Orchester von den Geigen bis zur Tuba.',
        steps: [
          'Tippe im Tab „Beat“ auf „Kanal hinzufügen“ und wähle ein Instrument.',
          'Zeichne seine Noten im Tab „Noten“, mit Skalen und Akkorden, die sie in der Tonart halten.',
          'Hör die Ode an die Freude vom Orchester gespielt und mach sie zu deiner.',
        ],
        tryLabel: 'Das Orchester hören',
      },
      'bring-in': {
        title: 'Deine eigenen Instrumente',
        pitch:
          'Hol dir jede Aufnahme oder ein Instrument aus einem SoundFont (.sf2) und spiel es auf jeder Taste.',
        steps: [
          'Tippe in der Soundliste eines Kanals auf „Sound hinzufügen“ und wähle eine Datei.',
          'Behalte eine Aufnahme als Schlag oder als Instrument, gestimmt auf die Tonhöhe, die die App hört.',
          'Ein SoundFont behält jede Aufnahme, jeden Tastenbereich und jede Schleife. Er bleibt auf diesem Telefon.',
        ],
        tryLabel: 'Das Studio öffnen',
      },
      songs: {
        title: `${counts.songs} Songs zum Loslegen`,
        pitch: `${counts.composedSongs} ganze Songs vom eigenen Komponisten der App, mit Intros, Strophen, Hooks und Outros, dazu die Klassiker.`,
        steps: [
          'Öffne „Songs“, wähle ein Regal und tippe bei einem Song auf „Abspielen“.',
          'Öffne ihn im Studio und ändere, was du willst: Er wird zu deinem Song.',
          'Läuft ein komponierter Song? „Mit meinen Sounds machen“ spielt ihn mit deinem Klopfen, Klatschen und Tick.',
        ],
        tryLabel: 'Die Songs ansehen',
      },
      studio: {
        title: 'Ein Studio in der Tasche',
        pitch: `Ein Step-Sequencer mit ${counts.drums} Drums, eine Piano Roll, ein Mixer mit Effekten und bis zu 16 Patterns.`,
        steps: [
          'Beat: Steps tippen, mit Swing und Akzenten. Noten: Melodien und Akkorde zeichnen.',
          'Song: Patterns zu einem Song anordnen. Mix: Lautstärke, Panorama, Filter, Hall, Delay und Sidechain.',
          'Tap-Tempo, Metronom, Rückgängig und Wiederholen sitzen im Transport.',
        ],
        tryLabel: 'Einen Song im Studio öffnen',
      },
      share: {
        title: 'Nimm es überallhin mit',
        pitch:
          'Teile den Beat als WAV, als MIDI für jedes Studio oder als Link, der sich im Web-Studio öffnet.',
        steps: [
          'Öffne im Studio den Tab „Song“ und such „Teilen“.',
          'WAV spielt überall. MIDI öffnet sich in jedem Musikprogramm.',
          '„Link kopieren“ öffnet genau diesen Beat im Web-Studio.',
        ],
        tryLabel: 'Einen Song zum Teilen öffnen',
      },
      looks: {
        title: `${counts.looks} Looks`,
        pitch:
          'Vom modernen dunklen Studio bis zum alten grünen Röhrenmonitor mit Scanlines und gewölbtem Glas.',
        steps: [
          'Tippe unten auf dem Startbildschirm auf „Look“.',
          'Wähle einen Look. Jeder Bildschirm, der Code und die Noten folgen ihm.',
        ],
        tryLabel: 'Den Look ändern',
      },
    }),
  },
});
