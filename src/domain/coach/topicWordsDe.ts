import { HISTORY_LIMIT } from '@/domain/editing/history';
import { DRUMS, INSTRUMENTS } from '@/domain/sounds/catalog';

import { LESSONS } from './lessons';
import { stepSeconds } from './topics';
import type { LanguageTopics } from './topicWords';

/** The coach's topics in German, each under the title English gives it. */
export const TOPIC_WORDS_DE: LanguageTopics = {
  'Tempo (BPM)': {
    keywords: ['tempo', 'geschwindigkeit', 'schnell', 'langsam', 'schläge pro minute'],
    title: 'Tempo (BPM)',
    answer: ({ song }) => [
      `Das Tempo ist, wie schnell der Song läuft, in **Schlägen pro Minute** (BPM). 70 bis 90 wirkt entspannt (Lo-Fi, R&B), 120 bis 128 bringt Leute zum Tanzen (House), 140 ist Trap und Drill (halb so schnell gefühlt). Deins ist **${song.bpm} BPM**. Im Code ist es ein benanntes Argument des Songs:`,
    ],
    actions: ['90 BPM einstellen', '140 BPM einstellen'],
  },
  Steps: {
    keywords: ['schritt', 'schritte', 'sechzehntel', 'raster', 'feld'],
    title: 'Schritte',
    answer: ({ song }) => [
      `Ein Schritt ist ein Feld des Rasters: eine **Sechzehntelnote**. Vier Schritte ergeben einen Schlag und sechzehn einen Takt. Bei ${song.bpm} BPM dauert ein Schritt 60 / ${song.bpm} / 4 = ${stepSeconds(song.bpm)} s. Der Code geht die Schritte mit einer Schleife durch, einen nach dem anderen.`,
    ],
    actions: ['Schritt für Schritt', 'Zeig mir das Raster'],
  },
  Bars: {
    keywords: ['takt', 'takte', 'wie lang', 'länge'],
    title: 'Takte',
    answer: ({ pattern }) => [
      `Ein Takt sind 16 Schritte: vier Schläge zu je vier Schritten. Die meisten Songs bestehen aus Teilen von 4 oder 8 Takten. Dieses Pattern ist **${pattern.bars} ${pattern.bars === 1 ? 'Takt' : 'Takte'}** lang. Ändere es im Tab Song oder im Code: \`var ${pattern.name} = song.Pattern(bars: 2);\``,
    ],
    actions: ['Zeig mir die Takte'],
  },
  'Counting a beat': {
    keywords: ['zählen', 'zähle', 'schlag', 'downbeat'],
    title: 'Einen Takt zählen',
    answer: [
      'Musiker zählen einen Takt als **1 e und e, 2 e und e, 3 e und e, 4 e und e** (englisch „1 e and a“): Die Zahlen sind die Schläge (Schritte 0, 4, 8 und 12), der Rest sind die Schritte dazwischen. „Auf dem Schlag“ heißt Schritte 0, 4, 8 und 12. Mit Schritt für Schritt hörst du jeden Schritt einzeln.',
    ],
    actions: ['Zähl mit mir'],
  },
  Swing: {
    keywords: ['swing', 'groove', 'shuffle', 'locker', 'menschlich'],
    title: 'Swing',
    answer: ({ song }) => [
      `Swing schiebt jeden zweiten Schritt etwas nach hinten, sodass der Beat locker und menschlich klingt statt nach Maschine. Hip-Hop und Lo-Fi nutzen 20 bis 40%. Deiner ist ${song.swing}%. Im Code: \`var song = new Song(bpm: ${song.bpm}, swing: 30);\``,
    ],
    actions: ['Swing auf 30%', 'Kein Swing'],
  },
  Patterns: {
    keywords: ['pattern', 'patterns', 'teil', 'duplizieren', 'kopie'],
    title: 'Patterns',
    answer: [
      'Ein Pattern sind ein paar Takte aus Schlägen und Noten, wie ein Teil eines Songs: Intro, Strophe, Hook. Du bearbeitest ein Pattern auf einmal, das über den Ansichten gewählte. **Duplizieren** kopiert es, damit du die Kopie zu einer Variation machen kannst. Im Code ist ein Pattern ein Objekt, das du erzeugst und dann füllst:',
    ],
    actions: ['Zeig mir die Patterns'],
  },
  'The arrangement': {
    keywords: [
      'arrangement',
      'arrangieren',
      'struktur',
      'reihenfolge',
      'intro',
      'strophe',
      'refrain',
    ],
    title: 'Das Arrangement',
    answer: [
      'Das Arrangement ist die Reihenfolge, in der die Patterns spielen: der ganze Song. Ein typisches: Intro, Strophe, Hook, Strophe, Hook, Break, Hook, Outro. Tippe auf das Tempo neben Abspielen: **Song abspielen** spielt alles, **Pattern wiederholen** wiederholt nur das Pattern, das du bearbeitest. Im Code ist es ein Aufruf, der die Patterns als Liste nimmt:',
    ],
    actions: ['Zeig mir den Song'],
  },
  'The kick': {
    keywords: ['kick', 'bassdrum', 'bumm'],
    title: 'Die Kick',
    answer: [
      'Die Kick ist das tiefe „Bumm“ des Schlagzeugs, der Herzschlag des Songs. **Four on the Floor** (eine Kick auf jedem Schlag: Schritte 0, 4, 8 und 12) ist House und Techno. Hip-Hop und Trap setzen sie an weniger, synkopierte Stellen. Im Code ist eine Drum ein String, ein Zeichen pro Schritt:',
    ],
    actions: ['909 Kick hinzufügen', '808 Kick hinzufügen'],
  },
  'Snare and clap': {
    keywords: ['snare', 'clap', 'klatschen', 'backbeat', '2 und 4', 'zwei und vier'],
    title: 'Snare und Clap',
    answer: [
      'Die Snare (oder ein Clap) macht den **Backbeat**: Schläge 2 und 4, also Schritte 4 und 12. Fast jeder Pop-, Rock- und Hip-Hop-Song hat ihn. Im Trap kommt die Snare auf Schlag 3 (Schritt 8), was das Halftime-Gefühl ergibt.',
    ],
    actions: ['Clap hinzufügen', 'Snare hinzufügen'],
  },
  'Hi-hats': {
    keywords: ['hi-hat', 'hihat', 'hi hat', 'becken', 'offene hi-hat', 'rolls'],
    title: 'Hi-Hats',
    answer: [
      'Hi-Hats halten die Zeit zwischen Kick und Snare. Die geschlossene ist ein kurzes „ts“, die offene klingt „tssss“ (eine geschlossene schneidet die offene ab, wie an einem echten Schlagzeug). Achtel sind jeder zweite Schritt; Trap nutzt schnelle **Rolls** aus Sechzehnteln und Triolen.',
    ],
    actions: ['Hi-Hat hinzufügen', 'Offene Hi-Hat hinzufügen'],
  },
  'The 808': {
    keywords: ['trap-bass', 'sub', 'subbass', 'tiefen'],
    title: 'Die 808',
    answer: [
      'Die 808 ist der Drumcomputer, den Roland 1980 herausbrachte. Ihre lange, tiefe Kick wurde zu einem eigenen Bass: dem **808-Bass** von Trap und Drill, einer Sinuswelle, die nach unten gleitet. Hier gibt es beides: `Drums.Kick808` und `Instruments.Bass808`. Lass 808 und Kick nicht kämpfen: Gib der 808 Noten dort, wo die Kick schlägt, oder leg Sidechain darauf.',
    ],
    actions: ['808 Bass hinzufügen'],
  },
  Percussion: {
    keywords: [
      'percussion',
      'perkussion',
      'conga',
      'bongo',
      'shaker',
      'tamburin',
      'kuhglocke',
      'claves',
      'triangel',
    ],
    title: 'Percussion',
    answer: [
      'Percussion bringt Bewegung über das Schlagzeug: Shaker und Tamburine auf den Offbeats, Congas und Bongos für Latin und Afrobeats, Claves, Kuhglocke und Holzblock für Akzente. Probier einen Shaker auf jedem „und“ (Schritte 2, 6, 10 und 14).',
    ],
    actions: ['Shaker hinzufügen', 'Congas hinzufügen', 'Tamburin hinzufügen'],
  },
  'Loud and soft (velocity)': {
    keywords: ['laut', 'akzent', 'anschlag', 'leise', 'dynamik', 'großes x'],
    title: 'Laut und leise (Velocity)',
    answer: [
      'Velocity ist, wie hart eine Taste oder ein Pad angeschlagen wird: von 0.05 (ein Flüstern) bis 1 (voll). In einem Drum-String ist ein großes **X** ein lauter Schlag und ein kleines x ein normaler. Bei Noten ist es das letzte Argument:',
      'Halte einen Schritt gedrückt für einen lauten Schlag; bei Noten zieh die Balken unter der Pianorolle.',
    ],
  },
  'Notes and octaves': {
    keywords: ['note', 'noten', 'tonhöhe', 'oktave', 'mittleres c', 'buchstabe'],
    title: 'Noten und Oktaven',
    answer: [
      'Eine Note hat einen Buchstaben (C D E F G A B, im Deutschen heißt B meist H), vielleicht ein Kreuz # oder ein b, und eine Oktavzahl: **C4** ist das mittlere C, C5 eine Oktave höher. Zwölf Halbtöne ergeben eine Oktave. Die schwarzen Tasten sind die Kreuz- und b-Töne. Im Code sind Noten Text: `piano.Play(0, 4, "C4");`',
    ],
    actions: ['C4, C5, C6 hören'],
  },
  'Sharps, flats and C#': {
    keywords: ['kreuz', 'erniedrigung', 'cis', 'schwarze taste', 'vorzeichen'],
    title: 'Kreuz, b und C#',
    answer: [
      'Ein Kreuz (#) erhöht eine Note um einen Halbton: C# (Cis) ist die schwarze Taste direkt nach C. Ein b erniedrigt sie: Db (Des) ist dieselbe Taste. Die Sprache C# hat ihren Namen von diesem Zeichen. Lustiges Detail: Im Code ist "C#4" eine Note, und die Sprache ist auch C#.',
    ],
    actions: ['C, dann C# hören'],
  },
  Chords: {
    keywords: ['akkord', 'akkorde', 'dreiklang', 'harmonie', 'drei noten'],
    title: 'Akkorde',
    answer: [
      'Ein Akkord sind drei oder mehr Noten gleichzeitig. Ein **Dur**-Akkord klingt hell (Grundton, +4, +7 Halbtöne: C E G), ein **Moll**-Akkord traurig (Grundton, +3, +7: A C E). Im Code ist ein Akkord einfach mehr Noten im selben String:',
      'Wähle in der Pianorolle Zeichnen: Akkord der Tonart, und ein Tippen setzt den ganzen Akkord.',
    ],
    actions: ['C-Dur hören', 'a-Moll hören', 'Zeig mir die Akkorde'],
  },
  'Chord progressions': {
    keywords: ['akkordfolge', 'akkordfolgen', 'vier akkorde', 'welche akkorde'],
    title: 'Akkordfolgen',
    answer: ({ key }) => [
      `Eine Akkordfolge sind Akkorde hintereinander, meist einer pro Takt. Berühmte: **I V vi IV** (Pop: C G Am F), **vi IV I V** (dieselbe, auf Moll begonnen), **i VI III VII** (düster: Am F C G) und **ii V I** (Jazz). Du bist in ${key}: Mit Zeichnen auf Akkord der Tonart passt jeder Akkord, den du tippst, zur Tonart.`,
    ],
    actions: ['C G Am F hören'],
  },
  'Keys and scales': {
    keywords: [
      'tonleiter',
      'tonart',
      'dur',
      'moll',
      'welche noten',
      'in der tonart',
      'außerhalb der tonart',
    ],
    title: 'Tonarten und Tonleitern',
    answer: ({ key }) => [
      `Eine Tonart ist der Grundton, und eine Tonleiter sind die Noten, die dazugehören. Dein Song steht in **${key}**. Moll klingt dunkler, Dur heller; Pentatonik hat nur 5 Noten, also spielt man kaum eine falsche. Die Pianorolle hebt die Noten der Tonart hervor, und Akkorde, die in der Tonart gezeichnet werden, bleiben darin.`,
    ],
    actions: ['Tonleiter hören', 'Zeig mir die Tonart'],
  },
  Arpeggios: {
    keywords: ['arpeggio', 'arpeggien', 'gebrochener akkord'],
    title: 'Arpeggien',
    answer: [
      'Ein Arpeggio spielt die Noten eines Akkords nacheinander statt zusammen: A C E A C E. Synthwave und Trance leben davon. Zeichne die Noten des Akkords auf aufeinanderfolgende Schritte, jede ein oder zwei Schritte lang.',
    ],
    actions: ['Eins hören'],
  },
  'Writing a melody': {
    keywords: ['melodie', 'lead', 'topline', 'melodie schreiben'],
    title: 'Eine Melodie schreiben',
    answer: [
      'Eine gute Melodie ist kurz, wiederholt sich und ändert sich beim zweiten Mal ein wenig. Tipps: Bleib in der Tonart, bewege dich meist in kleinen Schritten mit ein paar Sprüngen, lass Raum (Pausen gehören dazu) und beende Phrasen auf einer Note des Akkords darunter. Probier eine Glocke, einen Pluck oder eine Flöte für die Melodie.',
    ],
    actions: ['Glocke hinzufügen', 'Flöte hinzufügen'],
  },
  'Bass lines': {
    keywords: ['basslinie', 'bass'],
    title: 'Basslinien',
    answer: [
      'Der Bass spielt den Grundton jedes Akkords, tief: Ist der Akkord a-Moll, spielt der Bass A1 oder A2. Einfach und fest an der Kick ist am besten. Dann füge ein paar Durchgangsnoten zwischen den Akkorden hinzu. Leg Sidechain auf den Bass, damit die Kick durchkommt.',
    ],
    actions: ['Subbass hinzufügen', 'Jazzbass hinzufügen'],
  },
  Sidechain: {
    keywords: ['sidechain', 'pumpen', 'ducking'],
    title: 'Sidechain',
    answer: [
      'Sidechain lässt einen Kanal jedes Mal abtauchen, wenn die Kick schlägt, und dann wieder anschwellen: der pumpende Sound von House und EDM, und der Weg, damit der Bass die Kick nicht verdeckt. Es ist eine Eigenschaft des Kanals:',
    ],
    actions: ['Zeig mir den Mix'],
  },
  Reverb: {
    keywords: ['hall', 'reverb', 'raum', 'echo'],
    title: 'Hall',
    answer: [
      'Hall ist der Klang eines Raums: die Fahne, die nach einer Note nachklingt. Ein wenig lässt es echt klingen, viel macht es fern und verträumt. Jeder Kanal schickt einen Teil an einen gemeinsamen Hall.',
    ],
    actions: ['Zeig mir den Mix'],
  },
  Delay: {
    keywords: ['delay', 'verzögerung', 'echos', 'wiederholungen'],
    title: 'Delay',
    answer: [
      'Delay wiederholt den Klang im Takt des Beats (hier eine punktierte Achtel: drei Schritte später), jede Wiederholung leiser. Großartig auf Plucks, Glocken und Claps.',
    ],
  },
  'Filter: cutoff and resonance': {
    keywords: ['filter', 'cutoff', 'resonanz', 'dunkel', 'dumpf', 'hell'],
    title: 'Filter: Cutoff und Resonanz',
    answer: [
      'Der Cutoff nimmt die hohen Frequenzen über ihm weg: heruntergedreht wird der Klang dunkel und dumpf, wie Musik durch eine Wand. Resonanz fügt genau am Cutoff ein Pfeifen hinzu. Fahr den Cutoff einer 303 durch, und du hast Acid.',
    ],
  },
  Pan: {
    keywords: ['panorama', 'links', 'rechts', 'stereo', 'breit'],
    title: 'Panorama',
    answer: [
      'Panorama setzt einen Kanal nach links oder rechts: -1 ist links, 1 rechts, 0 die Mitte. Halte Kick, Snare und Bass in der Mitte; verteile Hi-Hats, Percussion und Pads zu den Seiten für einen breiten Mix.',
    ],
  },
  'The mixer': {
    keywords: ['mixer', 'mix', 'lautstärke', 'pegel', 'balance', 'zu laut'],
    title: 'Der Mix',
    answer: [
      'Der Mix hat einen Streifen pro Kanal: Lautstärke, Panorama, Stumm (M), Solo (S) und eine Pegelanzeige. Fang mit Kick und Bass an und hol den Rest darunter dazu. Wird die Summenanzeige rot, ist alles zu laut: Zieh die Lautstärken runter statt hoch.',
    ],
    actions: ['Mix öffnen'],
  },
  'Mute and solo': {
    keywords: ['stumm', 'stummschalten', 'solo', 'stille', 'nur einer'],
    title: 'Stumm und Solo',
    answer: [
      'Stumm schaltet einen Kanal still: Tippe auf sein Licht im Tab Beat oder auf M im Mix. Solo spielt nur die Solo-Kanäle: Halte das Licht gedrückt oder tippe auf S. Im Code sind sie true oder false: `hat.Mute = true;`',
    ],
  },
  'A trap beat': {
    keywords: ['trap', 'trap-beat', 'wie macht man trap'],
    title: 'Ein Trap-Beat',
    answer: [
      'Trap: 130 bis 150 BPM, halb so schnell gefühlt. Kick auf Schritt 0 und an ein paar synkopierten Stellen, Snare oder Clap auf Schritt 8 jedes Takts, schnelle Hi-Hats mit Rolls, ein langer 808-Bass, der der Kick folgt, und eine düstere Glocken- oder Klaviermelodie in Moll. Öffne **Neon Rooftop**, um einen ganzen zu sehen.',
    ],
    actions: ['Neon Rooftop öffnen'],
  },
  'House and techno': {
    keywords: ['house', 'techno', 'tanzen', 'club', 'elektronisch'],
    title: 'House und Techno',
    answer: [
      'House: 120 bis 128 BPM, eine Kick auf jedem Schlag, ein Clap auf 2 und 4, eine offene Hi-Hat auf jedem „und“ (Schritte 2, 6, 10 und 14), Piano- oder Orgel-Stabs und ein Bass mit Sidechain zur Kick. Techno ist dunkler und härter: Probier die Hard Kick und eine 303.',
    ],
    actions: ['Warehouse öffnen', 'Acid Rain öffnen'],
  },
  'Lo-fi': {
    keywords: ['lofi', 'chillen', 'lernen'],
    title: 'Lo-Fi',
    answer: [
      'Lo-Fi-Hip-Hop: 70 bis 90 BPM, viel Swing (25 bis 40%), weiche Kick und Snare, jazzige Septakkorde auf einem E-Piano und etwas Hall. Der Zauber liegt im Swing und den Septakkorden.',
    ],
    actions: ['Late Night Study öffnen'],
  },
  'Boom bap': {
    keywords: ['boom bap', 'hip hop', 'rap', '90er'],
    title: 'Boom Bap',
    answer: [
      'Boom Bap ist Hip-Hop der 90er: 85 bis 95 BPM mit Swing, eine druckvolle Kick („Boom“) und eine harte Snare („Bap“) auf 2 und 4, und ein geloopter Sample, hier ein Rhodes.',
    ],
    actions: ['Old School öffnen'],
  },
  Drill: {
    keywords: ['drill', 'uk-drill'],
    title: 'Drill',
    answer: [
      'Drill: etwa 140 BPM, eine Snare auf Schritt 8 und ein paar späte, Hi-Hats in Triolen und eine 808, die unter kaltem Klavier oder Streichern zwischen den Noten gleitet.',
    ],
    actions: ['Gray Streets öffnen'],
  },
  Afrobeats: {
    keywords: ['afrobeats', 'afro', 'amapiano', 'dancehall'],
    title: 'Afrobeats',
    answer: [
      'Afrobeats: 100 bis 110 BPM, eine Kick, die hüpft (Schritte 0, 7 und 10), Congas, ein Shaker auf jedem Schritt, ein Rim auf dem Offbeat und eine singende Gitarre oder ein Pluck.',
    ],
    actions: ['Afro Sun öffnen'],
  },
  Synthwave: {
    keywords: ['synthwave', 'retro', '80er'],
    title: 'Synthwave',
    answer: [
      'Synthwave sind wieder die 80er: 100 bis 110 BPM, Gated Drums, ein laufendes Arpeggio, ein breiter Super Saw oder Pad und ein Bass auf jeder Achtel.',
    ],
    actions: ['Highway 86 öffnen'],
  },
  Chiptune: {
    keywords: ['chiptune', '8-bit', '8 bit', 'spielemusik', 'videospiel'],
    title: 'Chiptune',
    answer: [
      'Chiptune ist die Musik alter Spielkonsolen: Rechteckwellen, schnelle Arpeggien und einfache Drums. Der 8-bit Lead ist eine Rechteckwelle mit spätem Vibrato, wie beim NES.',
    ],
    actions: ['Pixel Quest öffnen'],
  },
  'Wobble bass': {
    keywords: ['dubstep', 'wobble'],
    title: 'Wobble-Bass',
    answer: [
      'Der Wobble-Bass des Dubstep ist ein Filter, der sich auf jeder Achtel öffnet und schließt, im Takt. Probier den Wobble-Bass bei 140 BPM auf langen Noten.',
    ],
    actions: ['Wobble-Bass hinzufügen'],
  },
  'Classical piano': {
    keywords: ['klassik', 'klassisch', 'klavierstück', 'für elise'],
    title: 'Klassisches Klavier',
    answer: [
      'Hier gibt es auch klassische Stücke, Note für Note für zwei Hände ausgeschrieben: rechte und linke Hand sind zwei Kanäle, und jede Note ist eine Codezeile. Öffne eins und spiel es als Song ab.',
    ],
    actions: ['Für Elise öffnen'],
  },
  'The sounds': {
    keywords: [
      'instrumente',
      'sounds',
      'klänge',
      'welche sounds',
      'welche instrumente',
      'gitarre',
      'flöte',
      'chor',
      'streicher',
      'bläser',
    ],
    title: 'Die Sounds',
    answer: () => [
      `Es gibt ${Object.keys(DRUMS).length} Drums und ${Object.keys(INSTRUMENTS).length} Instrumente: Tasten und Mallets (Flügel, E-Piano, Orgel, Marimba, Vibrafon, Spieluhr), Gitarren (Nylon, E-Gitarre, Harfe, Kalimba), Synths (Super Saw, Saw Lead, Pad, Streicher, Pluck, 8-bit), Bläser und Stimmen (Flöte, Blechbläser, Saxofon, Chor) und Bässe (808, Sub, 303, Reese, Jazzbass, Wobble). Kanal hinzufügen unter dem Beat listet alle auf, und ▶ neben jedem lässt dich ihn vorher hören.`,
    ],
    actions: ['Zeig mir den Beat'],
  },
  'How the sounds are made': {
    keywords: ['synthesizer', 'synthese', 'wie entstehen die sounds', 'oszillator', 'welle'],
    title: 'Wie die Sounds entstehen',
    answer: [
      'Jeder Sound hier außer dem Flügel entsteht aus Mathematik, mit der Web Audio API: Oszillatoren (Sinus, Rechteck, Sägezahn), Filter, Hüllkurven und Rauschen. Gitarre und Harfe nutzen den Karplus-Strong-Trick: Ein Rauschstoß läuft durch eine Schleife von einer Wellenlänge und verliert seine Helligkeit, so wie eine echte Saite. Der Flügel sind echte Aufnahmen eines Yamaha-Flügels.',
    ],
  },
  Envelopes: {
    keywords: ['hüllkurve', 'attack', 'release', 'decay'],
    title: 'Hüllkurven',
    answer: [
      'Eine Hüllkurve formt eine Note über die Zeit: Attack (wie schnell sie einsetzt), Decay, Sustain (der Pegel, solange sie gehalten wird) und Release (wie lange sie danach nachklingt). Pads haben einen langsamen Attack, Plucks kein Sustain. Release ist eine Eigenschaft eines Instruments:',
    ],
  },
  Variables: {
    keywords: ['variable', 'variablen', 'name', 'namen'],
    title: 'Variablen',
    answer: [
      'Eine Variable ist ein Name für eine Sache, damit du die Sache später über ihren Namen benutzen kannst. `var kick = song.Drum(Drums.Kick808);` erzeugt eine Drum und nennt sie kick; dann ändert `kick.Volume = 0.8;` genau diese Drum. C# schreibt var vor eine neue Variable.',
    ],
  },
  Strings: {
    keywords: ['string', 'strings', 'zeichenkette', 'text', 'anführungszeichen', 'zeichen'],
    title: 'Strings',
    answer: [
      'Ein String ist Text in Anführungszeichen. Hier halten Strings Drum-Patterns ("x...x...") und Noten ("C4 E4 G4"). Jedes Zeichen eines Drum-Strings ist ein Schritt: Du kannst den Rhythmus mit den Augen lesen und ihn durch Tippen ändern.',
    ],
  },
  Numbers: {
    keywords: ['zahl', 'zahlen', 'ganzzahl', 'dezimalzahl'],
    title: 'Zahlen',
    answer: ({ song }) => [
      `Zahlen werden ohne Anführungszeichen geschrieben: ganze Zahlen (int) wie ${song.bpm} und Dezimalzahlen (double) wie 0.75. Schritte und Längen sind ganze Zahlen; Lautstärke, Hall und Velocity gehen von 0 bis 1.`,
    ],
  },
  'Methods and arguments': {
    keywords: ['methode', 'funktion', 'aufruf', 'argumente', 'parameter', 'klammern'],
    title: 'Methoden und Argumente',
    answer: [
      'Eine Methode ist etwas, das ein Objekt tun kann. Du rufst sie mit einem Punkt und Klammern auf und gibst ihr Argumente: `piano.Play(0, 8, "A3 C4 E4");` bittet das Klavier zu spielen, ab Schritt 0, 8 Schritte lang, diese Noten. Die Reihenfolge der Argumente zählt.',
    ],
  },
  'Named arguments': {
    keywords: ['benanntes argument', 'benannte argumente'],
    title: 'Benannte Argumente',
    answer: [
      'Ein benanntes Argument sagt, für welchen Parameter ein Wert ist, sodass die Reihenfolge egal wird und der Code sich wie ein Satz liest: `var song = new Song(bpm: 120, swing: 30);`',
    ],
  },
  'Objects and classes': {
    keywords: ['objekt', 'objekte', 'klasse', 'klassen', 'instanz'],
    title: 'Objekte und Klassen',
    answer: [
      'Eine Klasse ist ein Bauplan, ein Objekt ist etwas, das danach gebaut wurde. Song ist eine Klasse; `var song = new Song(bpm: 120);` baut ein Song-Objekt. song.Drum(...) baut Channel-Objekte und song.Pattern(...) Pattern-Objekte. Jedes Objekt hat eigene Daten (Eigenschaften) und Dinge, die es tun kann (Methoden).',
    ],
  },
  Properties: {
    keywords: ['eigenschaft', 'eigenschaften', 'einstellung', 'einstellungen', 'punkt'],
    title: 'Eigenschaften',
    answer: [
      'Eine Eigenschaft (Property) ist ein Wert, den ein Objekt hält, gelesen und geändert mit einem Punkt: `bass.Sidechain = 0.6;` Jeder Regler im Mix ist eine Eigenschaft eines Kanals, und der Code schreibt nur die, die du geändert hast.',
    ],
  },
  Enums: {
    keywords: ['aufzählung', 'liste der sounds'],
    title: 'Aufzählungen (Enums)',
    answer: [
      'Eine Aufzählung (Enum) ist eine feste Liste von Namen. `Drums.Kick808` wählt einen Eintrag aus der Liste der Drums, sodass ein Tippfehler sofort auffällt, statt Stille zu spielen.',
    ],
  },
  Loops: {
    keywords: ['schleife', 'schleifen', 'wiederholen', 'iteration'],
    title: 'Schleifen',
    answer: [
      'Eine Schleife führt denselben Code immer wieder aus. Einen Beat zu spielen ist eine Schleife: Für jeden Schritt schlag die Drums an, die dort ein x haben, starte die Noten, die dort beginnen, warte einen Schritt und mach weiter. Schritt für Schritt spielt diese Schleife Schritt für Schritt.',
    ],
    actions: ['Die Schleife ansehen'],
  },
  Conditions: {
    keywords: ['bedingung', 'bedingungen', 'boolesch', 'wahr'],
    title: 'Bedingungen',
    answer: [
      'Ein if führt Code nur aus, wenn etwas wahr ist. Im Player: Wenn das Pattern der Drum auf diesem Schritt ein x hat, schlag sie an. Stumm und Solo sind boolesch: true oder false.',
    ],
  },
  Lists: {
    keywords: ['liste', 'listen', 'array', 'sammlung'],
    title: 'Listen',
    answer: [
      'Eine Liste hält viele Dinge in einer Reihenfolge. Das Arrangement ist eine Liste von Patterns, ein Akkord eine Liste von Noten, ein Drum-String eine Liste von Schritten. Die Schleife geht eine Liste Eintrag für Eintrag durch.',
    ],
  },
  Comments: {
    keywords: ['kommentar', 'kommentare'],
    title: 'Kommentare',
    answer: [
      'Ein Kommentar ist eine Notiz für Menschen: Der Computer überspringt ihn. Er beginnt mit //. Schreib warum, nicht was.',
    ],
  },
  'When the code shows an error': {
    keywords: ['fehler', 'rot', 'falsch', 'geht nicht', 'kaputt', 'zeile'],
    title: 'Wenn der Code einen Fehler zeigt',
    answer: [
      'Die rote Zeile unter dem Code sagt, welche Zeile falsch ist und wie man sie schreibt. Das Studio behält den letzten Beat, der funktioniert hat, also geht nichts verloren, und Verwerfen geht zu ihm zurück. Widerrufen geht auch.',
    ],
    actions: ['Zeig mir den Code'],
  },
  'Adding a sound': {
    keywords: [
      'hinzufügen',
      'kanal hinzufügen',
      'neuer sound',
      'neues instrument',
      'drum hinzufügen',
    ],
    title: 'Einen Sound hinzufügen',
    answer: [
      'Tippe unter dem Beat auf **Kanal hinzufügen**. Drums bekommen eine Reihe Schritte; Instrumente bekommen Noten in der Pianorolle. Du kannst es auch einfach in den Code schreiben:',
    ],
    actions: ['Zeig es mir'],
  },
  'The piano roll': {
    keywords: [
      'zeichnen',
      'pianorolle',
      'noten zeichnen',
      'wie füge ich noten hinzu',
      'längere note',
      'note löschen',
      'note entfernen',
    ],
    title: 'Die Pianorolle',
    answer: [
      'Wähle im Tab Noten einen Instrumentenkanal. Auf dem Telefon stehen die Noten der Tonart in Spalten, und die Zeit läuft nach unten: Tippe auf einen Schritt, um eine Note hinzuzufügen, tippe erneut, um sie zu entfernen, halte einen Schritt unter einer Note, damit sie dort endet, und spiel die Tasten unten. Rolle, in den Werkzeugen, ist die klassische Pianorolle: Zieh eine Note, um sie zu verschieben, zieh ihren rechten Rand, um sie zu verlängern, und stell die Lautstärke jeder Note in der Velocity-Spur darunter ein. Zeichnen: Akkord der Tonart setzt in beiden einen ganzen Akkord.',
    ],
    actions: ['Pianorolle öffnen'],
  },
  'Playing live': {
    keywords: ['aufnehmen', 'aufnahme', 'live spielen', 'live'],
    title: 'Live spielen',
    answer: [
      'Tippe auf Aufnehmen (●), dann auf Abspielen, und tippe auf den Namen einer Drum im Tab Beat oder auf die Tasten in Noten: Was du spielst, wird ins Pattern geschrieben, auf den nächsten Schritt. Eine ganze Aufnahme wird auf einmal widerrufen.',
    ],
  },
  'Taking it out': {
    keywords: ['exportieren', 'export', 'herunterladen', 'speichern', 'teilen'],
    title: 'Rausbringen',
    answer: [
      '**WAV** teilt den gemischten Klang. **MIDI** teilt jeden Kanal als Spur für FL Studio, Ableton, Logic oder jede DAW. **Link kopieren** kopiert einen Link zum Webstudio mit dem ganzen Beat darin. Sie sind im Tab Song unter Teilen. Dein Beat wird auch auf diesem Telefon gespeichert.',
    ],
    actions: ['Zeig es mir'],
  },
  Undo: {
    keywords: ['widerrufen', 'rückgängig', 'wiederholen', 'zurück'],
    title: 'Widerrufen',
    answer: () => [
      `Widerrufen und Wiederholen stehen neben Abspielen. Sie merken sich die letzten ${HISTORY_LIMIT} Änderungen, aus dem Raster und aus dem Code.`,
    ],
  },
  'Step by step': {
    keywords: ['schritt für schritt', 'ein schritt', 'erkläre', 'was passiert'],
    title: 'Schritt für Schritt',
    answer: [
      'Tippe auf das Tempo neben Abspielen für die zwei Schritt-Tasten, die einen Schritt nach dem anderen spielen: den Schritt allein, damit du hörst, welche Drums schlagen und welche Noten darauf beginnen.',
    ],
    actions: ['Ausprobieren'],
  },
  Lessons: {
    keywords: [
      'lektion',
      'lektionen',
      'lernen',
      'beibringen',
      'tutorial',
      'kurs',
      'anfänger',
      'anfangen',
    ],
    title: 'Lektionen',
    answer: () => [
      `Es gibt ${LESSONS.length} kurze Lektionen. Jede lehrt eine Sache über Musik und eine über Code, zusammen, und prüft deinen Beat unterwegs. Fang mit der ersten an oder wähle eine unter Lektionen.`,
    ],
    actions: ['Lektion 1 starten'],
  },
  'The book': {
    keywords: ['buch', 'anleitung', 'lesen', 'theorie', 'mehr lernen', 'musiktheorie'],
    title: 'Das Buch',
    answer: [
      '**Make music with code** ist ein kostenloser Leitfaden auf Englisch auf pstoyanov.net: Noten als Zahlen, Rhythmus als Strings, Tonleitern und Akkorde als Listen, Akkordfolgen in Schleifen, dann wie der Klang selbst entsteht, ein Scheduler, der die Zeit hält, und eine Gitarrensaite in 15 Zeilen. Jede Idee lässt sich hier ausprobieren.',
    ],
    actions: ['Das Buch öffnen'],
  },
  'Who made this': {
    keywords: ['wer', 'gemacht', 'petar', 'autor'],
    title: 'Wer es gemacht hat',
    answer: [
      'PetarByte Beats wird von Petar Stoyanov gemacht, einem .NET-Entwickler, als Teil von PetarByte Studio. Jeder Sound ist synthetisiert außer dem Flügel (Salamander Grand Piano, CC BY 3.0).',
    ],
  },
};
