import { defineMessages } from '@/domain/i18n/locales';
import type { MakerPath } from '@/domain/start/makerPath';

type PathWords = Readonly<Record<MakerPath, { readonly title: string; readonly about: string }>>;
type LayoutWords = Readonly<
  Record<MakerPath, { readonly headline: string; readonly lead: string }>
>;

/** What a numbered card says: its title and one line on what it does. */
type CardWords = { readonly title: string; readonly about: string };

/**
 * The words of the start screens: the first screen, the question of what to make, the start
 * screen itself and Floppy's visits. Names of products, languages and the app stay as they are.
 */
export const START_MESSAGES = defineMessages({
  en: {
    overture: {
      headline: 'Every beat\nis code.',
      lead: (languages: string) =>
        `Tap one out, make one from your own sounds, or write it in ${languages}.`,
      promise: 'No account · No ads · No tracking',
      begin: 'Begin',
    },
    pathChoice: {
      headline: 'What do you want to make?',
      lead: 'Music and code are one thing here. Pick how much of each you want to see.',
    },
    paths: {
      'code-to-music': {
        title: 'Code that makes music',
        about: 'Write code and hear it play',
      },
      'music-and-code': {
        title: 'Music, with the code beside it',
        about: 'Make beats by ear, and read them as code when you are curious',
      },
      'music-only': {
        title: 'Only music',
        about: 'Beats, songs and your own sounds. No code in sight',
      },
      'code-only': {
        title: 'Only code',
        about: 'The studio opens on the code',
      },
      'own-sounds': {
        title: 'Beats from my sounds',
        about: 'For creators: record any sound, get a beat, post it as a video',
      },
    } satisfies PathWords,
    layouts: {
      'code-to-music': {
        headline: 'Write code.\nHear it play.',
        lead: 'Every beat here is a program. Change a line and the music answers.',
      },
      'music-and-code': {
        headline: 'Make a beat.\nRead it as code.',
        lead: 'Every beat you make here is also a program you can read.',
      },
      'music-only': {
        headline: 'Make a beat.\nJust the music.',
        lead: 'Tap the steps, play a song, record your own sounds.',
      },
      'code-only': {
        headline: 'Music as code.\nRead every line.',
        lead: 'The studio opens on the code. Write a beat, or read how a song is built.',
      },
      'own-sounds': {
        headline: 'Your sounds.\nYour beat.',
        lead: 'Knock, clap, hum a tune. Get a beat made of it and post it as a video.',
      },
    } satisfies LayoutWords,
    cards: {
      continue: { title: 'Your song', about: 'Carry on where you left off' } satisfies CardWords,
      record: {
        title: 'Your sounds',
        about: 'Knock, clap, tap a cup. Get beats made of your sounds',
      } satisfies CardWords,
      tapABeat: {
        title: 'New beat',
        about: 'An empty grid. Tap the steps and hear them at once',
      } satisfies CardWords,
      writeABeat: {
        title: 'New beat',
        about: 'An empty song as code. Type a line and hear it at once',
      } satisfies CardWords,
      songs: {
        title: 'Songs',
        about: (songs: number, genres: number) =>
          `${songs} songs, ${genres} genres and the classics. Play one, then make it yours`,
      },
      learn: {
        title: 'Learn',
        about: (lessons: number) =>
          `${lessons} lessons with the coach, from the first kick to a full song`,
      },
      play: {
        title: 'Play',
        about: 'A piano across the screen, on any instrument. Record what you play',
      } satisfies CardWords,
      classics: {
        title: 'Learn the classics',
        about: (themes: number) =>
          `${themes} themes from the great symphonies. Hear them, play them, read them, code them`,
      },
    },
    screenTitle: 'Start',
    tour: { title: 'What it can do', about: 'Every feature, one tap from trying it' },
    manifesto: { title: 'Manifesto', about: 'Why it is made, by Petar Stoyanov' },
    footer: {
      path: 'Path',
      pathSpoken: 'Change what you want to make',
      look: 'Look',
      lookSpoken: 'Change the look',
      language: 'Language',
      languageSpoken: 'Change the language',
      about: 'About and credits',
    },
    beatSpoken: (drums: string) => `A beat written as code, lighting up as it plays: ${drums}.`,
    floppy: {
      showMe: 'Show me',
      notNow: 'Not now',
      notNowSpoken: 'Not now, Floppy',
      tips: {
        tour: 'Not sure where to start? I’ll show you everything we can do.',
        hum: 'Hum a tune, and every beat plays it as its hook. Your voice is never kept.',
        classics: (themes: number) =>
          `${themes} symphony themes are waiting in Learn the classics. Can you name them by ear?`,
        knock: 'A knock on the table makes a fine kick drum. Shall we record one?',
        code: 'Every beat here is a program. Tap a step and watch its line of code change.',
        orchestra:
          'There’s a whole orchestra in here, from violins to tuba. Hear it play Beethoven.',
        looks: (looks: number) =>
          `Fancy a change? There are ${looks} looks, from a modern studio to an old green screen.`,
      },
    },
  },
  bg: {
    overture: {
      headline: 'Всеки бийт\nе код.',
      lead: (languages: string) =>
        `Натракай го, направи го от свои звуци или го напиши на ${languages}.`,
      promise: 'Без акаунт · Без реклами · Без проследяване',
      begin: 'Започни',
    },
    pathChoice: {
      headline: 'Какво искаш да правиш?',
      lead: 'Тук музиката и кодът са едно. Избери колко от всяко искаш да виждаш.',
    },
    paths: {
      'code-to-music': {
        title: 'Код, който прави музика',
        about: 'Пиши код и го чуй как свири',
      },
      'music-and-code': {
        title: 'Музика, с кода до нея',
        about: 'Прави бийтове на слух и ги чети като код, когато ти е любопитно',
      },
      'music-only': {
        title: 'Само музика',
        about: 'Бийтове, песни и твоите звуци. Никакъв код',
      },
      'code-only': {
        title: 'Само код',
        about: 'Студиото се отваря на кода',
      },
      'own-sounds': {
        title: 'Бийтове от моите звуци',
        about: 'За творци: запиши какъвто и да е звук, вземи бийт, пусни го като видео',
      },
    },
    layouts: {
      'code-to-music': {
        headline: 'Пиши код.\nЧуй го.',
        lead: 'Всеки бийт тук е програма. Промени ред и музиката отговаря.',
      },
      'music-and-code': {
        headline: 'Направи бийт.\nПрочети го като код.',
        lead: 'Всеки бийт, който правиш тук, е и програма, която можеш да прочетеш.',
      },
      'music-only': {
        headline: 'Направи бийт.\nСамо музиката.',
        lead: 'Натискай стъпките, пусни песен, запиши свои звуци.',
      },
      'code-only': {
        headline: 'Музика като код.\nВсеки ред.',
        lead: 'Студиото се отваря на кода. Напиши бийт или виж как е построена песен.',
      },
      'own-sounds': {
        headline: 'Твоите звуци.\nТвоят бийт.',
        lead: 'Чукни, плесни, затананикай. Вземи бийт от това и го пусни като видео.',
      },
    },
    cards: {
      continue: { title: 'Твоята песен', about: 'Продължи откъдето спря' },
      record: {
        title: 'Твоите звуци',
        about: 'Чукни, плесни, потупай чаша. Вземи бийтове от твоите звуци',
      },
      tapABeat: {
        title: 'Нов бийт',
        about: 'Празна мрежа. Натискай стъпките и ги чуваш веднага',
      },
      writeABeat: {
        title: 'Нов бийт',
        about: 'Празна песен като код. Напиши ред и го чуваш веднага',
      },
      songs: {
        title: 'Песни',
        about: (songs: number, genres: number) =>
          `${songs} песни, ${genres} жанра и класиката. Пусни една и я направи своя`,
      },
      learn: {
        title: 'Учи',
        about: (lessons: number) => `${lessons} урока с коуча, от първия бас барабан до цяла песен`,
      },
      play: {
        title: 'Свири',
        about: 'Пиано на целия екран, на всеки инструмент. Запиши каквото свириш',
      } satisfies CardWords,
      classics: {
        title: 'Учи класиката',
        about: (themes: number) =>
          `${themes} теми от великите симфонии. Чуй ги, свири ги, чети ги, програмирай ги`,
      },
    },
    screenTitle: 'Начало',
    tour: { title: 'Какво може', about: 'Всяка функция, на едно докосване' },
    manifesto: { title: 'Манифест', about: 'Защо е създадено, от Петър Стоянов' },
    footer: {
      path: 'Път',
      pathSpoken: 'Промени какво искаш да правиш',
      look: 'Визия',
      lookSpoken: 'Промени визията',
      language: 'Език',
      languageSpoken: 'Промени езика',
      about: 'За приложението',
    },
    beatSpoken: (drums: string) => `Бийт, написан като код, който светва, докато свири: ${drums}.`,
    floppy: {
      showMe: 'Покажи ми',
      notNow: 'Не сега',
      notNowSpoken: 'Не сега, Флопи',
      tips: {
        tour: 'Не знаеш откъде да започнеш? Ще ти покажа всичко, което можем.',
        hum: 'Затананикай мелодия и всеки бийт ще я свири като хук. Гласът ти не се пази.',
        classics: (themes: number) =>
          `${themes} теми от симфонии те чакат в „Учи класиката“. Ще ги познаеш ли на слух?`,
        knock: 'Чукване по масата става чудесен бас барабан. Да запишем ли едно?',
        code: 'Всеки бийт тук е програма. Натисни стъпка и виж как се променя редът код.',
        orchestra: 'Тук има цял оркестър, от цигулки до туба. Чуй го как свири Бетовен.',
        looks: (looks: number) =>
          `Искаш промяна? Има ${looks} визии, от модерно студио до стар зелен екран.`,
      },
    },
  },
  es: {
    overture: {
      headline: 'Cada beat\nes código.',
      lead: (languages: string) =>
        `Tócalo con los dedos, créalo con tus propios sonidos o escríbelo en ${languages}.`,
      promise: 'Sin cuenta · Sin anuncios · Sin rastreo',
      begin: 'Empezar',
    },
    pathChoice: {
      headline: '¿Qué quieres crear?',
      lead: 'Aquí la música y el código son lo mismo. Elige cuánto quieres ver de cada uno.',
    },
    paths: {
      'code-to-music': {
        title: 'Código que hace música',
        about: 'Escribe código y escúchalo sonar',
      },
      'music-and-code': {
        title: 'Música, con el código al lado',
        about: 'Haz beats de oído y léelos como código cuando te pique la curiosidad',
      },
      'music-only': {
        title: 'Solo música',
        about: 'Beats, canciones y tus propios sonidos. Nada de código',
      },
      'code-only': {
        title: 'Solo código',
        about: 'El estudio se abre en el código',
      },
      'own-sounds': {
        title: 'Beats con mis sonidos',
        about: 'Para creadores: graba cualquier sonido, obtén un beat y publícalo como vídeo',
      },
    },
    layouts: {
      'code-to-music': {
        headline: 'Escribe código.\nEscúchalo sonar.',
        lead: 'Cada beat aquí es un programa. Cambia una línea y la música responde.',
      },
      'music-and-code': {
        headline: 'Haz un beat.\nLéelo como código.',
        lead: 'Cada beat que haces aquí es también un programa que puedes leer.',
      },
      'music-only': {
        headline: 'Haz un beat.\nSolo la música.',
        lead: 'Toca los pasos, escucha una canción, graba tus propios sonidos.',
      },
      'code-only': {
        headline: 'Música como código.\nLínea a línea.',
        lead: 'El estudio se abre en el código. Escribe un beat o mira cómo se construye una canción.',
      },
      'own-sounds': {
        headline: 'Tus sonidos.\nTu beat.',
        lead: 'Golpea, aplaude, tararea. Obtén un beat hecho con eso y publícalo como vídeo.',
      },
    },
    cards: {
      continue: { title: 'Tu canción', about: 'Sigue donde lo dejaste' },
      record: {
        title: 'Tus sonidos',
        about: 'Golpea, aplaude, toca un vaso. Obtén beats hechos con tus sonidos',
      },
      tapABeat: {
        title: 'Nuevo beat',
        about: 'Una cuadrícula vacía. Toca los pasos y escúchalos al instante',
      },
      writeABeat: {
        title: 'Nuevo beat',
        about: 'Una canción vacía como código. Escribe una línea y escúchala al instante',
      },
      songs: {
        title: 'Canciones',
        about: (songs: number, genres: number) =>
          `${songs} canciones, ${genres} géneros y los clásicos. Escucha una y hazla tuya`,
      },
      learn: {
        title: 'Aprende',
        about: (lessons: number) =>
          `${lessons} lecciones con el coach, del primer bombo a una canción completa`,
      },
      play: {
        title: 'Tocar',
        about: 'Un piano en toda la pantalla, con cualquier instrumento. Graba lo que tocas',
      } satisfies CardWords,
      classics: {
        title: 'Aprende los clásicos',
        about: (themes: number) =>
          `${themes} temas de las grandes sinfonías. Escúchalos, tócalos, léelos, prográmalos`,
      },
    },
    screenTitle: 'Inicio',
    tour: { title: 'Qué puede hacer', about: 'Cada función, a un toque de probarla' },
    manifesto: { title: 'Manifiesto', about: 'Por qué existe, por Petar Stoyanov' },
    footer: {
      path: 'Camino',
      pathSpoken: 'Cambiar lo que quieres crear',
      look: 'Aspecto',
      lookSpoken: 'Cambiar el aspecto',
      language: 'Idioma',
      languageSpoken: 'Cambiar el idioma',
      about: 'Acerca de y créditos',
    },
    beatSpoken: (drums: string) =>
      `Un beat escrito como código, que se ilumina mientras suena: ${drums}.`,
    floppy: {
      showMe: 'Enséñamelo',
      notNow: 'Ahora no',
      notNowSpoken: 'Ahora no, Floppy',
      tips: {
        tour: '¿No sabes por dónde empezar? Te enseño todo lo que podemos hacer.',
        hum: 'Tararea una melodía y cada beat la toca como gancho. Tu voz nunca se guarda.',
        classics: (themes: number) =>
          `${themes} temas sinfónicos te esperan en Aprende los clásicos. ¿Los reconoces de oído?`,
        knock: 'Un golpe en la mesa es un bombo estupendo. ¿Grabamos uno?',
        code: 'Cada beat aquí es un programa. Toca un paso y mira cómo cambia su línea de código.',
        orchestra:
          'Aquí dentro hay una orquesta entera, de violines a tuba. Escúchala tocar a Beethoven.',
        looks: (looks: number) =>
          `¿Te apetece un cambio? Hay ${looks} aspectos, de un estudio moderno a una vieja pantalla verde.`,
      },
    },
  },
  de: {
    overture: {
      headline: 'Jeder Beat\nist Code.',
      lead: (languages: string) =>
        `Tipp ihn ein, bau ihn aus deinen eigenen Sounds oder schreib ihn in ${languages}.`,
      promise: 'Kein Konto · Keine Werbung · Kein Tracking',
      begin: 'Los geht’s',
    },
    pathChoice: {
      headline: 'Was möchtest du machen?',
      lead: 'Musik und Code sind hier eins. Wähle, wie viel du von beidem sehen willst.',
    },
    paths: {
      'code-to-music': {
        title: 'Code, der Musik macht',
        about: 'Schreib Code und hör ihn spielen',
      },
      'music-and-code': {
        title: 'Musik, mit dem Code daneben',
        about: 'Mach Beats nach Gehör und lies sie als Code, wenn du neugierig bist',
      },
      'music-only': {
        title: 'Nur Musik',
        about: 'Beats, Songs und deine eigenen Sounds. Kein Code in Sicht',
      },
      'code-only': {
        title: 'Nur Code',
        about: 'Das Studio öffnet sich im Code',
      },
      'own-sounds': {
        title: 'Beats aus meinen Sounds',
        about: 'Für Creator: nimm einen Sound auf, bekomm einen Beat, poste ihn als Video',
      },
    },
    layouts: {
      'code-to-music': {
        headline: 'Schreib Code.\nHör ihn spielen.',
        lead: 'Jeder Beat hier ist ein Programm. Ändere eine Zeile, und die Musik antwortet.',
      },
      'music-and-code': {
        headline: 'Mach einen Beat.\nLies ihn als Code.',
        lead: 'Jeder Beat, den du hier machst, ist auch ein Programm, das du lesen kannst.',
      },
      'music-only': {
        headline: 'Mach einen Beat.\nNur die Musik.',
        lead: 'Tippe die Steps, spiel einen Song, nimm deine eigenen Sounds auf.',
      },
      'code-only': {
        headline: 'Musik als Code.\nZeile für Zeile.',
        lead: 'Das Studio öffnet sich im Code. Schreib einen Beat oder sieh, wie ein Song gebaut ist.',
      },
      'own-sounds': {
        headline: 'Deine Sounds.\nDein Beat.',
        lead: 'Klopfen, klatschen, summen. Bekomm einen Beat daraus und poste ihn als Video.',
      },
    },
    cards: {
      continue: { title: 'Dein Song', about: 'Mach weiter, wo du aufgehört hast' },
      record: {
        title: 'Deine Sounds',
        about: 'Klopf, klatsch, tipp an eine Tasse. Bekomm Beats aus deinen Sounds',
      },
      tapABeat: {
        title: 'Neuer Beat',
        about: 'Ein leeres Raster. Tippe die Steps und hör sie sofort',
      },
      writeABeat: {
        title: 'Neuer Beat',
        about: 'Ein leerer Song als Code. Schreib eine Zeile und hör sie sofort',
      },
      songs: {
        title: 'Songs',
        about: (songs: number, genres: number) =>
          `${songs} Songs, ${genres} Genres und die Klassiker. Spiel einen und mach ihn zu deinem`,
      },
      learn: {
        title: 'Lernen',
        about: (lessons: number) =>
          `${lessons} Lektionen mit dem Coach, von der ersten Kick bis zum ganzen Song`,
      },
      play: {
        title: 'Spielen',
        about:
          'Ein Klavier über den ganzen Bildschirm, mit jedem Instrument. Nimm auf, was du spielst',
      } satisfies CardWords,
      classics: {
        title: 'Lerne die Klassiker',
        about: (themes: number) =>
          `${themes} Themen der großen Sinfonien. Hören, spielen, lesen, programmieren`,
      },
    },
    screenTitle: 'Start',
    tour: { title: 'Was es kann', about: 'Jede Funktion, einen Tipp vom Ausprobieren entfernt' },
    manifesto: { title: 'Manifest', about: 'Warum es das gibt, von Petar Stoyanov' },
    footer: {
      path: 'Weg',
      pathSpoken: 'Ändern, was du machen willst',
      look: 'Look',
      lookSpoken: 'Den Look ändern',
      language: 'Sprache',
      languageSpoken: 'Die Sprache ändern',
      about: 'Über und Credits',
    },
    beatSpoken: (drums: string) =>
      `Ein Beat, als Code geschrieben, der beim Spielen aufleuchtet: ${drums}.`,
    floppy: {
      showMe: 'Zeig’s mir',
      notNow: 'Jetzt nicht',
      notNowSpoken: 'Jetzt nicht, Floppy',
      tips: {
        tour: 'Weißt du nicht, wo du anfangen sollst? Ich zeig dir alles, was wir können.',
        hum: 'Summ eine Melodie, und jeder Beat spielt sie als Hook. Deine Stimme wird nie gespeichert.',
        classics: (themes: number) =>
          `${themes} Sinfonie-Themen warten in „Lerne die Klassiker“. Erkennst du sie am Klang?`,
        knock: 'Ein Klopfen auf den Tisch ist eine prima Kick. Sollen wir eins aufnehmen?',
        code: 'Jeder Beat hier ist ein Programm. Tippe einen Step und sieh, wie sich seine Codezeile ändert.',
        orchestra:
          'Hier drin steckt ein ganzes Orchester, von Geigen bis Tuba. Hör es Beethoven spielen.',
        looks: (looks: number) =>
          `Lust auf Abwechslung? Es gibt ${looks} Looks, vom modernen Studio bis zum alten grünen Bildschirm.`,
      },
    },
  },
});
