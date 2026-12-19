import { defineMessages } from '@/domain/i18n/locales';

type Belief = { readonly title: string; readonly body: string };

/** The manifesto in every language: six beliefs, each a line and what it means in the app. */
export const MANIFESTO_MESSAGES = defineMessages({
  en: {
    screenTitle: 'Manifesto',
    kicker: 'THE MANIFESTO',
    headline: 'Music and code\nare one craft.',
    role: 'Author of PetarByte Beats',
    webStudio: 'The web studio',
    code: 'Read the code on GitHub',
    beliefs: [
      {
        title: 'Every beat is code.',
        body: 'A beat is a pattern that repeats, a loop with changes, parts that make a whole. So is a program. Here they are one thing on one screen, so learning either one teaches the other.',
      },
      {
        title: 'Make first. Learn while making.',
        body: 'Nobody learns music from a manual. You tap a step, hear it, and want the next one. The lessons, the coach and the classics all begin with a sound, never with a rule.',
      },
      {
        title: 'Your sounds, your music.',
        body: 'A knock on your table can be the kick. Your hum can be the hook. The songs the app composes are yours to build on, so what you make from them is yours.',
      },
      {
        title: 'Private by design.',
        body: 'No account, no ads, no tracking. Your recordings stay on your phone, and nothing leaves it unless you share it.',
      },
      {
        title: 'Open.',
        body: 'The code is open source under the MIT License. The classics are in the public domain. Every recorded sound is credited to the people who made it.',
      },
      {
        title: 'An instrument, not an app.',
        body: 'It should answer the moment you touch it, and stay out of the way of the music. Every screen is made with the care you would want from something you play.',
      },
    ] satisfies readonly Belief[],
  },
  bg: {
    screenTitle: 'Манифест',
    kicker: 'МАНИФЕСТЪТ',
    headline: 'Музиката и кодът\nса един занаят.',
    role: 'Автор на PetarByte Beats',
    webStudio: 'Уеб студиото',
    code: 'Кодът в GitHub',
    beliefs: [
      {
        title: 'Всеки бийт е код.',
        body: 'Бийтът е шаблон, който се повтаря, цикъл с промени, части, които правят цяло. Такава е и програмата. Тук те са едно нещо на един екран, затова, като учиш едното, учиш и другото.',
      },
      {
        title: 'Първо прави. Учи, докато правиш.',
        body: 'Никой не е научил музика от наръчник. Натискаш стъпка, чуваш я и искаш следващата. Уроците, коучът и класиката започват със звук, никога с правило.',
      },
      {
        title: 'Твоите звуци, твоята музика.',
        body: 'Чукване по масата може да е бас барабанът. Тананикането ти може да е хукът. Песните, които приложението композира, са твои, за да надграждаш, така че каквото направиш от тях, е твое.',
      },
      {
        title: 'Лично по замисъл.',
        body: 'Без акаунт, без реклами, без проследяване. Записите ти остават на телефона и нищо не излиза от него, освен ако не го споделиш.',
      },
      {
        title: 'Отворено.',
        body: 'Кодът е с отворен код под лиценза MIT. Класиката е обществено достояние. Всеки записан звук носи името на хората, които са го направили.',
      },
      {
        title: 'Инструмент, а не приложение.',
        body: 'Трябва да отговаря в мига, в който го докоснеш, и да не пречи на музиката. Всеки екран е направен с грижата, която би искал от нещо, на което свириш.',
      },
    ],
  },
  es: {
    screenTitle: 'Manifiesto',
    kicker: 'EL MANIFIESTO',
    headline: 'La música y el código\nson un mismo oficio.',
    role: 'Autor de PetarByte Beats',
    webStudio: 'El estudio web',
    code: 'Leer el código en GitHub',
    beliefs: [
      {
        title: 'Cada beat es código.',
        body: 'Un beat es un patrón que se repite, un bucle con cambios, partes que forman un todo. Un programa también. Aquí son una sola cosa en una sola pantalla, así que aprender uno enseña el otro.',
      },
      {
        title: 'Primero crea. Aprende creando.',
        body: 'Nadie aprende música con un manual. Tocas un paso, lo oyes y quieres el siguiente. Las lecciones, el coach y los clásicos empiezan siempre con un sonido, nunca con una regla.',
      },
      {
        title: 'Tus sonidos, tu música.',
        body: 'Un golpe en la mesa puede ser el bombo. Tu tarareo puede ser el gancho. Las canciones que compone la app son tuyas para construir sobre ellas, así que lo que hagas con ellas es tuyo.',
      },
      {
        title: 'Privado por diseño.',
        body: 'Sin cuenta, sin anuncios, sin rastreo. Tus grabaciones se quedan en tu teléfono y nada sale de él a menos que lo compartas.',
      },
      {
        title: 'Abierto.',
        body: 'El código es de código abierto bajo la licencia MIT. Los clásicos son de dominio público. Cada sonido grabado se atribuye a las personas que lo hicieron.',
      },
      {
        title: 'Un instrumento, no una app.',
        body: 'Debe responder en cuanto lo tocas y no estorbar a la música. Cada pantalla está hecha con el cuidado que querrías de algo que tocas.',
      },
    ],
  },
  de: {
    screenTitle: 'Manifest',
    kicker: 'DAS MANIFEST',
    headline: 'Musik und Code\nsind ein Handwerk.',
    role: 'Autor von PetarByte Beats',
    webStudio: 'Das Web-Studio',
    code: 'Den Code auf GitHub lesen',
    beliefs: [
      {
        title: 'Jeder Beat ist Code.',
        body: 'Ein Beat ist ein Muster, das sich wiederholt, eine Schleife mit Änderungen, Teile, die ein Ganzes ergeben. Ein Programm auch. Hier sind sie eins auf einem Bildschirm, und wer das eine lernt, lernt das andere mit.',
      },
      {
        title: 'Erst machen. Beim Machen lernen.',
        body: 'Niemand lernt Musik aus einem Handbuch. Du tippst einen Step, hörst ihn und willst den nächsten. Die Lektionen, der Coach und die Klassiker beginnen mit einem Klang, nie mit einer Regel.',
      },
      {
        title: 'Deine Sounds, deine Musik.',
        body: 'Ein Klopfen auf den Tisch kann die Kick sein. Dein Summen kann der Hook sein. Die Songs, die die App komponiert, gehören dir zum Weiterbauen, also gehört dir, was du daraus machst.',
      },
      {
        title: 'Privat von Grund auf.',
        body: 'Kein Konto, keine Werbung, kein Tracking. Deine Aufnahmen bleiben auf deinem Telefon, und nichts verlässt es, außer du teilst es.',
      },
      {
        title: 'Offen.',
        body: 'Der Code ist Open Source unter der MIT-Lizenz. Die Klassiker sind gemeinfrei. Jeder aufgenommene Klang nennt die Menschen, die ihn gemacht haben.',
      },
      {
        title: 'Ein Instrument, keine App.',
        body: 'Es soll antworten, sobald du es berührst, und der Musik nicht im Weg stehen. Jeder Bildschirm ist mit der Sorgfalt gemacht, die du dir von etwas wünschst, auf dem du spielst.',
      },
    ],
  },
});
