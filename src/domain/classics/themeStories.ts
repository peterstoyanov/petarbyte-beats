import type { Locale } from '@/domain/i18n/locales';

import type { THEME_SOURCES } from './themes';

/** A language other than English, the one the themes are written in. */
export type Translated = Exclude<Locale, 'en'>;

type ThemeId = (typeof THEME_SOURCES)[number]['id'];

/**
 * Every theme's story in each language but English, which themes.ts holds. Each language must tell
 * every theme's, so one left out fails to compile.
 */
const STORIES: Record<Translated, Record<ThemeId, string>> = {
  bg: {
    'beethoven-5-fate':
      'Три кратки ноти и една дълга: най-прочутото начало в музиката. Бетовен гради от тях цялата първа част.',
    'beethoven-5-scherzo': 'Третата част изпълзява от мрака в челата и контрабасите, като въпрос.',
    'beethoven-5-horns':
      'Валдхорните отговарят на челата, силно, в ритъма на първата част: три кратки и една дълга.',
    'beethoven-9-joy':
      'Бетовен е почти напълно глух, когато пише тази мелодия, която после хорът пее по стихове на Шилер. Днес тя е химнът на Европа.',
    'beethoven-9-scherzo':
      'Скерцо, което започва като фуга: всяка група струнни влиза поред с тази мелодия, а тимпаните имат свои солови моменти.',
    'beethoven-6-arrival':
      'Бетовен нарича тази част „Пробуждане на радостни чувства при пристигането на село“.',
    'beethoven-6-shepherds':
      'След бурята, песен на пастир: „радостни и благодарни чувства“, пише Бетовен.',
    'beethoven-7-allegretto':
      'Една дълга, две кратки, една дълга, една дълга, отново и отново. Първата публика поискала частта да прозвучи пак, веднага.',
    'beethoven-7-vivace':
      'След дълго бавно въведение флейтата подема подскачащ танцов ритъм, който не спира до края.',
    'beethoven-7-finale':
      'Вагнер нарича Седмата „апотеоз на танца“. Финалът ѝ се върти като никой друг.',
    'beethoven-8':
      'Бетовен я нарича своята „малка симфония във фа“, за да я отличи от голямата Седма. Започва на пълна скорост, без въведение.',
    'beethoven-3-eroica':
      'Два удара като с чук, после челата. Бетовен посвещава симфонията на Наполеон, а после зачерква името му, когато Наполеон се коронясва за император.',
    'beethoven-3-funeral-march':
      'Погребален марш за герой, бавен и в до минор, сякаш целият оркестър върви след ковчега.',
    'beethoven-3-scherzo':
      'Струнните шепнат бързо и тихо, после обоят запява тази мелодия над тях. В триото има три валдхорни, с една повече от обичайното.',
    'beethoven-3-prometheus':
      'Бетовен харесва тази мелодия толкова, че я използва четири пъти: в танц, в балет, в клавирни вариации и в този финал.',
    'beethoven-2-larghetto':
      'Написана в годината, в която Бетовен пише на братята си писмо, така и неизпратено, за това, че губи слуха си. И все пак една от най-слънчевите му песни.',
    'beethoven-1-andante':
      'Вторите цигулки започват сами, после всяка група струнни влиза със същата мелодия, една след друга.',
    'mozart-40':
      'Една от само двете симфонии на Моцарт в минор. Започва с цигулки, които вече въздишат, без никакво въведение.',
    'mozart-40-finale':
      'Финалът изстрелва нотите на сол минорния акорд нагоре като ракета, похват, който музикантите от онова време кръщават на оркестъра от Манхайм.',
    'mozart-41-finale':
      'Четири дълги ноти: до, ре, фа и ми (C, D, F, E). Към края на финала Моцарт кара пет мелодии да звучат едновременно над тях.',
    'mozart-41-minuet':
      'Мелодията на менуета се спуска с по половин тон, затова има нужда от диези и бекари: добра е за четене.',
    'mozart-25':
      'Моцарт е на седемнайсет. Всяка нота пада малко след удара и музиката звучи задъхано.',
    'mozart-31-paris':
      'Написана за Париж, където публиката обича оркестър, който започва изведнъж и силно. Моцарт пише вкъщи, че са ръкопляскали по средата.',
    'mozart-29':
      'Моцарт е на осемнайсет. Цигулките слизат с октава и тихо се изкачват, всеки път с една стъпка по-високо.',
    'mozart-39':
      'Първата от трите симфонии, които Моцарт пише за едно-единствено лято, през 1788 г. Другите две са № 40 и „Юпитер“.',
    'mozart-39-andante':
      'Песен за струнните в ла бемол мажор, чиито пунктирани ритми винаги се накланят напред.',
    'mozart-39-finale':
      'Целият финал израства от тази една мелодия, както обича да прави приятелят на Моцарт, Хайдн.',
    'mozart-28':
      'Моцарт е на седемнайсет и си е у дома в Залцбург. Тук темата е малко по-бавна, отколкото в партитурата, за да има място за бързите ноти.',
    'haydn-94-surprise':
      'Тиха мелодия, изсвирена два пъти, вторият път още по-тихо, и после един много силен акорд: изненадата, която дава името на симфонията.',
    'haydn-45-farewell':
      'Във финала музикантите си тръгват един по един, докато останат две цигулки: намекът на Хайдн към княза, че оркестрантите му искат да се приберат при семействата си.',
    'haydn-103-drumroll':
      'Наречена на тремолото на тимпаните, с което започва първата част. Финалът започва с две валдхорни, после цигулките донасят тази мелодия.',
    'haydn-104-london':
      'Последната симфония на Хайдн, написана за Лондон, завършва с народна мелодия над дълъг нисък бурдон, като гайда.',
    'schubert-8-unfinished':
      'Шуберт завършва само две части и прибира партитурата; тя прозвучава за първи път 37 години след смъртта му. Челата пеят тази втора тема.',
    'schubert-9-great':
      'Две валдхорни, без никой друг, откриват най-дългата симфония на Шуберт. Шуман намира партитурата във Виена единайсет години след смъртта на Шуберт.',
    'schubert-9-andante':
      'Обой марширува в ла минор над пицикато на струнните, като войник далеч от дома.',
    'schubert-5':
      'Шуберт я пише на деветнайсет, за малък оркестър без кларинети, тромпети и тимпани. Звучи като Моцарт, когото обожава.',
    'schubert-1':
      'Шуберт е на шестнайсет и още ученик, когато пише първата си симфония, за училищния оркестър.',
    'brahms-4':
      'Брамс гради темата от падащи терци, които въздишат по две ноти. Това е последната му симфония.',
    'tchaikovsky-5-motto':
      'Мрачен мотив за кларинетите. Връща се във всяка част, а Чайковски записва в бележника си, че той означава съдбата.',
    'tchaikovsky-5-horn':
      'Едно от най-прочутите солови изпълнения за валдхорна, писани някога, над меки ниски струнни.',
    'tchaikovsky-5-waltz':
      'Там, където другите симфонии имат скерцо, Чайковски, който обича балета, поставя валс.',
    'tchaikovsky-5-triumph':
      'Мрачният мотив от първата част се връща в ми мажор, превърнат от съдба в триумфален марш. Потърси двойния диез.',
    'tchaikovsky-6-andante':
      'Втората тема на „Патетична“, чута първо тихо в струнни със сурдинки. Чайковски дирижира премиерата девет дни преди смъртта си.',
    'tchaikovsky-6-lament':
      'Симфония, която завършва бавно и тихо, нещо ново за времето си. В партитурата първите и вторите цигулки се редуват, така че никоя група не свири цялата мелодия.',
    'dvorak-9-largo':
      'Написана в Ню Йорк. В партитурата я свири английският рог, по-нисък братовчед на обоя; по-късно ученик на Дворжак пише текст по нея, Goin’ Home.',
    'dvorak-8-fanfare':
      'Тромпетите призовават оркестъра към финала. После челата донасят мелодия и следват вариации върху нея.',
    'berlioz-idee-fixe':
      'Idée fixe, мелодията, която представя жената, обичана от твореца. Тя се връща, променена, във всяка част.',
    'berlioz-fields':
      'Двама пастири се провикват един към друг през полето с английски рог и обой, и тогава започва тази мелодия.',
    'berlioz-scaffold':
      'Творецът сънува, че го водят към собствената му екзекуция. Басите слизат по гамата, цяла октава и повече.',
    'berlioz-dies-irae':
      'Църковни камбани, после тубите и фаготите свирят Dies irae, песнопение за Страшния съд, пято от Средновековието.',
    'mahler-1-funeral':
      'Детската песен „Frère Jacques“, превърната в бавен погребален марш в минор, започнат от един-единствен контрабас със сурдинка.',
  },
  es: {
    'beethoven-5-fate':
      'Tres notas cortas y una larga: el comienzo más famoso de la música. Beethoven construye con ellas todo el primer movimiento.',
    'beethoven-5-scherzo':
      'El tercer movimiento surge de la oscuridad en los violonchelos y los contrabajos, como una pregunta.',
    'beethoven-5-horns':
      'Las trompas responden a los violonchelos, fuerte, con el ritmo del primer movimiento: tres cortas y una larga.',
    'beethoven-9-joy':
      'Beethoven estaba casi completamente sordo cuando escribió esta melodía, que luego el coro canta con versos de Schiller. Hoy es el himno de Europa.',
    'beethoven-9-scherzo':
      'Un scherzo que empieza como una fuga: cada sección de cuerdas entra por turno con esta melodía, y los timbales tienen sus propios solos.',
    'beethoven-6-arrival':
      'Beethoven tituló este movimiento «Despertar de sentimientos alegres al llegar al campo».',
    'beethoven-6-shepherds':
      'Tras la tormenta, la canción de un pastor: «sentimientos alegres y agradecidos», escribió Beethoven.',
    'beethoven-7-allegretto':
      'Una larga, dos cortas, una larga, una larga, una y otra vez. El primer público pidió oír el movimiento de nuevo en ese mismo momento.',
    'beethoven-7-vivace':
      'Tras una larga introducción lenta, la flauta arranca con un ritmo de danza saltarín que ya no suelta.',
    'beethoven-7-finale':
      'Wagner llamó a la Séptima «la apoteosis de la danza». Su final gira como ningún otro.',
    'beethoven-8':
      'Beethoven la llamó su «pequeña sinfonía en fa», para distinguirla de la gran Séptima. Empieza a toda velocidad, sin introducción.',
    'beethoven-3-eroica':
      'Dos golpes de martillo y luego los violonchelos. Beethoven dedicó primero la sinfonía a Napoleón, y tachó su nombre cuando Napoleón se coronó emperador.',
    'beethoven-3-funeral-march':
      'Una marcha fúnebre para un héroe, lenta y en do menor, como si toda la orquesta caminara detrás.',
    'beethoven-3-scherzo':
      'Las cuerdas susurran rápido y en voz baja, y luego el oboe canta esta melodía sobre ellas. Su trío tiene tres trompas, una más de lo habitual.',
    'beethoven-3-prometheus':
      'A Beethoven le gustaba tanto esta melodía que la usó cuatro veces: en una danza, un ballet, unas variaciones para piano y este final.',
    'beethoven-2-larghetto':
      'Escrita el año en que Beethoven escribió a sus hermanos una carta, nunca enviada, sobre cómo perdía el oído. Aun así, una de sus canciones más luminosas.',
    'beethoven-1-andante':
      'Los segundos violines empiezan solos, y luego cada sección de cuerdas entra con la misma melodía, una tras otra.',
    'mozart-40':
      'Una de las dos únicas sinfonías que Mozart escribió en tono menor. Empieza con los violines ya suspirando, sin introducción.',
    'mozart-40-finale':
      'El final dispara hacia arriba las notas del acorde de sol menor como un cohete, un recurso que los músicos de la época bautizaron con el nombre de la orquesta de Mannheim.',
    'mozart-41-finale':
      'Cuatro notas largas: do, re, fa y mi (C, D, F, E). Al final del movimiento, Mozart hace sonar cinco melodías a la vez sobre ellas.',
    'mozart-41-minuet':
      'La melodía del minueto desciende de semitono en semitono, así que necesita sostenidos y becuadros: buena para leer.',
    'mozart-25':
      'Mozart tenía diecisiete años. Cada nota cae justo fuera del pulso, y eso hace que la música suene sin aliento.',
    'mozart-31-paris':
      'Escrita para París, donde el público adoraba una orquesta que arrancara toda a la vez y fuerte. Mozart escribió a casa que aplaudieron en mitad de la obra.',
    'mozart-29':
      'Mozart tenía dieciocho años. Los violines bajan una octava y suben, en voz baja, un paso más alto cada vez.',
    'mozart-39':
      'La primera de las tres sinfonías que Mozart escribió en un solo verano, el de 1788. Las otras dos son la n.º 40 y la Júpiter.',
    'mozart-39-andante':
      'Una canción para las cuerdas en la bemol mayor, con ritmos con puntillo que siempre se inclinan hacia delante.',
    'mozart-39-finale':
      'Todo el final nace de esta única melodía, como le gustaba hacer a Haydn, el amigo de Mozart.',
    'mozart-28':
      'Mozart tenía diecisiete años y estaba en casa, en Salzburgo. Aquí suena un poco más lenta que en la partitura, para dar espacio a las notas rápidas.',
    'haydn-94-surprise':
      'Una melodía suave, tocada dos veces, la segunda aún más suave, y luego un acorde muy fuerte: la sorpresa que dio nombre a la sinfonía.',
    'haydn-45-farewell':
      'En el final los músicos se van uno a uno hasta que quedan dos violines: la indirecta de Haydn al príncipe de que sus músicos querían volver a casa con sus familias.',
    'haydn-103-drumroll':
      'Debe su nombre al redoble de timbal que abre el primer movimiento. El final empieza con dos trompas, y luego los violines traen esta melodía.',
    'haydn-104-london':
      'La última sinfonía de Haydn, escrita para Londres, termina con una melodía popular sobre un largo bordón grave, como una gaita.',
    'schubert-8-unfinished':
      'Schubert terminó solo dos movimientos y guardó la partitura; se tocó por primera vez 37 años después de su muerte. Los violonchelos cantan este segundo tema.',
    'schubert-9-great':
      'Dos trompas solas, sin nadie más tocando, abren la sinfonía más larga de Schubert. Schumann encontró la partitura en Viena once años después de la muerte de Schubert.',
    'schubert-9-andante':
      'Un oboe marcha en la menor sobre las cuerdas en pizzicato, como un soldado lejos de casa.',
    'schubert-5':
      'Schubert la escribió a los diecinueve años, para una orquesta pequeña sin clarinetes, trompetas ni timbales. Suena a Mozart, a quien adoraba.',
    'schubert-1':
      'Schubert tenía dieciséis años y aún iba a la escuela cuando escribió su primera sinfonía, para la orquesta escolar.',
    'brahms-4':
      'Brahms construye el tema con terceras descendentes, que suspiran de dos en dos notas. Fue su última sinfonía.',
    'tchaikovsky-5-motto':
      'Un lema sombrío para los clarinetes. Vuelve en cada movimiento, y Chaikovski anotó en su cuaderno que representaba el destino.',
    'tchaikovsky-5-horn':
      'Uno de los solos de trompa más famosos jamás escritos, sobre cuerdas graves y suaves.',
    'tchaikovsky-5-waltz':
      'Donde otras sinfonías tienen un scherzo, Chaikovski, que amaba el ballet, pone un vals.',
    'tchaikovsky-5-triumph':
      'El lema sombrío del primer movimiento vuelve en mi mayor, convertido de destino en marcha triunfal. Busca el doble sostenido.',
    'tchaikovsky-6-andante':
      'El segundo tema de la Patética, que se oye primero suave en las cuerdas con sordina. Chaikovski dirigió el estreno nueve días antes de morir.',
    'tchaikovsky-6-lament':
      'Una sinfonía que termina lenta y en voz baja, algo nuevo entonces. En la partitura los primeros y segundos violines se turnan, así que ninguna sección toca la melodía entera.',
    'dvorak-9-largo':
      'Escrita en Nueva York. En la partitura la toca el corno inglés, un primo más grave del oboe; más tarde un alumno de Dvořák le puso letra como Goin’ Home.',
    'dvorak-8-fanfare':
      'Las trompetas llaman a la orquesta al final. Luego los violonchelos traen una melodía, y le siguen unas variaciones sobre ella.',
    'berlioz-idee-fixe':
      'La idée fixe, la melodía que representa a la mujer que ama el artista. Vuelve, cambiada, en cada movimiento.',
    'berlioz-fields':
      'Dos pastores se llaman a través de los campos con un corno inglés y un oboe, y entonces empieza esta melodía.',
    'berlioz-scaffold':
      'El artista sueña que lo llevan a su propia ejecución. Los bajos bajan por la escala, una octava entera y más.',
    'berlioz-dies-irae':
      'Campanas de iglesia, y luego las tubas y los fagotes tocan el Dies irae, un canto del Juicio Final que se canta desde la Edad Media.',
    'mahler-1-funeral':
      'Una canción infantil, Frère Jacques, convertida en una lenta marcha fúnebre en tono menor, que empieza un solo contrabajo con sordina.',
  },
  de: {
    'beethoven-5-fate':
      'Drei kurze Töne und ein langer: der berühmteste Anfang der Musik. Beethoven baut daraus den ganzen ersten Satz.',
    'beethoven-5-scherzo':
      'Der dritte Satz kriecht in den Celli und Bässen aus dem Dunkel hervor, wie eine Frage.',
    'beethoven-5-horns':
      'Die Hörner antworten den Celli, laut, im Rhythmus des ersten Satzes: drei kurz, einer lang.',
    'beethoven-9-joy':
      'Beethoven war fast völlig taub, als er diese Melodie schrieb, die der Chor dann auf Worte von Schiller singt. Heute ist sie die Hymne Europas.',
    'beethoven-9-scherzo':
      'Ein Scherzo, das als Fuge beginnt: Jede Streichergruppe setzt nacheinander mit dieser Melodie ein, und die Pauken bekommen eigene Soli.',
    'beethoven-6-arrival':
      'Beethoven nannte diesen Satz „Erwachen heiterer Empfindungen bei der Ankunft auf dem Lande“.',
    'beethoven-6-shepherds':
      'Nach dem Gewitter ein Hirtengesang: „Frohe und dankbare Gefühle“, schrieb Beethoven.',
    'beethoven-7-allegretto':
      'Lang, kurz kurz, lang, lang, immer wieder. Das erste Publikum verlangte, den Satz sofort noch einmal zu hören.',
    'beethoven-7-vivace':
      'Nach einer langen, langsamen Einleitung beginnt die Flöte einen hüpfenden Tanzrhythmus, der nie mehr loslässt.',
    'beethoven-7-finale':
      'Wagner nannte die Siebte die „Apotheose des Tanzes“. Ihr Finale wirbelt wie kein anderes.',
    'beethoven-8':
      'Beethoven nannte sie seine „kleine Sinfonie in F“, um sie von der großen Siebten abzuheben. Sie beginnt mit vollem Tempo, ohne Einleitung.',
    'beethoven-3-eroica':
      'Zwei Hammerschläge, dann die Celli. Beethoven widmete die Sinfonie zuerst Napoleon und strich dessen Namen aus, als Napoleon sich zum Kaiser krönte.',
    'beethoven-3-funeral-march':
      'Ein Trauermarsch für einen Helden, langsam und in c-Moll, als ginge das ganze Orchester hinterher.',
    'beethoven-3-scherzo':
      'Die Streicher flüstern schnell und leise, dann singt die Oboe darüber diese Melodie. Im Trio spielen drei Hörner, eines mehr als üblich.',
    'beethoven-3-prometheus':
      'Beethoven mochte diese Melodie so sehr, dass er sie viermal verwendete: in einem Tanz, einem Ballett, Klaviervariationen und diesem Finale.',
    'beethoven-2-larghetto':
      'Geschrieben in dem Jahr, in dem Beethoven seinen Brüdern einen nie abgeschickten Brief darüber schrieb, dass er sein Gehör verliert. Und doch eines seiner sonnigsten Lieder.',
    'beethoven-1-andante':
      'Die zweiten Geigen beginnen allein, dann setzt jede Streichergruppe nacheinander mit derselben Melodie ein.',
    'mozart-40':
      'Eine von nur zwei Sinfonien, die Mozart in Moll schrieb. Sie beginnt mit schon seufzenden Geigen, ohne jede Einleitung.',
    'mozart-40-finale':
      'Das Finale schießt die Töne des g-Moll-Akkords wie eine Rakete nach oben, ein Kniff, den die Musiker jener Zeit nach dem Mannheimer Orchester benannten.',
    'mozart-41-finale':
      'Vier lange Töne, C, D, F und E. Am Ende des Finales lässt Mozart fünf Melodien gleichzeitig darüber erklingen.',
    'mozart-41-minuet':
      'Die Melodie des Menuetts gleitet in Halbtonschritten abwärts und braucht deshalb Kreuze und Auflösungszeichen: gut zum Lesen.',
    'mozart-25':
      'Mozart war siebzehn. Jeder Ton fällt knapp neben den Schlag, und so klingt die Musik atemlos.',
    'mozart-31-paris':
      'Geschrieben für Paris, wo das Publikum ein Orchester liebte, das auf einmal und laut einsetzt. Mozart schrieb nach Hause, man habe mittendrin geklatscht.',
    'mozart-29':
      'Mozart war achtzehn. Die Geigen fallen um eine Oktave und steigen leise wieder, jedes Mal einen Schritt höher.',
    'mozart-39':
      'Die erste von drei Sinfonien, die Mozart in einem einzigen Sommer schrieb, 1788. Die anderen beiden sind Nr. 40 und die Jupiter.',
    'mozart-39-andante':
      'Ein Lied für die Streicher in As-Dur, dessen punktierte Rhythmen sich immer nach vorn lehnen.',
    'mozart-39-finale':
      'Das ganze Finale wächst aus dieser einen Melodie, wie es Mozarts Freund Haydn gern tat.',
    'mozart-28':
      'Mozart war siebzehn und zu Hause in Salzburg. Hier klingt sie etwas langsamer als in der Partitur, damit die schnellen Töne Raum haben.',
    'haydn-94-surprise':
      'Eine leise Melodie, zweimal gespielt, beim zweiten Mal noch leiser, und dann ein sehr lauter Akkord: der Paukenschlag, der der Sinfonie ihren Namen gab.',
    'haydn-45-farewell':
      'Im Finale gehen die Musiker einer nach dem anderen, bis zwei Geigen übrig sind: Haydns Wink an den Fürsten, dass seine Musiker heim zu ihren Familien wollten.',
    'haydn-103-drumroll':
      'Benannt nach dem Paukenwirbel, der den ersten Satz eröffnet. Das Finale beginnt mit zwei Hörnern, dann bringen die Geigen diese Melodie.',
    'haydn-104-london':
      'Haydns letzte Sinfonie, für London geschrieben, endet mit einer Volksmelodie über einem langen tiefen Bordun, wie ein Dudelsack.',
    'schubert-8-unfinished':
      'Schubert vollendete nur zwei Sätze und legte die Partitur beiseite; sie erklang erst 37 Jahre nach seinem Tod. Die Celli singen dieses zweite Thema.',
    'schubert-9-great':
      'Zwei Hörner allein, ohne jemand anderen, eröffnen Schuberts längste Sinfonie. Schumann fand die Partitur elf Jahre nach Schuberts Tod in Wien.',
    'schubert-9-andante':
      'Eine Oboe marschiert in a-Moll über gezupften Streichern, wie ein Soldat fern der Heimat.',
    'schubert-5':
      'Schubert schrieb sie mit neunzehn, für ein kleines Orchester ohne Klarinetten, Trompeten und Pauken. Sie klingt nach Mozart, den er verehrte.',
    'schubert-1':
      'Schubert war sechzehn und noch Schüler, als er seine erste Sinfonie schrieb, für das Schulorchester.',
    'brahms-4':
      'Brahms baut das Thema aus fallenden Terzen, die immer zwei Töne lang seufzen. Es war seine letzte Sinfonie.',
    'tchaikovsky-5-motto':
      'Ein düsteres Motto für die Klarinetten. Es kehrt in jedem Satz wieder, und Tschaikowsky notierte, es stehe für das Schicksal.',
    'tchaikovsky-5-horn':
      'Eines der berühmtesten Hornsoli, die je geschrieben wurden, über weichen tiefen Streichern.',
    'tchaikovsky-5-waltz':
      'Wo andere Sinfonien ein Scherzo haben, setzt Tschaikowsky, der das Ballett liebte, einen Walzer.',
    'tchaikovsky-5-triumph':
      'Das düstere Motto des ersten Satzes kehrt in E-Dur wieder, vom Schicksal zum Triumphmarsch gewendet. Achte auf das Doppelkreuz.',
    'tchaikovsky-6-andante':
      'Das zweite Thema der Pathétique, zuerst leise in gedämpften Streichern. Tschaikowsky dirigierte die Uraufführung neun Tage vor seinem Tod.',
    'tchaikovsky-6-lament':
      'Eine Sinfonie, die langsam und leise endet, was damals neu war. In der Partitur wechseln sich erste und zweite Geigen ab, sodass keine Gruppe die ganze Melodie spielt.',
    'dvorak-9-largo':
      'Geschrieben in New York. In der Partitur spielt sie das Englischhorn, ein tieferer Verwandter der Oboe; ein Schüler Dvořáks unterlegte ihr später Worte als Goin’ Home.',
    'dvorak-8-fanfare':
      'Die Trompeten rufen das Orchester zum Finale. Dann bringen die Celli eine Melodie, und Variationen darüber folgen.',
    'berlioz-idee-fixe':
      'Die idée fixe, die Melodie, die für die Frau steht, die der Künstler liebt. Sie kehrt verwandelt in jedem Satz wieder.',
    'berlioz-fields':
      'Zwei Hirten rufen einander über die Felder zu, auf Englischhorn und Oboe, und dann beginnt diese Melodie.',
    'berlioz-scaffold':
      'Der Künstler träumt, man führe ihn zu seiner eigenen Hinrichtung. Die Bässe schreiten die Tonleiter hinab, eine ganze Oktave und mehr.',
    'berlioz-dies-irae':
      'Kirchenglocken, dann spielen Tuben und Fagotte das Dies irae, einen Gesang vom Jüngsten Gericht, der seit dem Mittelalter gesungen wird.',
    'mahler-1-funeral':
      'Ein Kinderkanon, Frère Jacques („Bruder Jakob“), verwandelt in einen langsamen Trauermarsch in Moll, begonnen von einem einzelnen gedämpften Kontrabass.',
  },
};

/** The stories by theme id, so a theme found by any id can ask for its own. */
export const THEME_STORIES: Record<Translated, ReadonlyMap<string, string>> = {
  bg: new Map(Object.entries(STORIES.bg)),
  es: new Map(Object.entries(STORIES.es)),
  de: new Map(Object.entries(STORIES.de)),
};
