import { soundFromCSharpName } from '@/domain/csharp/vocabulary';
import { defineMessages, type Locale } from '@/domain/i18n/locales';
import { chordName } from '@/domain/music/chordName';
import { parseNote, type MidiNote } from '@/domain/music/notes';
import { STEPS_PER_BAR, STEPS_PER_BEAT } from '@/domain/song/limits';
import { soundLabelIn } from '@/domain/sounds/soundWords';

import type { CoachText } from './coachText';

const NEW_SONG = /^var \w+\s*=\s*new Song\(([^)]*)\)/;
const DRUM = /^var (\w+)\s*=\s*song\.Drum\(Drums\.(\w+)(?:,\s*"([^"]*)")?/;
const INSTRUMENT = /^var (\w+)\s*=\s*song\.Instrument\(Instruments\.(\w+)/;
const PATTERN = /^var (\w+)\s*=\s*song\.Pattern\((?:bars:\s*)?(\d+)/;
const HITS = /^(\w+)\.Hits\((\w+),\s*"([^"]*)"/;
const PLAY =
  /^(?:(\w+)\.Play\((\w+),\s*|(\w+)\.Play\()(\d+),\s*(\d+),\s*"([^"]*)"(?:,\s*velocity:\s*([\d.]+))?/;
const ARRANGE = /^song\.Arrange\(/;
const SETTING = /^(\w+)\.(\w+)\s*=(?!=)\s*([^;]+);/;
const SONG_PLAY = /^song\.Play\(/;

/** The settings the coach explains, as the code names them. */
type SettingName =
  | 'Volume'
  | 'Pan'
  | 'Reverb'
  | 'Delay'
  | 'Cutoff'
  | 'Resonance'
  | 'Sidechain'
  | 'Pitch'
  | 'Decay'
  | 'Release'
  | 'Mute'
  | 'Solo'
  | 'Recording';

/** A note or chord played, as the coach tells it. */
type Playing = {
  readonly channel: string;
  /** The notes as typed, set as code. */
  readonly notes: string;
  /** The chord's name, or empty. */
  readonly chord: string;
  readonly pattern: string | undefined;
  readonly start: number;
  readonly bar: number;
  readonly beat: number;
  readonly length: string;
  readonly velocity: string | undefined;
  readonly isChord: boolean;
};

/** What the coach says about a line, in one language. Names from the code stay as typed. */
type ExplainWords = {
  readonly emptyLine: string;
  readonly empty: string;
  readonly comment: string;
  readonly unknown: string;
  readonly newSong: (settings: string) => string;
  readonly drum: (name: string, sound: string) => string;
  readonly hitsBelow: string;
  readonly steps: (steps: number, hits: number, hasLoud: boolean) => string;
  readonly instrument: (name: string, sound: string) => string;
  readonly pattern: (name: string, bars: number) => string;
  readonly hits: (pattern: string, drum: string) => string;
  readonly play: (playing: Playing) => string;
  readonly arrangement: string;
  readonly setting: (name: string, owner: string, value: string) => string;
  readonly settings: Readonly<Record<SettingName, string>>;
  readonly songPlay: string;
};

const EXPLAIN_WORDS = defineMessages<ExplainWords>({
  en: {
    emptyLine: '(an empty line)',
    empty: 'An empty line: it does nothing, it only gives the code room to breathe.',
    comment: 'A **comment**: a note for people, which the computer skips.',
    unknown:
      'A line I do not recognise. If it is wrong, the red line under the code says how to fix it.',
    newSong: (settings) =>
      `This makes the **song object** with **named arguments**: ${settings}. Everything else in the code hangs on this song.`,
    drum: (name, sound) =>
      `A **variable** called **${name}** holds a new drum channel playing ${sound}.`,
    hitsBelow: 'Its hits are written in the patterns below.',
    steps: (steps, hits, hasLoud) =>
      `The **string** is its pattern: ${steps} steps, ${hits} hits${hasLoud ? ' (X is a loud one)' : ''}. Each character is one step.`,
    instrument: (name, sound) =>
      `A **variable** called **${name}** holds a new instrument channel: ${sound}. Its notes come from the Play lines.`,
    pattern: (name, bars) =>
      `This makes a **Pattern object** called **${name}**, ${bars} bar${bars > 1 ? 's' : ''} long: a part of the song. The lines after it fill it with hits and notes.`,
    hits: (pattern, drum) =>
      `In pattern **${pattern}**, drum **${drum}** plays this **string** of steps: x is a hit, . a rest, | starts a new bar.`,
    play: (p) =>
      `A **method call**: ${p.channel} plays ${p.notes}${p.chord}${p.pattern === undefined ? '' : ` in pattern ${p.pattern}`}, starting at **step ${p.start}** (bar ${p.bar}, beat ${p.beat}) and held for **${p.length} steps**${p.velocity === undefined ? '' : `, velocity ${p.velocity}`}.${p.isChord ? ' Several notes in one string sound together: a chord.' : ''}`,
    arrangement:
      'The **arrangement**: a **list** of patterns in the order they play. A pattern can come back as often as you like.',
    setting: (name, owner, value) => `This sets the **property** ${name} of ${owner} to ${value}.`,
    settings: {
      Volume: 'Volume goes from 0 to 1.',
      Pan: '-1 is left, 1 is right.',
      Reverb: 'How much of it goes to the reverb, the sound of a room.',
      Delay: 'How much echo, in time with the beat.',
      Cutoff: 'Lower is darker: a low-pass filter.',
      Resonance: 'A whistle at the cutoff.',
      Sidechain: 'How much it dips when the kick hits.',
      Pitch: 'In semitones.',
      Decay: 'How long the drum rings.',
      Release: 'How long a note rings after it ends, in seconds.',
      Mute: 'true silences it.',
      Solo: 'true plays only the soloed channels.',
      Recording:
        'A sound you recorded on this phone plays in place of the drum. The web studio plays the drum.',
    },
    songPlay:
      'This starts the song: one loop over the steps (and over the patterns, in a song). Step by step plays that loop one step at a time.',
  },
  bg: {
    emptyLine: '(празен ред)',
    empty: 'Празен ред: не прави нищо, само дава на кода въздух.',
    comment: '**Коментар**: бележка за хората, която компютърът прескача.',
    unknown:
      'Ред, който не познавам. Ако е сгрешен, червеният ред под кода казва как да го поправиш.',
    newSong: (settings) =>
      `Това прави **обекта песен** с **именувани аргументи**: ${settings}. Всичко друго в кода виси на тази песен.`,
    drum: (name, sound) =>
      `**Променлива** с име **${name}** пази нов канал с барабан, който свири ${sound}.`,
    hitsBelow: 'Ударите му са написани в патерните по-долу.',
    steps: (steps, hits, hasLoud) =>
      `**Низът** е патернът му: ${steps} стъпки, ${hits} ${hits === 1 ? 'удар' : 'удара'}${hasLoud ? ' (X е силен удар)' : ''}. Всеки знак е една стъпка.`,
    instrument: (name, sound) =>
      `**Променлива** с име **${name}** пази нов канал с инструмент: ${sound}. Нотите му идват от редовете с Play.`,
    pattern: (name, bars) =>
      `Това прави **обект Pattern** с име **${name}**, дълъг ${bars} ${bars === 1 ? 'такт' : 'такта'}: част от песента. Редовете след него го пълнят с удари и ноти.`,
    hits: (pattern, drum) =>
      `В патерна **${pattern}** барабанът **${drum}** свири този **низ** от стъпки: x е удар, . е пауза, | започва нов такт.`,
    play: (p) =>
      `**Извикване на метод**: ${p.channel} свири ${p.notes}${p.chord}${p.pattern === undefined ? '' : ` в патерна ${p.pattern}`}, от **стъпка ${p.start}** (такт ${p.bar}, удар ${p.beat}), задържано **${p.length} стъпки**${p.velocity === undefined ? '' : `, velocity ${p.velocity}`}.${p.isChord ? ' Няколко ноти в един низ звучат заедно: акорд.' : ''}`,
    arrangement:
      '**Аранжиментът**: **списък** от патерни в реда, в който свирят. Един патерн може да се връща колкото пъти искаш.',
    setting: (name, owner, value) => `Това задава **свойството** ${name} на ${owner} на ${value}.`,
    settings: {
      Volume: 'Силата е от 0 до 1.',
      Pan: '-1 е вляво, 1 е вдясно.',
      Reverb: 'Колко от него отива в реверба, звука на стая.',
      Delay: 'Колко ехо, в темпото на ритъма.',
      Cutoff: 'По-ниско е по-тъмно: нискочестотен филтър.',
      Resonance: 'Свирене при среза.',
      Sidechain: 'Колко се снишава, когато удари кикът.',
      Pitch: 'В полутонове.',
      Decay: 'Колко дълго звъни барабанът.',
      Release: 'Колко дълго звъни нотата, след като свърши, в секунди.',
      Mute: 'true го заглушава.',
      Solo: 'true свири само каналите на соло.',
      Recording:
        'Звук, който си записал на този телефон, свири вместо барабана. Уеб студиото свири барабана.',
    },
    songPlay:
      'Това пуска песента: един цикъл през стъпките (и през патерните, в песен). Стъпка по стъпка свири този цикъл по една стъпка.',
  },
  es: {
    emptyLine: '(una línea vacía)',
    empty: 'Una línea vacía: no hace nada, solo da aire al código.',
    comment: 'Un **comentario**: una nota para las personas, que el ordenador salta.',
    unknown:
      'Una línea que no reconozco. Si está mal, la línea roja bajo el código dice cómo arreglarla.',
    newSong: (settings) =>
      `Esto crea el **objeto canción** con **argumentos con nombre**: ${settings}. Todo lo demás del código cuelga de esta canción.`,
    drum: (name, sound) =>
      `Una **variable** llamada **${name}** guarda un nuevo canal de batería que toca ${sound}.`,
    hitsBelow: 'Sus golpes están escritos en los patrones de abajo.',
    steps: (steps, hits, hasLoud) =>
      `La **cadena** es su patrón: ${steps} pasos, ${hits} ${hits === 1 ? 'golpe' : 'golpes'}${hasLoud ? ' (X es uno fuerte)' : ''}. Cada carácter es un paso.`,
    instrument: (name, sound) =>
      `Una **variable** llamada **${name}** guarda un nuevo canal de instrumento: ${sound}. Sus notas vienen de las líneas Play.`,
    pattern: (name, bars) =>
      `Esto crea un **objeto Pattern** llamado **${name}**, de ${bars} ${bars === 1 ? 'compás' : 'compases'}: una parte de la canción. Las líneas siguientes lo llenan de golpes y notas.`,
    hits: (pattern, drum) =>
      `En el patrón **${pattern}**, la batería **${drum}** toca esta **cadena** de pasos: x es un golpe, . un silencio, | empieza un compás nuevo.`,
    play: (p) =>
      `Una **llamada a un método**: ${p.channel} toca ${p.notes}${p.chord}${p.pattern === undefined ? '' : ` en el patrón ${p.pattern}`}, empezando en el **paso ${p.start}** (compás ${p.bar}, tiempo ${p.beat}) y sostenido **${p.length} pasos**${p.velocity === undefined ? '' : `, velocity ${p.velocity}`}.${p.isChord ? ' Varias notas en una cadena suenan juntas: un acorde.' : ''}`,
    arrangement:
      'El **arreglo**: una **lista** de patrones en el orden en que suenan. Un patrón puede volver tantas veces como quieras.',
    setting: (name, owner, value) => `Esto pone la **propiedad** ${name} de ${owner} en ${value}.`,
    settings: {
      Volume: 'El volumen va de 0 a 1.',
      Pan: '-1 es izquierda, 1 es derecha.',
      Reverb: 'Cuánto va a la reverb, el sonido de una sala.',
      Delay: 'Cuánto eco, a tempo con el ritmo.',
      Cutoff: 'Más bajo es más oscuro: un filtro paso bajo.',
      Resonance: 'Un silbido en el corte.',
      Sidechain: 'Cuánto baja cuando golpea el bombo.',
      Pitch: 'En semitonos.',
      Decay: 'Cuánto suena la batería.',
      Release: 'Cuánto suena una nota después de acabar, en segundos.',
      Mute: 'true lo silencia.',
      Solo: 'true toca solo los canales en solo.',
      Recording:
        'Un sonido que grabaste en este teléfono suena en lugar de la batería. El estudio web toca la batería.',
    },
    songPlay:
      'Esto inicia la canción: un bucle sobre los pasos (y sobre los patrones, en una canción). Paso a paso toca ese bucle de paso en paso.',
  },
  de: {
    emptyLine: '(eine leere Zeile)',
    empty: 'Eine leere Zeile: Sie tut nichts, sie gibt dem Code nur Luft.',
    comment: 'Ein **Kommentar**: eine Notiz für Menschen, die der Computer überspringt.',
    unknown:
      'Eine Zeile, die ich nicht kenne. Ist sie falsch, sagt die rote Zeile unter dem Code, wie du sie korrigierst.',
    newSong: (settings) =>
      `Das erzeugt das **Song-Objekt** mit **benannten Argumenten**: ${settings}. Alles andere im Code hängt an diesem Song.`,
    drum: (name, sound) =>
      `Eine **Variable** namens **${name}** hält einen neuen Drum-Kanal, der ${sound} spielt.`,
    hitsBelow: 'Seine Schläge stehen in den Patterns weiter unten.',
    steps: (steps, hits, hasLoud) =>
      `Der **String** ist sein Pattern: ${steps} Schritte, ${hits} ${hits === 1 ? 'Schlag' : 'Schläge'}${hasLoud ? ' (X ist ein lauter)' : ''}. Jedes Zeichen ist ein Schritt.`,
    instrument: (name, sound) =>
      `Eine **Variable** namens **${name}** hält einen neuen Instrumentenkanal: ${sound}. Seine Noten kommen aus den Play-Zeilen.`,
    pattern: (name, bars) =>
      `Das erzeugt ein **Pattern-Objekt** namens **${name}**, ${bars} ${bars === 1 ? 'Takt' : 'Takte'} lang: ein Teil des Songs. Die Zeilen danach füllen es mit Schlägen und Noten.`,
    hits: (pattern, drum) =>
      `Im Pattern **${pattern}** spielt die Drum **${drum}** diesen **String** aus Schritten: x ist ein Schlag, . eine Pause, | beginnt einen neuen Takt.`,
    play: (p) =>
      `Ein **Methodenaufruf**: ${p.channel} spielt ${p.notes}${p.chord}${p.pattern === undefined ? '' : ` im Pattern ${p.pattern}`}, ab **Schritt ${p.start}** (Takt ${p.bar}, Schlag ${p.beat}) und **${p.length} Schritte** gehalten${p.velocity === undefined ? '' : `, Velocity ${p.velocity}`}.${p.isChord ? ' Mehrere Noten in einem String klingen zusammen: ein Akkord.' : ''}`,
    arrangement:
      'Das **Arrangement**: eine **Liste** von Patterns in der Reihenfolge, in der sie spielen. Ein Pattern kann so oft zurückkommen, wie du willst.',
    setting: (name, owner, value) =>
      `Das setzt die **Eigenschaft** ${name} von ${owner} auf ${value}.`,
    settings: {
      Volume: 'Die Lautstärke geht von 0 bis 1.',
      Pan: '-1 ist links, 1 ist rechts.',
      Reverb: 'Wie viel davon in den Hall geht, den Klang eines Raums.',
      Delay: 'Wie viel Echo, im Takt des Beats.',
      Cutoff: 'Tiefer ist dunkler: ein Tiefpassfilter.',
      Resonance: 'Ein Pfeifen am Cutoff.',
      Sidechain: 'Wie stark es abtaucht, wenn die Kick schlägt.',
      Pitch: 'In Halbtönen.',
      Decay: 'Wie lange die Drum klingt.',
      Release: 'Wie lange eine Note nach ihrem Ende klingt, in Sekunden.',
      Mute: 'true schaltet ihn stumm.',
      Solo: 'true spielt nur die Solo-Kanäle.',
      Recording:
        'Ein Sound, den du auf diesem Telefon aufgenommen hast, spielt anstelle der Drum. Das Webstudio spielt die Drum.',
    },
    songPlay:
      'Das startet den Song: eine Schleife über die Schritte (und über die Patterns, in einem Song). Schritt für Schritt spielt diese Schleife Schritt für Schritt.',
  },
});

/**
 * What a line of the code does, in words, as the web coach explains it: the line itself, then
 * what kind of code it is and what it does to the beat. Names from the code stay as typed; the
 * sounds are named in the language.
 */
export const explainLine = (line: string, locale: Locale = 'en'): CoachText => {
  const words = EXPLAIN_WORDS[locale];
  return [{ code: line.trim() || words.emptyLine }, meaningOf(line.trim(), words, locale)];
};

const meaningOf = (line: string, words: ExplainWords, locale: Locale): string => {
  if (line.length === 0) return words.empty;
  if (line.startsWith('//')) return words.comment;
  return (
    newSong(line, words) ??
    drum(line, words, locale) ??
    instrument(line, words, locale) ??
    pattern(line, words) ??
    hits(line, words) ??
    play(line, words) ??
    arrangement(line, words) ??
    setting(line, words) ??
    songPlay(line, words) ??
    words.unknown
  );
};

const newSong = (line: string, words: ExplainWords): string | undefined => {
  const settings = NEW_SONG.exec(line)?.[1];
  return settings === undefined ? undefined : words.newSong(asCode(settings));
};

const labelOf = (csharpName: string, locale: Locale): string => {
  const sound = soundFromCSharpName(csharpName);
  return sound === undefined ? csharpName : soundLabelIn(sound, locale);
};

const drum = (line: string, words: ExplainWords, locale: Locale): string | undefined => {
  const match = DRUM.exec(line);
  if (match === null) return undefined;
  const [, name = '', sound = '', steps] = match;
  const holds = words.drum(name, labelOf(sound, locale));
  if (steps === undefined) return `${holds} ${words.hitsBelow}`;
  return `${holds} ${stringOfSteps(steps, words)}`;
};

const stringOfSteps = (steps: string, words: ExplainWords): string => {
  const cells = steps.replace(/[|\s]/g, '');
  const hitCount = (cells.match(/[xX]/g) ?? []).length;
  return words.steps(cells.length, hitCount, cells.includes('X'));
};

const instrument = (line: string, words: ExplainWords, locale: Locale): string | undefined => {
  const match = INSTRUMENT.exec(line);
  if (match === null) return undefined;
  const [, name = '', sound = ''] = match;
  return words.instrument(name, labelOf(sound, locale));
};

const pattern = (line: string, words: ExplainWords): string | undefined => {
  const match = PATTERN.exec(line);
  if (match === null) return undefined;
  const [, name = '', bars = '1'] = match;
  return words.pattern(name, Number(bars));
};

const hits = (line: string, words: ExplainWords): string | undefined => {
  const match = HITS.exec(line);
  if (match === null) return undefined;
  const [, patternName = '', drumName = ''] = match;
  return words.hits(patternName, drumName);
};

const play = (line: string, words: ExplainWords): string | undefined => {
  const match = PLAY.exec(line);
  if (match === null) return undefined;
  const [
    ,
    patternName,
    onChannel,
    ownChannel,
    startText = '0',
    length = '0',
    notesText = '',
    velocity,
  ] = match;
  const notes = notesText.split(/\s+/).filter((note) => note.length > 0);
  const start = Number(startText);
  return words.play({
    channel: onChannel ?? ownChannel ?? '',
    notes: asCode(notesText),
    chord: chordOf(notes),
    pattern: patternName,
    start,
    bar: Math.floor(start / STEPS_PER_BAR) + 1,
    beat: Math.floor((start % STEPS_PER_BAR) / STEPS_PER_BEAT) + 1,
    length,
    velocity,
    isChord: notes.length > 1,
  });
};

const chordOf = (notes: readonly string[]): string => {
  const midis = notes.map(parseNote).filter((midi): midi is MidiNote => midi !== undefined);
  const name = midis.length >= 2 ? chordName(midis) : undefined;
  return name === undefined ? '' : ` (${name})`;
};

/**
 * What the person typed, set as code in the explanation, so stars or backticks in it are shown
 * as they are and not read as marks.
 */
const asCode = (typed: string = ''): string => `\`${typed.trim().replaceAll('`', "'")}\``;

const arrangement = (line: string, words: ExplainWords): string | undefined =>
  ARRANGE.test(line) ? words.arrangement : undefined;

/** Only a setting the coach knows has a meaning, and nothing an object inherits, such as "constructor". */
const isSettingName = (name: string, words: ExplainWords): name is SettingName =>
  Object.hasOwn(words.settings, name);

const setting = (line: string, words: ExplainWords): string | undefined => {
  const match = SETTING.exec(line);
  if (match === null) return undefined;
  const [, owner = '', name = '', value] = match;
  const sets = words.setting(name, owner, asCode(value));
  return isSettingName(name, words) ? `${sets} ${words.settings[name]}` : sets;
};

const songPlay = (line: string, words: ExplainWords): string | undefined =>
  SONG_PLAY.test(line) ? words.songPlay : undefined;
