import { HISTORY_LIMIT } from '@/domain/editing/history';
import { DRUMS, INSTRUMENTS } from '@/domain/sounds/catalog';

import { LESSONS } from './lessons';
import { stepSeconds } from './topics';
import type { LanguageTopics } from './topicWords';

/** The coach's topics in Spanish, each under the title English gives it. */
export const TOPIC_WORDS_ES: LanguageTopics = {
  'Tempo (BPM)': {
    keywords: ['tempo', 'velocidad', 'rápido', 'lento', 'pulsaciones por minuto'],
    title: 'Tempo (BPM)',
    answer: ({ song }) => [
      `El tempo es lo rápido que va la canción, en **pulsaciones por minuto** (BPM). De 70 a 90 se siente relajado (lo-fi, R&B), de 120 a 128 hace bailar (house), 140 es trap y drill (se siente a media velocidad). El tuyo es **${song.bpm} BPM**. En el código es un argumento con nombre de la canción:`,
    ],
    actions: ['Poner 90 BPM', 'Poner 140 BPM'],
  },
  Steps: {
    keywords: ['paso', 'pasos', 'semicorchea', 'cuadrícula', 'casilla'],
    title: 'Pasos',
    answer: ({ song }) => [
      `Un paso es una casilla de la cuadrícula: una **semicorchea**. Cuatro pasos hacen un tiempo y dieciséis un compás. A ${song.bpm} BPM un paso dura 60 / ${song.bpm} / 4 = ${stepSeconds(song.bpm)} s. El código recorre los pasos con un bucle, uno a uno.`,
    ],
    actions: ['Ir paso a paso', 'Muéstrame la cuadrícula'],
  },
  Bars: {
    keywords: ['compás', 'compases', 'cuánto dura', 'duración'],
    title: 'Compases',
    answer: ({ pattern }) => [
      `Un compás son 16 pasos: cuatro tiempos de cuatro pasos. La mayoría de las canciones se construyen con partes de 4 u 8 compases. Este patrón dura **${pattern.bars} ${pattern.bars === 1 ? 'compás' : 'compases'}**. Cámbialo en la pestaña Canción, o en el código: \`var ${pattern.name} = song.Pattern(bars: 2);\``,
    ],
    actions: ['Muéstrame los compases'],
  },
  'Counting a beat': {
    keywords: ['contar', 'cuenta', 'tiempo fuerte'],
    title: 'Contar un compás',
    answer: [
      'Los músicos cuentan un compás como **1 y-y-a, 2 y-y-a, 3 y-y-a, 4 y-y-a** (en inglés “1 e and a”): los números son los tiempos (pasos 0, 4, 8 y 12) y lo demás son los pasos entre ellos. “En el tiempo” significa los pasos 0, 4, 8 y 12. Paso a paso te deja oír cada paso por separado.',
    ],
    actions: ['Cuenta conmigo'],
  },
  Swing: {
    keywords: ['swing', 'groove', 'shuffle', 'suelto', 'humano'],
    title: 'Swing',
    answer: ({ song }) => [
      `El swing retrasa un poco cada segundo paso, así el ritmo suena suelto y humano en vez de a máquina. El hip-hop y el lo-fi usan del 20 al 40%. El tuyo es ${song.swing}%. En el código: \`var song = new Song(bpm: ${song.bpm}, swing: 30);\``,
    ],
    actions: ['Swing al 30%', 'Sin swing'],
  },
  Patterns: {
    keywords: ['patrón', 'patrones', 'parte', 'duplicar', 'copia'],
    title: 'Patrones',
    answer: [
      'Un patrón son unos compases de golpes y notas, como una parte de una canción: intro, estrofa, estribillo. Editas un patrón a la vez, el elegido sobre las vistas. **Duplicar** lo copia, para convertir la copia en una variación. En el código un patrón es un objeto que creas y luego llenas:',
    ],
    actions: ['Muéstrame los patrones'],
  },
  'The arrangement': {
    keywords: ['arreglo', 'arreglar', 'estructura', 'orden', 'intro', 'estrofa', 'estribillo'],
    title: 'El arreglo',
    answer: [
      'El arreglo es el orden en que suenan los patrones: la canción entera. Uno típico: intro, estrofa, estribillo, estrofa, estribillo, puente, estribillo, outro. Toca el tempo junto a Reproducir: **Tocar la canción** la toca entera, **Repetir el patrón** repite solo el patrón que editas. En el código es una llamada que recibe los patrones como lista:',
    ],
    actions: ['Muéstrame la canción'],
  },
  'The kick': {
    keywords: ['bombo', 'kick', 'bum'],
    title: 'El bombo',
    answer: [
      'El bombo es el “bum” grave de la batería, el latido de la canción. **Four on the floor** (un bombo en cada tiempo: pasos 0, 4, 8 y 12) es house y techno. El hip-hop y el trap lo ponen en menos sitios, sincopados. En el código una batería es una cadena, un carácter por paso:',
    ],
    actions: ['Añadir un bombo 909', 'Añadir un bombo 808'],
  },
  'Snare and clap': {
    keywords: ['caja', 'redoblante', 'palmada', 'backbeat', '2 y 4', 'dos y cuatro'],
    title: 'Caja y palmada',
    answer: [
      'La caja (o una palmada) hace el **backbeat**: los tiempos 2 y 4, es decir, los pasos 4 y 12. Casi todas las canciones de pop, rock y hip-hop lo tienen. En el trap la caja va en el tiempo 3 (paso 8), lo que da la sensación de medio tiempo.',
    ],
    actions: ['Añadir una palmada', 'Añadir una caja'],
  },
  'Hi-hats': {
    keywords: ['hi-hat', 'hihat', 'charles', 'platillo', 'hi-hat abierto', 'redobles'],
    title: 'Hi-hats',
    answer: [
      'Los hi-hats llevan el tiempo entre el bombo y la caja. El cerrado es un “ts” corto, el abierto suena “tssss” (el cerrado corta al abierto, como en una batería real). Las corcheas son un paso sí y otro no; el trap usa **redobles** rápidos de semicorcheas y tresillos.',
    ],
    actions: ['Añadir un hi-hat', 'Añadir un hi-hat abierto'],
  },
  'The 808': {
    keywords: ['bajo trap', 'sub', 'subgrave', 'graves'],
    title: 'El 808',
    answer: [
      'El 808 es la caja de ritmos que Roland sacó en 1980. Su bombo largo y profundo se volvió un bajo propio: el **bajo 808** del trap y el drill, una onda senoidal que se desliza hacia abajo. Aquí están los dos: `Drums.Kick808` e `Instruments.Bass808`. Que el 808 y el bombo no se peleen: dale al 808 notas donde golpea el bombo, o ponle sidechain.',
    ],
    actions: ['Añadir un bajo 808'],
  },
  Percussion: {
    keywords: [
      'percusión',
      'conga',
      'bongó',
      'shaker',
      'pandereta',
      'cencerro',
      'claves',
      'triángulo',
    ],
    title: 'Percusión',
    answer: [
      'La percusión añade movimiento sobre la batería: shakers y panderetas a contratiempo, congas y bongós para lo latino y los afrobeats, claves, cencerro y caja china para los acentos. Prueba un shaker en cada “y” (pasos 2, 6, 10 y 14).',
    ],
    actions: ['Añadir un shaker', 'Añadir congas', 'Añadir una pandereta'],
  },
  'Loud and soft (velocity)': {
    keywords: ['fuerte', 'acento', 'intensidad', 'suave', 'flojo', 'dinámica', 'x mayúscula'],
    title: 'Fuerte y suave (velocity)',
    answer: [
      'La velocity es la fuerza con la que se toca una tecla o un pad: de 0.05 (un susurro) a 1 (a tope). En una cadena de batería una **X** mayúscula es un golpe fuerte y una x minúscula uno normal. Para las notas es el último argumento:',
      'Mantén pulsado un paso para un golpe fuerte; para las notas, arrastra las barras bajo el piano roll.',
    ],
  },
  'Notes and octaves': {
    keywords: ['nota', 'notas', 'altura', 'octava', 'do central', 'letra'],
    title: 'Notas y octavas',
    answer: [
      'Una nota tiene una letra (C D E F G A B, es decir, do re mi fa sol la si), quizá un sostenido # o un bemol b, y un número de octava: **C4** es el do central, C5 una octava más arriba. Doce semitonos hacen una octava. Las teclas negras son los sostenidos y bemoles. En el código las notas son texto: `piano.Play(0, 4, "C4");`',
    ],
    actions: ['Oír C4, C5, C6'],
  },
  'Sharps, flats and C#': {
    keywords: ['sostenido', 'bemol', 'do sostenido', 'tecla negra'],
    title: 'Sostenidos, bemoles y C#',
    answer: [
      'Un sostenido (#) sube una nota un semitono: C# es la tecla negra justo después de C. Un bemol (b) la baja: Db es la misma tecla. El lenguaje C# tomó su nombre de este signo. Detalle curioso: en el código "C#4" es una nota, y el lenguaje también es C#.',
    ],
    actions: ['Oír C y luego C#'],
  },
  Chords: {
    keywords: ['acorde', 'acordes', 'tríada', 'armonía', 'tres notas'],
    title: 'Acordes',
    answer: [
      'Un acorde son tres o más notas a la vez. Uno **mayor** suena luminoso (fundamental, +4, +7 semitonos: C E G), uno **menor** triste (fundamental, +3, +7: A C E). En el código un acorde son simplemente más notas en la misma cadena:',
      'En el piano roll elige Dibujar: Acorde en la tonalidad, y un toque pone el acorde entero.',
    ],
    actions: ['Oír Do mayor', 'Oír La menor', 'Muéstrame los acordes'],
  },
  'Chord progressions': {
    keywords: ['progresión', 'progresión de acordes', 'cuatro acordes', 'qué acordes'],
    title: 'Progresiones de acordes',
    answer: ({ key }) => [
      `Una progresión son acordes seguidos, normalmente uno por compás. Famosas: **I V vi IV** (pop: C G Am F), **vi IV I V** (la misma, empezando en el menor), **i VI III VII** (melancólica: Am F C G) y **ii V I** (jazz). Estás en ${key}: con Dibujar en Acorde en la tonalidad, cada acorde que tocas encaja en la tonalidad.`,
    ],
    actions: ['Oír C G Am F'],
  },
  'Keys and scales': {
    keywords: ['escala', 'tonalidad', 'mayor', 'menor', 'qué notas', 'en tono', 'fuera de tono'],
    title: 'Tonalidades y escalas',
    answer: ({ key }) => [
      `Una tonalidad es la nota de casa y una escala es el conjunto de notas que le pertenecen. Tu canción está en **${key}**. Lo menor suena más oscuro, lo mayor más luminoso; la pentatónica tiene solo 5 notas, así que es difícil tocar una equivocada. El piano roll ilumina las notas de la tonalidad, y los acordes dibujados en tonalidad se quedan en ella.`,
    ],
    actions: ['Oír la escala', 'Muéstrame la tonalidad'],
  },
  Arpeggios: {
    keywords: ['arpegio', 'arpegios', 'acorde roto'],
    title: 'Arpegios',
    answer: [
      'Un arpegio toca las notas de un acorde una tras otra en vez de juntas: A C E A C E. El synthwave y el trance viven de ellos. Dibuja las notas del acorde en pasos seguidos, cada una de uno o dos pasos.',
    ],
    actions: ['Oír uno'],
  },
  'Writing a melody': {
    keywords: ['melodía', 'tonada', 'voz principal', 'escribir una melodía'],
    title: 'Escribir una melodía',
    answer: [
      'Una buena melodía es corta, se repite y cambia un poco la segunda vez. Consejos: quédate en la tonalidad, muévete sobre todo por pasos pequeños con algún salto, deja espacio (los silencios forman parte) y termina las frases en una nota del acorde que suena debajo. Prueba una campana, un pluck o una flauta para la melodía.',
    ],
    actions: ['Añadir una campana', 'Añadir una flauta'],
  },
  'Bass lines': {
    keywords: ['línea de bajo', 'bajo'],
    title: 'Líneas de bajo',
    answer: [
      'El bajo toca la fundamental de cada acorde, en grave: si el acorde es La menor, el bajo toca A1 o A2. Lo mejor es algo sencillo y pegado al bombo. Luego añade algunas notas de paso entre acordes. Ponle sidechain al bajo para que el bombo se oiga.',
    ],
    actions: ['Añadir un sub bajo', 'Añadir un contrabajo'],
  },
  Sidechain: {
    keywords: ['sidechain', 'bombeo', 'bombear', 'ducking'],
    title: 'Sidechain',
    answer: [
      'El sidechain hace que un canal baje cada vez que golpea el bombo y luego vuelva a subir: el sonido que bombea del house y el EDM, y la forma de que el bajo no tape al bombo. Es una propiedad del canal:',
    ],
    actions: ['Muéstrame la mezcla'],
  },
  Reverb: {
    keywords: ['reverb', 'reverberación', 'sala', 'espacio', 'eco'],
    title: 'Reverb',
    answer: [
      'La reverb es el sonido de una sala: la cola que suena después de una nota. Un poco hace que suene real, mucho lo vuelve lejano y soñador. Cada canal envía una parte a una reverb compartida.',
    ],
    actions: ['Muéstrame la mezcla'],
  },
  Delay: {
    keywords: ['delay', 'retardo', 'ecos', 'repeticiones'],
    title: 'Delay',
    answer: [
      'El delay repite el sonido a tempo con el ritmo (aquí una corchea con puntillo: tres pasos después), cada repetición más suave. Queda genial en plucks, campanas y palmadas.',
    ],
  },
  'Filter: cutoff and resonance': {
    keywords: ['filtro', 'corte', 'resonancia', 'oscuro', 'apagado', 'brillante'],
    title: 'Filtro: corte y resonancia',
    answer: [
      'El corte (cutoff) quita las frecuencias agudas por encima de él: bajado, el sonido se vuelve oscuro y apagado, como música a través de una pared. La resonancia añade un silbido justo en el corte. Mueve el corte de un 303 y tienes acid.',
    ],
  },
  Pan: {
    keywords: ['panorama', 'paneo', 'izquierda', 'derecha', 'estéreo', 'ancho'],
    title: 'Panorama',
    answer: [
      'El panorama pone un canal a la izquierda o a la derecha: -1 es izquierda, 1 derecha, 0 el centro. Deja el bombo, la caja y el bajo en el centro; abre hi-hats, percusión y pads a los lados para una mezcla ancha.',
    ],
  },
  'The mixer': {
    keywords: ['mezclador', 'mezcla', 'volumen', 'nivel', 'balance', 'demasiado fuerte'],
    title: 'La mezcla',
    answer: [
      'La mezcla tiene una tira por canal: volumen, panorama, silenciar (M), solo (S) y un medidor de nivel. Empieza por el bombo y el bajo, y mete lo demás por debajo. Si el medidor general se pone rojo, todo está demasiado fuerte: baja los volúmenes en vez de subirlos.',
    ],
    actions: ['Abrir la mezcla'],
  },
  'Mute and solo': {
    keywords: ['silenciar', 'silencio', 'solo', 'solo uno'],
    title: 'Silenciar y solo',
    answer: [
      'Silenciar calla un canal: toca su luz en la pestaña Ritmo, o M en la mezcla. Solo toca únicamente los canales en solo: mantén pulsada la luz, o S. En el código son true o false: `hat.Mute = true;`',
    ],
  },
  'A trap beat': {
    keywords: ['trap', 'ritmo de trap', 'cómo hacer trap'],
    title: 'Un ritmo de trap',
    answer: [
      'Trap: de 130 a 150 BPM sentido a media velocidad. Bombo en el paso 0 y en algunos sitios sincopados, caja o palmada en el paso 8 de cada compás, hi-hats rápidos con redobles, un bajo 808 largo que sigue al bombo y una melodía oscura de campana o piano en menor. Abre **Neon Rooftop** para ver uno entero.',
    ],
    actions: ['Abrir Neon Rooftop'],
  },
  'House and techno': {
    keywords: ['house', 'techno', 'baile', 'club', 'electrónica'],
    title: 'House y techno',
    answer: [
      'House: de 120 a 128 BPM, un bombo en cada tiempo, palmada en el 2 y el 4, hi-hat abierto en cada “y” (pasos 2, 6, 10 y 14), golpes de piano u órgano y un bajo con sidechain al bombo. El techno es más oscuro y duro: prueba el Hard Kick y un 303.',
    ],
    actions: ['Abrir Warehouse', 'Abrir Acid Rain'],
  },
  'Lo-fi': {
    keywords: ['lofi', 'relajado', 'estudiar'],
    title: 'Lo-fi',
    answer: [
      'Hip-hop lo-fi: de 70 a 90 BPM, mucho swing (del 25 al 40%), bombo y caja suaves, acordes de séptima jazzeros en un piano eléctrico y un poco de reverb. La magia está en el swing y los acordes de séptima.',
    ],
    actions: ['Abrir Late Night Study'],
  },
  'Boom bap': {
    keywords: ['boom bap', 'hip hop', 'rap', 'años 90'],
    title: 'Boom bap',
    answer: [
      'El boom bap es el hip-hop de los 90: de 85 a 95 BPM con swing, un bombo contundente (“boom”) y una caja dura (“bap”) en el 2 y el 4, y un sample en bucle, aquí un Rhodes.',
    ],
    actions: ['Abrir Old School'],
  },
  Drill: {
    keywords: ['drill', 'drill británico'],
    title: 'Drill',
    answer: [
      'Drill: unos 140 BPM, caja en el paso 8 y algunas tardías, hi-hats en tresillos y un 808 que se desliza entre notas bajo un piano frío o cuerdas.',
    ],
    actions: ['Abrir Gray Streets'],
  },
  Afrobeats: {
    keywords: ['afrobeats', 'afro', 'amapiano', 'dancehall'],
    title: 'Afrobeats',
    answer: [
      'Afrobeats: de 100 a 110 BPM, un bombo que salta (pasos 0, 7 y 10), congas, un shaker en cada paso, un aro a contratiempo y una guitarra o un pluck que canta.',
    ],
    actions: ['Abrir Afro Sun'],
  },
  Synthwave: {
    keywords: ['synthwave', 'retro', 'años 80'],
    title: 'Synthwave',
    answer: [
      'El synthwave son otra vez los 80: de 100 a 110 BPM, batería con gate, un arpegio que corre, un super saw o pad ancho y un bajo en cada corchea.',
    ],
    actions: ['Abrir Highway 86'],
  },
  Chiptune: {
    keywords: ['chiptune', '8 bits', 'música de videojuegos', 'videojuego'],
    title: 'Chiptune',
    answer: [
      'El chiptune es la música de las consolas antiguas: ondas cuadradas, arpegios rápidos y baterías sencillas. El 8-bit Lead es una onda cuadrada con un vibrato tardío, como la NES.',
    ],
    actions: ['Abrir Pixel Quest'],
  },
  'Wobble bass': {
    keywords: ['dubstep', 'wobble'],
    title: 'Bajo wobble',
    answer: [
      'El bajo wobble del dubstep es un filtro que se abre y se cierra en cada corchea, a tempo. Prueba el bajo wobble a 140 BPM con notas largas.',
    ],
    actions: ['Añadir un bajo wobble'],
  },
  'Classical piano': {
    keywords: ['clásica', 'clásico', 'pieza de piano', 'para elisa'],
    title: 'Piano clásico',
    answer: [
      'Aquí también hay piezas clásicas, escritas nota a nota para dos manos: la mano derecha y la izquierda son dos canales, y cada nota es una línea de código. Abre una y tócala como canción.',
    ],
    actions: ['Abrir Para Elisa'],
  },
  'The sounds': {
    keywords: [
      'instrumentos',
      'sonidos',
      'qué sonidos',
      'qué instrumentos',
      'guitarra',
      'flauta',
      'coro',
      'cuerdas',
      'metales',
    ],
    title: 'Los sonidos',
    answer: () => [
      `Hay ${Object.keys(DRUMS).length} sonidos de batería y ${Object.keys(INSTRUMENTS).length} instrumentos: teclados y láminas (piano de cola, piano eléctrico, órgano, marimba, vibráfono, caja de música), guitarras (de nailon, eléctrica, arpa, kalimba), sintetizadores (super saw, saw lead, pad, cuerdas, pluck, 8-bit), vientos y voces (flauta, metales, saxo, coro) y bajos (808, sub, 303, reese, contrabajo, wobble). Añadir canal bajo el ritmo los muestra todos, y ▶ junto a cada uno te deja oírlo antes.`,
    ],
    actions: ['Muéstrame el ritmo'],
  },
  'How the sounds are made': {
    keywords: ['sintetizador', 'síntesis', 'cómo se hacen los sonidos', 'oscilador', 'onda'],
    title: 'Cómo se hacen los sonidos',
    answer: [
      'Todos los sonidos de aquí salvo el piano de cola se hacen con matemáticas, con la Web Audio API: osciladores (senoidal, cuadrada, sierra), filtros, envolventes y ruido. La guitarra y el arpa usan el truco Karplus-Strong: una ráfaga de ruido da vueltas en un bucle del largo de una onda y pierde brillo, como una cuerda real. El piano son grabaciones reales de un piano de cola Yamaha.',
    ],
  },
  Envelopes: {
    keywords: ['envolvente', 'ataque', 'liberación', 'caída'],
    title: 'Envolventes',
    answer: [
      'Una envolvente da forma a una nota en el tiempo: ataque (lo rápido que empieza), caída, sostenido (el nivel mientras se mantiene) y liberación (cuánto suena después). Los pads tienen un ataque lento, los plucks no tienen sostenido. La liberación (Release) es una propiedad del instrumento:',
    ],
  },
  Variables: {
    keywords: ['variable', 'variables', 'nombre', 'nombres'],
    title: 'Variables',
    answer: [
      'Una variable es un nombre para una cosa, para usarla después por su nombre. `var kick = song.Drum(Drums.Kick808);` crea un sonido de batería y lo llama kick; luego `kick.Volume = 0.8;` cambia ese mismo sonido. C# escribe var delante de una variable nueva.',
    ],
  },
  Strings: {
    keywords: ['cadena', 'cadenas', 'texto', 'comillas', 'caracteres'],
    title: 'Cadenas',
    answer: [
      'Una cadena (string) es texto entre comillas. Aquí las cadenas guardan patrones de batería ("x...x...") y notas ("C4 E4 G4"). Cada carácter de una cadena de batería es un paso: puedes leer el ritmo con los ojos y cambiarlo tecleando.',
    ],
  },
  Numbers: {
    keywords: ['número', 'números', 'entero', 'decimal'],
    title: 'Números',
    answer: ({ song }) => [
      `Los números se escriben sin comillas: enteros (int) como ${song.bpm} y decimales (double) como 0.75. Los pasos y las duraciones son enteros; el volumen, la reverb y la velocity van de 0 a 1.`,
    ],
  },
  'Methods and arguments': {
    keywords: ['método', 'función', 'llamada', 'argumentos', 'parámetros', 'paréntesis'],
    title: 'Métodos y argumentos',
    answer: [
      'Un método es algo que un objeto sabe hacer. Lo llamas con un punto y paréntesis, y le das argumentos: `piano.Play(0, 8, "A3 C4 E4");` pide al piano que toque desde el paso 0, durante 8 pasos, estas notas. El orden de los argumentos importa.',
    ],
  },
  'Named arguments': {
    keywords: ['argumento con nombre', 'argumentos con nombre'],
    title: 'Argumentos con nombre',
    answer: [
      'Un argumento con nombre dice a qué parámetro va un valor, así el orden deja de importar y el código se lee como una frase: `var song = new Song(bpm: 120, swing: 30);`',
    ],
  },
  'Objects and classes': {
    keywords: ['objeto', 'objetos', 'clase', 'clases', 'instancia'],
    title: 'Objetos y clases',
    answer: [
      'Una clase es un plano, un objeto es algo construido con él. Song es una clase; `var song = new Song(bpm: 120);` construye un objeto canción. song.Drum(...) construye objetos Channel y song.Pattern(...) objetos Pattern. Cada objeto tiene sus propios datos (propiedades) y cosas que sabe hacer (métodos).',
    ],
  },
  Properties: {
    keywords: ['propiedad', 'propiedades', 'ajuste', 'ajustes', 'punto'],
    title: 'Propiedades',
    answer: [
      'Una propiedad es un valor que guarda un objeto, que se lee y se cambia con un punto: `bass.Sidechain = 0.6;` Cada perilla de la mezcla es una propiedad de un canal, y el código solo escribe las que has cambiado.',
    ],
  },
  Enums: {
    keywords: ['enumeración', 'lista de sonidos'],
    title: 'Enumeraciones (enum)',
    answer: [
      'Una enumeración (enum) es una lista fija de nombres. `Drums.Kick808` elige un elemento de la lista de baterías, así una errata se detecta enseguida en vez de sonar en silencio.',
    ],
  },
  Loops: {
    keywords: ['bucle', 'bucles', 'repetir', 'iteración'],
    title: 'Bucles',
    answer: [
      'Un bucle ejecuta el mismo código una y otra vez. Tocar un ritmo es un bucle: para cada paso, golpea los tambores que tienen una x ahí, empieza las notas que comienzan ahí, espera un paso y sigue. Paso a paso toca ese bucle de paso en paso.',
    ],
    actions: ['Ver el bucle'],
  },
  Conditions: {
    keywords: ['condición', 'condiciones', 'booleano', 'verdadero', 'falso'],
    title: 'Condiciones',
    answer: [
      'Un if ejecuta código solo cuando algo es verdad. Dentro del reproductor: si el patrón de la batería tiene una x en este paso, golpéala. Silenciar y Solo son booleanos: true o false.',
    ],
  },
  Lists: {
    keywords: ['lista', 'listas', 'array', 'colección'],
    title: 'Listas',
    answer: [
      'Una lista guarda muchas cosas en orden. El arreglo es una lista de patrones, un acorde es una lista de notas, una cadena de batería es una lista de pasos. El bucle recorre una lista elemento a elemento.',
    ],
  },
  Comments: {
    keywords: ['comentario', 'comentarios'],
    title: 'Comentarios',
    answer: [
      'Un comentario es una nota para las personas: el ordenador lo salta. Empieza con //. Escribe por qué, no qué.',
    ],
  },
  'When the code shows an error': {
    keywords: ['error', 'rojo', 'mal', 'equivocación', 'no funciona', 'roto', 'línea'],
    title: 'Cuando el código muestra un error',
    answer: [
      'La línea roja bajo el código dice qué línea está mal y cómo escribirla. El estudio guarda el último ritmo que funcionó, así que no se pierde nada, y Descartar vuelve a él. Deshacer también funciona.',
    ],
    actions: ['Muéstrame el código'],
  },
  'Adding a sound': {
    keywords: ['añadir', 'añadir canal', 'sonido nuevo', 'instrumento nuevo', 'añadir batería'],
    title: 'Añadir un sonido',
    answer: [
      'Pulsa **Añadir canal** bajo el ritmo. Las baterías tienen una fila de pasos; los instrumentos tienen notas en el piano roll. También puedes escribirlo directamente en el código:',
    ],
    actions: ['Muéstramelo'],
  },
  'The piano roll': {
    keywords: [
      'dibujar',
      'piano roll',
      'dibujar notas',
      'cómo añadir notas',
      'nota más larga',
      'borrar nota',
      'quitar nota',
    ],
    title: 'El piano roll',
    answer: [
      'Elige un canal de instrumento en la pestaña Notas. En el teléfono las notas de la tonalidad están en columnas y el tiempo corre hacia abajo: toca un paso para añadir una nota, tócalo otra vez para quitarla, mantén pulsado un paso bajo una nota para que termine ahí, y toca las teclas de abajo. Rollo, en las herramientas, es el piano roll clásico: arrastra una nota para moverla, arrastra su borde derecho para alargarla y ajusta la fuerza de cada nota en la franja de velocity bajo ella. Dibujar: Acorde en la tonalidad pone un acorde entero en los dos.',
    ],
    actions: ['Abrir el piano roll'],
  },
  'Playing live': {
    keywords: ['grabar', 'tocar en directo', 'en directo', 'en vivo'],
    title: 'Tocar en directo',
    answer: [
      'Pulsa grabar (●), luego Reproducir, y toca el nombre de una batería en la pestaña Ritmo o las teclas en Notas: lo que tocas se escribe en el patrón, en el paso más cercano. Una toma entera se deshace de una vez.',
    ],
  },
  'Taking it out': {
    keywords: ['exportar', 'descargar', 'guardar', 'compartir'],
    title: 'Sacarlo fuera',
    answer: [
      '**WAV** comparte el sonido mezclado. **MIDI** comparte cada canal como una pista para FL Studio, Ableton, Logic o cualquier DAW. **Copiar enlace** copia un enlace al estudio web con el ritmo entero dentro. Están en la pestaña Canción, en Compartir. Tu ritmo también se guarda en este teléfono.',
    ],
    actions: ['Muéstramelo'],
  },
  Undo: {
    keywords: ['deshacer', 'rehacer', 'atrás'],
    title: 'Deshacer',
    answer: () => [
      `Deshacer y Rehacer están junto a Reproducir. Recuerdan los últimos ${HISTORY_LIMIT} cambios, de la cuadrícula y del código.`,
    ],
  },
  'Step by step': {
    keywords: ['paso a paso', 'un paso', 'explica', 'qué pasa'],
    title: 'Paso a paso',
    answer: [
      'Toca el tempo junto a Reproducir para ver los dos botones de paso, que tocan de paso en paso: el paso solo, para que oigas qué tambores golpean y qué notas empiezan en él.',
    ],
    actions: ['Probarlo'],
  },
  Lessons: {
    keywords: [
      'lección',
      'lecciones',
      'aprender',
      'enseñar',
      'tutorial',
      'curso',
      'principiante',
      'empezar',
    ],
    title: 'Lecciones',
    answer: () => [
      `Hay ${LESSONS.length} lecciones cortas. Cada una enseña algo de música y algo de código, juntos, y comprueba tu ritmo sobre la marcha. Empieza por la primera o elige cualquiera en Lecciones.`,
    ],
    actions: ['Empezar la lección 1'],
  },
  'The book': {
    keywords: ['libro', 'guía', 'leer', 'teoría', 'saber más', 'teoría musical'],
    title: 'El libro',
    answer: [
      '**Make music with code** es una guía gratuita en inglés en pstoyanov.net: las notas como números, el ritmo como cadenas, escalas y acordes como listas, progresiones en bucles, y luego cómo se hace el propio sonido, un planificador que lleva el tiempo y una cuerda de guitarra en 15 líneas. Cada idea se puede probar aquí.',
    ],
    actions: ['Abrir el libro'],
  },
  'Who made this': {
    keywords: ['quién', 'hecho', 'petar', 'autor', 'acerca de'],
    title: 'Quién lo hizo',
    answer: [
      'PetarByte Beats lo hace Petar Stoyanov, desarrollador .NET, como parte de PetarByte Studio. Todos los sonidos son sintetizados salvo el piano de cola (Salamander Grand Piano, CC BY 3.0).',
    ],
  },
};
