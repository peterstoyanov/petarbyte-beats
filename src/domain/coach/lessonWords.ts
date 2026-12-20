import type { Locale } from '@/domain/i18n/locales';

import { translatedText, type CoachWords } from './coachText';
import { LESSONS, type Lesson, type LessonStep } from './lessons';
import type { CoachContext } from './topics';

type Translated = Exclude<Locale, 'en'>;

/** A step's words, or words that name something of the beat, such as the pattern on screen. */
type StepWords = CoachWords | ((context: CoachContext) => CoachWords);

type LessonWords = {
  readonly title: string;
  readonly music: string;
  readonly code: string;
  /** Each step's paragraphs of words, in order; its code stays as English writes it. */
  readonly steps: readonly StepWords[];
  readonly ending: CoachWords;
};

type LanguageWords = {
  /** The button under a step that is only read. */
  readonly gotIt: string;
  readonly lessons: readonly LessonWords[];
};

/*
 * The lessons in each language, the studio's buttons named as each language's studio names them.
 * Code, note names, chord names and the names in code (Drums.Shaker) stay as they are.
 */
const LESSON_WORDS = {
  bg: {
    gotIt: 'Разбрах',
    lessons: [
      {
        title: 'Пулсът',
        music: 'кикът и ударът',
        code: 'низ',
        steps: [
          [
            'Всяка песен започва с пулс. В раздела Ритъм докосни **първото квадратче от всяка група от четири** в реда на кика: стъпки 0, 4, 8 и 12. Това е кик на всеки удар, наречен **four on the floor**.',
          ],
          ['Натисни **Пусни**. Усети го: бум, бум, бум, бум.'],
          [
            'Сега погледни кода. Кикът е **низ** (string), текст в кавички, и всеки знак е една стъпка: `x` е удар, `.` е пауза.',
            '**В кода** натисни Редактирай, смени една `.` с `x` и слушай.',
          ],
        ],
        ending: [
          'Току-що програмира ритъм. **Музика:** ударът е четири стъпки и кикът го отбелязва. **Код:** низът е текст и тук всеки знак означава нещо.',
        ],
      },
      {
        title: 'Бекбийтът',
        music: 'снеър и пляскане на 2 и 4',
        code: 'променливи',
        steps: [
          [
            'Кикът сам е сърдечен ритъм. Песните добавят **бекбийт**: пляскане или снеър на ударите 2 и 4. Добави **пляскане**: натисни Добави канал под ритъма.',
          ],
          ['Сложи пляскането на **стъпки 4 и 12** (удари 2 и 4) и го пусни.'],
          [
            'Виж новия ред в кода:',
            'Това е **променлива**: име за нещо. Сега кодът може да каже `clap.Volume = 0.6;` и да има предвид точно това пляскане. Преименувай го: задръж името му в раздела Ритъм, натисни Преименувай и напиши ново име. Кодът го следва.',
          ],
        ],
        ending: [
          '**Музика:** бекбийтът на 2 и 4 е в почти всяка поп и хип-хоп песен. **Код:** променливата дава на нещо име, което можеш да използваш пак.',
        ],
      },
      {
        title: 'Хай-хетите и цикълът',
        music: 'осмини',
        code: 'цикли',
        steps: [
          [
            'Добави **хай-хет** и запълни **всяка втора стъпка** (0, 2, 4 и т.н.): осем удара, осмините, които държат времето.',
          ],
          [
            'Как компютърът свири това? С **цикъл**. Докосни темпото до Пусни, после натисни **Една стъпка напред** (▶|) четири пъти и чуй всяка стъпка сама.',
          ],
          [
            'Това е: **за всяка стъпка** удари барабаните, които имат x там, после изчакай една стъпка. Шестнайсет пъти на такт, безкрай. Цикълът прави едно и също много пъти, всеки път с различна стойност (тук номера на стъпката).',
          ],
        ],
        ending: [
          '**Музика:** хай-хетите на осмини държат грува. **Код:** цикълът повтаря работа, а номерът на стъпката е променливата, която се мени.',
        ],
      },
      {
        title: 'Темпо и суинг',
        music: 'колко бързо и колко свободно',
        code: 'числа и именувани аргументи',
        steps: [
          [
            'Този ритъм е на 120 BPM. Хип-хопът е по-бавен. Сложи темпото на **около 90**: докосни темпото до Пусни, после натисни − или + или го напиши.',
          ],
          [
            'Сега му дай **суинг**: вдигни Суинг на **30%** или повече и го пусни. Всяка втора стъпка идва малко по-късно и ритъмът започва да подскача.',
          ],
          [
            'В кода и двете са **именувани аргументи** на песента:',
            'Числото е без кавички. Името пред него казва за коя настройка е.',
          ],
        ],
        ending: [
          '**Музика:** темпото е скоростта, суингът е усещането. **Код:** числа и именувани аргументи, с които извикването се чете като изречение.',
        ],
      },
      {
        title: 'Първият ти акорд',
        music: 'ноти и акорди',
        code: 'извикване на метод',
        steps: [
          [
            'Барабаните са ритъм; сега малко хармония. Добави **Роял** (или други клавишни) с Добави канал.',
          ],
          [
            'В Ноти, пиано ролката, сложи **Рисувай** на **Акорд в тоналността**, после докосни **A3** на първата стъпка. Получаваш ла минор: A, C и E заедно.',
          ],
          [
            'Ето акорда в кода:',
            'Това е **извикване на метод**: от пианото се иска да свири (Play) с три **аргумента**: стъпката, от която започва, колко стъпки да държи и нотите. Смени 8 на 16 в кода и чуй как звучи по-дълго.',
          ],
        ],
        ending: [
          '**Музика:** акордът е ноти, свирени заедно; A C E е ла минор. **Код:** извикването на метод иска от обект да направи нещо, с аргументи по ред.',
        ],
      },
      {
        title: 'Прогресия',
        music: 'акорди, които се движат',
        code: 'повтарящи се извиквания',
        steps: [
          [
            'Един акорд омръзва. Песните минават през **прогресия**, обикновено по акорд на такт. С Рисувай на **Акорд в тоналността** добави акорд в началото на тактове 2, 3 и 4 (стъпки 16, 32 и 48). Опитай F, C и G.',
          ],
          [
            'Пусни го: Am, F, C, G. Прогресията **i VI III VII**, в хиляда песни. В кода това са четири извиквания с еднаква форма и различни стойности:',
            'Когато кодът се повтаря и се менят само стойностите, цикъл през списък от акорди би могъл да го напише вместо теб.',
          ],
        ],
        ending: [
          '**Музика:** прогресията е път от акорди, който се връща у дома. **Код:** едно и също извикване с различни стойности е шаблон, който цикъл може да направи.',
        ],
      },
      {
        title: 'Бас и сайдчейн',
        music: 'ниските честоти',
        code: 'свойства',
        steps: [
          [
            'Добави **Суб бас** или **Синтезаторен бас**, после нарисувай няколко ниски ноти в Ноти (F2 е у дома във фа минор).',
          ],
          [
            'Сега накарай баса да **се снишава под кика**: задръж името му в раздела Ритъм за настройките и вдигни **Сайдчейн** над 50%. Пусни го и чуй как пулсира.',
          ],
          [
            'В кода това копче е **свойство** (property):',
            'Обектът пази стойности и точката стига до тях. Всяко копче тук е свойство, а кодът пише само тези, които си променил.',
          ],
        ],
        ending: [
          '**Музика:** басът свири основните тонове, сайдчейнът прави място за кика. **Код:** свойствата са настройките на един обект.',
        ],
      },
      {
        title: 'Напиши го сам',
        music: 'груув от нищото',
        code: 'писане на собствен ред',
        steps: [
          [
            'Време е за писане. В раздела Код натисни Редактирай и напиши нов ред за барабан в края:',
            'После смени x и точките, както искаш.',
          ],
          [
            'Вече е в мрежата. Добави още един звук с код, някой от тези: `Drums.Conga` `Drums.Rimshot` `Drums.Tambourine` `Drums.Claves`. Ако ред е сгрешен, червеният ред под кода казва как да го поправиш.',
          ],
        ],
        ending: ['**Музика:** слоевете перкусии правят груув. **Код:** написа C#, който звучи.'],
      },
      {
        title: 'Патерните и песента',
        music: 'частите на песента',
        code: 'обекти в списък',
        steps: [
          [
            'Песента е части по ред. В раздела Песен натисни **Копирай**, за да копираш този патерн, после промени копието малко (махни кика или добави брейк).',
          ],
          ({ pattern }) => [
            `Добави патерните към песента с **Добави ${pattern.name}** (добавя този, който редактираш), докато песента има поне **четири** части, после докосни темпото до Пусни, избери **Пусни песента** и натисни Пусни.`,
          ],
          [
            'В кода всеки патерн е **обект** с име, а аранжиментът е **списък** от тях:',
            'Един и същ обект може да е в списъка много пъти: така се връща припевът.',
          ],
        ],
        ending: [
          'Това са всички уроци. Можеш да направиш ритъм, да го напишеш в код и да го прочетеш. Питай ме каквото искаш, по всяко време.',
        ],
      },
    ],
  },
  es: {
    gotIt: 'Entendido',
    lessons: [
      {
        title: 'El pulso',
        music: 'el bombo y el pulso',
        code: 'una cadena',
        steps: [
          [
            'Toda canción empieza con un pulso. En la pestaña Ritmo, toca **la primera casilla de cada grupo de cuatro** en la fila del bombo: pasos 0, 4, 8 y 12. Es un bombo en cada tiempo, lo que se llama **four on the floor**.',
          ],
          ['Pulsa **Reproducir**. Siéntelo: bum, bum, bum, bum.'],
          [
            'Ahora mira el código. El bombo es una **cadena** (string), texto entre comillas, y cada carácter es un paso: `x` es un golpe, `.` es un silencio.',
            '**En el código**, pulsa Editar, cambia un `.` por una `x` y escucha.',
          ],
        ],
        ending: [
          'Acabas de programar un ritmo. **Música:** un tiempo son cuatro pasos y el bombo lo marca. **Código:** una cadena es texto, y aquí cada carácter significa algo.',
        ],
      },
      {
        title: 'El backbeat',
        music: 'caja y palmada en el 2 y el 4',
        code: 'variables',
        steps: [
          [
            'Un bombo solo es un latido. Las canciones añaden el **backbeat**: una palmada o una caja en los tiempos 2 y 4. Añade una **palmada**: pulsa Añadir canal bajo el ritmo.',
          ],
          ['Pon la palmada en los **pasos 4 y 12** (tiempos 2 y 4) y tócala.'],
          [
            'Mira la nueva línea del código:',
            'Eso es una **variable**: un nombre para una cosa. Ahora el código puede decir `clap.Volume = 0.6;` y referirse a esta palmada. Cámbiale el nombre: mantén pulsado su nombre en la pestaña Ritmo, pulsa Renombrar y escribe uno nuevo. El código lo sigue.',
          ],
        ],
        ending: [
          '**Música:** el backbeat en el 2 y el 4 está en casi todas las canciones de pop y hip-hop. **Código:** una variable da a una cosa un nombre que puedes volver a usar.',
        ],
      },
      {
        title: 'Hi-hats y el bucle',
        music: 'corcheas',
        code: 'bucles',
        steps: [
          [
            'Añade un **hi-hat** y rellena **un paso sí y otro no** (0, 2, 4 y así): ocho golpes, las corcheas que llevan el tiempo.',
          ],
          [
            '¿Cómo toca esto el ordenador? Con un **bucle**. Toca el tempo junto a Reproducir y pulsa **Un paso adelante** (▶|) cuatro veces, escuchando cada paso por separado.',
          ],
          [
            'Eso es: **para cada paso**, golpea los tambores que tienen una x ahí y espera un paso. Dieciséis veces por compás, sin parar. Un bucle hace lo mismo muchas veces con un valor distinto cada vez (aquí, el número de paso).',
          ],
        ],
        ending: [
          '**Música:** los hi-hats en corcheas sostienen el groove. **Código:** un bucle repite trabajo, y el número de paso es la variable que cambia.',
        ],
      },
      {
        title: 'Tempo y swing',
        music: 'qué tan rápido y qué tan suelto',
        code: 'números y argumentos con nombre',
        steps: [
          [
            'Este ritmo va a 120 BPM. El hip-hop va más lento. Pon el tempo en **unos 90**: toca el tempo junto a Reproducir y pulsa − o +, o escríbelo.',
          ],
          [
            'Ahora dale **swing**: sube el Swing al **30%** o más y tócalo. Cada segundo paso llega un poco tarde y el ritmo empieza a botar.',
          ],
          [
            'En el código, los dos son **argumentos con nombre** de la canción:',
            'Un número va sin comillas. El nombre delante dice a qué ajuste pertenece.',
          ],
        ],
        ending: [
          '**Música:** el tempo es la velocidad, el swing es el feeling. **Código:** números, y argumentos con nombre que hacen que una llamada se lea como una frase.',
        ],
      },
      {
        title: 'Tu primer acorde',
        music: 'notas y acordes',
        code: 'llamar a un método',
        steps: [
          [
            'La batería es ritmo; ahora algo de armonía. Añade un **Piano de cola** (o cualquier teclado) con Añadir canal.',
          ],
          [
            'En Notas, el piano roll, pon **Dibujar** en **Acorde en la tonalidad** y toca **A3** en el primer paso. Obtienes La menor: A, C y E a la vez.',
          ],
          [
            'Aquí está el acorde en el código:',
            'Eso es una **llamada a un método**: se le pide al piano que toque (Play) con tres **argumentos**: el paso en el que empieza, cuántos pasos dura y las notas. Cambia el 8 por 16 en el código y oye cómo suena más tiempo.',
          ],
        ],
        ending: [
          '**Música:** un acorde son notas tocadas a la vez; A C E es La menor. **Código:** una llamada a un método pide a un objeto que haga algo, con los argumentos en orden.',
        ],
      },
      {
        title: 'Una progresión',
        music: 'acordes que se mueven',
        code: 'repetir un patrón de llamadas',
        steps: [
          [
            'Un solo acorde aburre. Las canciones recorren una **progresión**, normalmente un acorde por compás. Con Dibujar en **Acorde en la tonalidad**, añade un acorde al inicio de los compases 2, 3 y 4 (pasos 16, 32 y 48). Prueba F, C y G.',
          ],
          [
            'Tócalo: Am, F, C, G. La progresión **i VI III VII**, en mil canciones. En el código son cuatro llamadas con la misma forma y valores distintos:',
            'Cuando el código se repite y solo cambian los valores, un bucle sobre una lista de acordes podría escribirlo por ti.',
          ],
        ],
        ending: [
          '**Música:** una progresión es un camino de acordes que vuelve a casa. **Código:** la misma llamada con valores distintos es un patrón que un bucle puede hacer.',
        ],
      },
      {
        title: 'Bajo y sidechain',
        music: 'los graves',
        code: 'propiedades',
        steps: [
          [
            'Añade un **Sub bajo** o un **Bajo de sintetizador** y dibuja unas notas graves en Notas (F2 es la casa en Fa menor).',
          ],
          [
            'Ahora haz que el bajo **se hunda bajo el bombo**: mantén pulsado su nombre en la pestaña Ritmo para ver sus ajustes y sube el **Sidechain** por encima del 50%. Tócalo y escucha cómo bombea.',
          ],
          [
            'En el código esa perilla es una **propiedad**:',
            'Un objeto guarda valores, y un punto llega a ellos. Cada perilla aquí es una propiedad, y el código solo escribe las que has cambiado.',
          ],
        ],
        ending: [
          '**Música:** el bajo toca las fundamentales, el sidechain deja sitio al bombo. **Código:** las propiedades son los ajustes de un objeto.',
        ],
      },
      {
        title: 'Escríbelo tú',
        music: 'un groove desde cero',
        code: 'escribir tu propia línea',
        steps: [
          [
            'Hora de teclear. En la pestaña Código pulsa Editar y escribe una nueva línea de batería al final:',
            'Luego cambia las x y los puntos como quieras.',
          ],
          [
            'Ya está en la cuadrícula. Añade un sonido más por código, cualquiera de estos: `Drums.Conga` `Drums.Rimshot` `Drums.Tambourine` `Drums.Claves`. Si una línea está mal, la línea roja bajo el código dice cómo arreglarla.',
          ],
        ],
        ending: [
          '**Música:** las capas de percusión hacen un groove. **Código:** has escrito C# que suena.',
        ],
      },
      {
        title: 'Patrones y la canción',
        music: 'las partes de una canción',
        code: 'objetos en una lista',
        steps: [
          [
            'Una canción son partes en orden. En la pestaña Canción pulsa **Duplicar** para copiar este patrón y cambia un poco la copia (quita el bombo o añade un redoble).',
          ],
          ({ pattern }) => [
            `Añade los patrones a la canción con **Añadir ${pattern.name}** (añade el que estás editando) hasta que tenga al menos **cuatro** partes; luego toca el tempo junto a Reproducir, elige **Tocar la canción** y pulsa Reproducir.`,
          ],
          [
            'En el código cada patrón es un **objeto** con nombre, y el arreglo es una **lista** de ellos:',
            'El mismo objeto puede estar muchas veces en la lista: así vuelve el estribillo.',
          ],
        ],
        ending: [
          'Esas son todas las lecciones. Sabes hacer un ritmo, escribirlo en código y leerlo. Pregúntame lo que quieras, cuando quieras.',
        ],
      },
    ],
  },
  de: {
    gotIt: 'Verstanden',
    lessons: [
      {
        title: 'Der Puls',
        music: 'die Kick und der Schlag',
        code: 'ein String',
        steps: [
          [
            'Jeder Song beginnt mit einem Puls. Tippe im Tab Beat in der Kick-Reihe auf **das erste Feld jeder Vierergruppe**: Schritte 0, 4, 8 und 12. Das ist eine Kick auf jedem Schlag, genannt **Four on the Floor**.',
          ],
          ['Tippe auf **Abspielen**. Fühl es: bumm, bumm, bumm, bumm.'],
          [
            'Sieh dir jetzt den Code an. Die Kick ist ein **String**, Text in Anführungszeichen, und jedes Zeichen ist ein Schritt: `x` ist ein Schlag, `.` eine Pause.',
            'Tippe **im Code** auf Bearbeiten, ändere einen `.` in ein `x` und hör zu.',
          ],
        ],
        ending: [
          'Du hast gerade einen Rhythmus programmiert. **Musik:** Ein Schlag sind vier Schritte, und die Kick markiert ihn. **Code:** Ein String ist Text, und hier bedeutet jedes Zeichen etwas.',
        ],
      },
      {
        title: 'Der Backbeat',
        music: 'Snare und Clap auf 2 und 4',
        code: 'Variablen',
        steps: [
          [
            'Eine Kick allein ist ein Herzschlag. Songs fügen den **Backbeat** hinzu: einen Clap oder eine Snare auf den Schlägen 2 und 4. Füge einen **Clap** hinzu: Tippe unter dem Beat auf Kanal hinzufügen.',
          ],
          ['Setze den Clap auf **Schritte 4 und 12** (Schläge 2 und 4) und spiel ihn ab.'],
          [
            'Sieh dir die neue Zeile im Code an:',
            'Das ist eine **Variable**: ein Name für eine Sache. Jetzt kann der Code `clap.Volume = 0.6;` sagen und genau diesen Clap meinen. Benenne ihn um: Halte seinen Namen im Tab Beat gedrückt, tippe auf Umbenennen und gib einen neuen Namen ein. Der Code folgt.',
          ],
        ],
        ending: [
          '**Musik:** Der Backbeat auf 2 und 4 steckt in fast jedem Pop- und Hip-Hop-Song. **Code:** Eine Variable gibt einer Sache einen Namen, den du wieder benutzen kannst.',
        ],
      },
      {
        title: 'Hi-Hats und die Schleife',
        music: 'Achtelnoten',
        code: 'Schleifen',
        steps: [
          [
            'Füge eine **Hi-Hat** hinzu und fülle **jeden zweiten Schritt** (0, 2, 4 und so weiter): acht Schläge, die Achtel, die die Zeit halten.',
          ],
          [
            'Wie spielt der Computer das? Mit einer **Schleife**. Tippe auf das Tempo neben Abspielen, dann viermal auf **Einen Schritt vor** (▶|), und hör dir jeden Schritt einzeln an.',
          ],
          [
            'Das ist es: **Für jeden Schritt** schlag die Drums an, die dort ein x haben, dann warte einen Schritt. Sechzehnmal pro Takt, endlos. Eine Schleife macht dasselbe viele Male, jedes Mal mit einem anderen Wert (hier die Nummer des Schritts).',
          ],
        ],
        ending: [
          '**Musik:** Hi-Hats auf Achteln halten den Groove zusammen. **Code:** Eine Schleife wiederholt Arbeit, und die Nummer des Schritts ist die Variable, die sich ändert.',
        ],
      },
      {
        title: 'Tempo und Swing',
        music: 'wie schnell und wie locker',
        code: 'Zahlen und benannte Argumente',
        steps: [
          [
            'Dieser Beat läuft mit 120 BPM. Hip-Hop liegt tiefer. Stell das Tempo auf **etwa 90**: Tippe auf das Tempo neben Abspielen, dann auf − oder +, oder gib es ein.',
          ],
          [
            'Jetzt gib ihm **Swing**: Dreh Swing auf **30%** oder mehr und spiel ihn ab. Jeder zweite Schritt kommt etwas später, und der Beat fängt an zu federn.',
          ],
          [
            'Im Code sind beide **benannte Argumente** des Songs:',
            'Eine Zahl steht ohne Anführungszeichen. Der Name davor sagt, für welche Einstellung sie ist.',
          ],
        ],
        ending: [
          '**Musik:** Das Tempo ist die Geschwindigkeit, der Swing das Gefühl. **Code:** Zahlen und benannte Argumente, mit denen sich ein Aufruf wie ein Satz liest.',
        ],
      },
      {
        title: 'Dein erster Akkord',
        music: 'Noten und Akkorde',
        code: 'eine Methode aufrufen',
        steps: [
          [
            'Drums sind Rhythmus; jetzt etwas Harmonie. Füge mit Kanal hinzufügen einen **Flügel** (oder andere Tasten) hinzu.',
          ],
          [
            'Stell in Noten, der Pianorolle, **Zeichnen** auf **Akkord der Tonart** und tippe auf dem ersten Schritt auf **A3**. Du bekommst a-Moll: A, C und E zusammen.',
          ],
          [
            'Hier ist der Akkord im Code:',
            'Das ist ein **Methodenaufruf**: Das Klavier soll spielen (Play), mit drei **Argumenten**: dem Schritt, auf dem es beginnt, wie viele Schritte es hält, und den Noten. Ändere im Code die 8 in 16 und hör, wie er länger klingt.',
          ],
        ],
        ending: [
          '**Musik:** Ein Akkord sind Noten, die zusammen erklingen; A C E ist a-Moll. **Code:** Ein Methodenaufruf bittet ein Objekt, etwas zu tun, mit Argumenten in fester Reihenfolge.',
        ],
      },
      {
        title: 'Eine Akkordfolge',
        music: 'Akkorde, die sich bewegen',
        code: 'ein Muster von Aufrufen wiederholen',
        steps: [
          [
            'Ein Akkord wird langweilig. Songs gehen durch eine **Akkordfolge**, meist ein Akkord pro Takt. Füge mit Zeichnen auf **Akkord der Tonart** am Anfang der Takte 2, 3 und 4 einen Akkord hinzu (Schritte 16, 32 und 48). Probier F, C und G.',
          ],
          [
            'Spiel es ab: Am, F, C, G. Die Folge **i VI III VII**, in tausend Songs. Im Code sind das vier Aufrufe mit derselben Form und anderen Werten:',
            'Wenn sich Code wiederholt und nur die Werte wechseln, könnte eine Schleife über eine Liste von Akkorden ihn für dich schreiben.',
          ],
        ],
        ending: [
          '**Musik:** Eine Akkordfolge ist ein Weg aus Akkorden, der nach Hause führt. **Code:** Derselbe Aufruf mit anderen Werten ist ein Muster, das eine Schleife erzeugen kann.',
        ],
      },
      {
        title: 'Bass und Sidechain',
        music: 'die Tiefen',
        code: 'Eigenschaften',
        steps: [
          [
            'Füge einen **Subbass** oder einen **Synthbass** hinzu und zeichne ein paar tiefe Noten in Noten (F2 ist in f-Moll zu Hause).',
          ],
          [
            'Lass den Bass jetzt **unter der Kick abtauchen**: Halte seinen Namen im Tab Beat gedrückt, um seine Einstellungen zu öffnen, und dreh **Sidechain** über 50%. Spiel ihn ab und hör, wie er pumpt.',
          ],
          [
            'Im Code ist dieser Regler eine **Eigenschaft** (Property):',
            'Ein Objekt hält Werte, und ein Punkt erreicht sie. Jeder Regler hier ist eine Eigenschaft, und der Code schreibt nur die, die du geändert hast.',
          ],
        ],
        ending: [
          '**Musik:** Der Bass spielt die Grundtöne, der Sidechain macht Platz für die Kick. **Code:** Eigenschaften sind die Einstellungen eines Objekts.',
        ],
      },
      {
        title: 'Schreib es selbst',
        music: 'ein Groove aus dem Nichts',
        code: 'deine eigene Zeile schreiben',
        steps: [
          [
            'Zeit zu tippen. Tippe im Tab Code auf Bearbeiten und schreib am Ende eine neue Drum-Zeile:',
            'Dann ändere die x und Punkte, wie du willst.',
          ],
          [
            'Jetzt ist es im Raster. Füge per Code noch einen Sound hinzu, einen von diesen: `Drums.Conga` `Drums.Rimshot` `Drums.Tambourine` `Drums.Claves`. Ist eine Zeile falsch, sagt die rote Zeile unter dem Code, wie du sie korrigierst.',
          ],
        ],
        ending: [
          '**Musik:** Schichten aus Percussion machen einen Groove. **Code:** Du hast C# geschrieben, das klingt.',
        ],
      },
      {
        title: 'Patterns und der Song',
        music: 'die Teile eines Songs',
        code: 'Objekte in einer Liste',
        steps: [
          [
            'Ein Song sind Teile in einer Reihenfolge. Tippe im Tab Song auf **Duplizieren**, um dieses Pattern zu kopieren, und ändere die Kopie ein wenig (nimm die Kick raus oder füge ein Fill hinzu).',
          ],
          ({ pattern }) => [
            `Füge die Patterns mit **${pattern.name} hinzufügen** zum Song hinzu (es fügt das hinzu, das du bearbeitest), bis der Song mindestens **vier** Teile hat. Tippe dann auf das Tempo neben Abspielen, wähle **Song abspielen** und tippe auf Abspielen.`,
          ],
          [
            'Im Code ist jedes Pattern ein **Objekt** mit einem Namen, und das Arrangement ist eine **Liste** davon:',
            'Dasselbe Objekt kann viele Male in der Liste stehen: So kommt eine Hook zurück.',
          ],
        ],
        ending: [
          'Das waren alle Lektionen. Du kannst einen Beat machen, ihn in Code schreiben und ihn lesen. Frag mich, was du willst, jederzeit.',
        ],
      },
    ],
  },
} as const satisfies Record<Translated, LanguageWords>;

const wordsOf = (words: StepWords, context: CoachContext): CoachWords =>
  typeof words === 'function' ? words(context) : words;

const translatedStep = (step: LessonStep, words: StepWords | undefined, gotIt: string) => ({
  ...step,
  say: (context: CoachContext) =>
    words === undefined
      ? step.say(context)
      : translatedText(step.say(context), wordsOf(words, context)),
  goal: step.goal.kind === 'read' ? { ...step.goal, label: gotIt } : step.goal,
});

const translatedLesson = (
  lesson: Lesson,
  words: LessonWords | undefined,
  gotIt: string,
): Lesson => {
  if (words === undefined) return lesson;
  const [first, ...rest] = lesson.steps;
  return {
    ...lesson,
    title: words.title,
    music: words.music,
    code: words.code,
    steps: [
      translatedStep(first, words.steps[0], gotIt),
      ...rest.map((step, index) => translatedStep(step, words.steps[index + 1], gotIt)),
    ],
    ending: translatedText(lesson.ending, words.ending),
  };
};

const lessonsInWords = ({ gotIt, lessons }: LanguageWords): readonly Lesson[] =>
  LESSONS.map((lesson, index) => translatedLesson(lesson, lessons[index], gotIt));

const TRANSLATED_LESSONS: Readonly<Record<Translated, readonly Lesson[]>> = {
  bg: lessonsInWords(LESSON_WORDS.bg),
  es: lessonsInWords(LESSON_WORDS.es),
  de: lessonsInWords(LESSON_WORDS.de),
};

/**
 * The lessons in a language: the same steps, checks and help as English's, in the language's
 * words. The steps' code is kept, since the code reads the same in every language.
 */
export const lessonsIn = (locale: Locale): readonly Lesson[] =>
  locale === 'en' ? LESSONS : TRANSLATED_LESSONS[locale];
