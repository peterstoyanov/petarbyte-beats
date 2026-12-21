# Changelog

All notable changes to this project are listed here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow
[Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- Play along: a game on every symphony theme, the notes falling to the keys to be played as they
  land. The music waits at each note, or plays in time with the orchestra softly underneath, each
  note judged and the run starred, with the best kept for each theme. Three speeds, any
  instrument; it opens from Play and from each theme in Learn the classics.

- Play: a piano across the screen, on any instrument or a sound of your own, played with several
  fingers at once, each note held as long as its key is. The notes rise above the keys as light. A
  take of what is played can be heard back and opened in the studio. It is on the start screen
  for every path but code only.

- The instrument of a theme in Learn the classics can be changed: it is heard, played on the keys
  and opened in the studio on the one picked.

- Store screenshots in every language the listings are in: six screens taken from the app in
  the iOS Simulator by `npm run store:screens` and framed by `npm run store:frames` under a
  headline in the language, at 1320 × 2868 for the App Store and 1080 × 1920 for Google Play.

- The coach and its nine lessons in Bulgarian, Spanish and German. Every one of the coach's 63
  topics is answered in the language and found by a question asked in it ("какво е акорд",
  "¿qué es un acorde?", "was ist ein Akkord?") or in English. Commands in words work in each
  language ("пусни", "añade una flauta", "füge eine Flöte hinzu"), and so does the explanation of a
  line of code. The code in every answer stays as written.

- Store listings in Spanish and German on both stores and in Bulgarian on Google Play, which App
  Store Connect does not offer, each held to the store's limits by the listing test.

- Making a beat in Bulgarian, Spanish and German: recording your sounds, the beat maker, its tune
  and its video, the song list and the screens for a failure or a missing link. The 139 songs keep
  their titles but for the classics, which go by their names in each language (За Елиза, Himno a
  la alegría, Für Elise), and every song's line names its key and sounds in the language. Genres
  keep the names their scenes use, such as Trap and Afrobeats, and a reel's caption follows the
  person's language.

- The studio in Bulgarian, Spanish and German: the beat, the piano roll, the song, the mix, the
  code view, sharing, the sound browser, bringing a sound in and Floppy's offer. Each of the 68
  sounds has the name a musician of the language would give it, such as Роял, Contrabajo or
  Bratschen, and the instrument on a classic's screen follows. Note names, chord symbols, scale
  names and the code stay as written, and so do the reader's notes on a mistake in typed code.

- Learn the classics in Bulgarian, Spanish and German: the 51 stories, every screen and game, and
  the symphonies' titles as each language writes them, such as "Симфония № 3 в ми бемол мажор
  „Героична“" or "Sinfonie Nr. 45 fis-Moll". Composers' names follow the language, so
  Tchaikovsky reads Чайковски, Chaikovski or Tschaikowsky.

- Four languages: English, Bulgarian, Spanish and German. The app speaks the phone's language
  when it is one of them, and English otherwise; Language on the start screen picks another,
  shown at once and kept. This release speaks them on the first screens, the start screen,
  Floppy's tips, the tour, the manifesto, About, the welcome and the look sheet. The studio and
  the lessons follow.
- What it can do: Floppy's tour of every feature, each told in a sentence, shown in a few steps
  with the names the screens use, and one tap from trying the real thing.
- The manifesto: why the app is made and what it holds to, signed by Petar Stoyanov, linked from
  the start screen and from About.
- Floppy drops by the start screen now and then, on the second visit and every third after it,
  with a tip that leads to something easy to miss. "Not now" sends him away until a later visit.
- The start screen plays a beat written as code under its headline, a different groove from the
  first screen's, lit step by step without a sound.

### Fixed

- A change to the saved answers made at the very moment they were read was saved as it had been,
  not as it was changed.
- The staff of Learn the classics runs from edge to edge, as it scrolls on past both sides.

- Learn the classics: 51 themes from the great symphonies of Haydn, Mozart, Beethoven, Schubert,
  Brahms, Tchaikovsky, Dvořák, Berlioz and Mahler, each with its story, in five levels from
  Adagio to Presto, sorted by how hard they are to play. Each theme is learned four ways, each
  earning a star: heard as its notes light up on the staff, played on the piano with the keys
  glowing, played from the staff alone with three wrong keys or fewer, and filled in as code.
  Twelve stars open the next level, and the stars are kept on the phone. Name that symphony plays
  ten themes to tell apart by ear, and any theme opens in the studio as a song.
- Staff notation, drawn in the Bravura music font under the SIL Open Font License: clefs, key and
  time signatures, accidentals by the bar, beams by the beat, ties, dots and ledger lines.
- A recorded orchestra: violins, violas, cellos, double basses, flute, oboe, clarinet, bassoon,
  horn, trumpet, trombone and tuba from VS Chamber Orchestra 2: Community Edition (CC0), each held
  as long as its key. Ode to Joy and the New World Largo are arranged for it among the songs. The
  web studio has no orchestra, so a shared link plays its nearest sounds in place.

- Your own sounds and instruments: bring in any recording from Files, as a hit a drum plays or as
  an instrument that plays it on every key, tuned to the pitch the app hears in it. Or bring in
  one instrument of a SoundFont (.sf2), every one of its recordings, key ranges, loops and
  envelope kept. They play in the grid, the piano roll, the mixer, the WAV and the video, and the
  code names them with `Recording`, on instruments now as well as drums. The web studio and MIDI
  play the app's own sound in their place. Nothing is uploaded; About deletes them all.
- Any composed song with your own sounds: a composed song playing in the song list offers "Make
  it with my sounds". The beat maker makes that song first, its drums played by your latest
  recording of each sound; with none yet, the app records first and keeps the song for after.
- A beat that is one of the composed songs is called by the song's title, on the screen and in
  its video, with its genre beside the tempo and key.
- A privacy policy, and the App Store and Google Play listings, held by a test to each store's
  limits and to the numbers the app really has.
- A first screen that shows the idea before it asks anything: "Every beat is code.", and a beat
  written as code, typed in and lit step by step as it plays, without a sound.
- The start screens arrive as one movement, each part rising into place a beat after the one
  before. With Reduce Motion on, they are simply there.
- The privacy policy is linked from About, as both stores ask, with what the app does not do: no
  account, no ads, no tracking.
- A store review guide, docs/store-review.md: each App Store and Google Play rule, how the app
  meets it, the checks before an upload and the notes for App Review.
- The Google Play feature graphic, drawn from a three.js scene: a step sequencer playing the beat
  the app opens on, its struck keys lit through their caps. `npm run store:art` draws it again,
  and `npm run store:art -- --live` plays the scene.
- The Google Play promo video, 29.5 seconds made from the app's own screens: the first screen,
  the studio and one beat in three languages, between two shots of the feature graphic's
  sequencer. Its sound is rendered by the app's audio code and every cut falls on a downbeat.
  `npm run store:capture` records the screens and `npm run store:video` makes the film.

- A start screen that says what the app is and offers, numbered and large, the song in
  progress, a new beat, the songs and the lessons. The songs moved to a screen of their own.
- Beats from your own sounds: record a low thump, a sharp crack and a short tick, and they become
  a first beat in the studio. A drum plays its recording in place of its own sound, and the code
  names it with `Recording`. The recordings stay on the phone and can be deleted from About.
- Beats made of your sounds: after recording, the app makes beat after beat in 26 genres. Each
  can be played, liked, turned down so it never comes back, or opened in the studio. The taste is
  kept on the phone, so liked genres come more often and nothing heard of late comes back soon.
- Record sounds in any order: each take is sorted into the low, the snap or the tick by how it
  sounds, and can be moved if it lands wrong. One sound is enough for beats; drums play the rest.
- Hum or whistle a tune over the beats: its notes and key are heard, and it becomes the hook of
  every chorus, the song moving to its key. The sound of the tune is never saved, only its notes.
- A video of the beat for reels: an upright 1080 by 1920 MP4 of the hook's steps lit as it plays,
  with its sound, in the genre's own colors, encoded on the phone and shared from the share sheet.
- The first screen asks what you want to make: code that makes music, music with the code beside
  it, only music, only code, or beats from your own sounds. The answer is kept on the phone and
  orders the start screen; the code paths open the studio on the code, and music alone hides the
  Code tab. "Path" on the start screen asks again.
- The code in C#, JavaScript, TypeScript, Python, Java or C++: chips over the code pick the
  language, which is kept on the phone. The code is read, edited, lit as it plays, copied and
  explained by the coach in the language picked, line for line, each language in its own idiom:
  TypeScript names the type of what each line makes, Java chains named arguments as a builder and
  names the sounds as constants, C++ declares with `auto` and gives named arguments as designated
  initializers. The sound names offered while typing are spelt the language's way. The draft and
  the link to the web studio stay C#.
- Every beat made of your sounds is a whole song by the composer, in any of its 26 genres: the
  low plays the kick, the snap the snare and the tick the hat, with an intro, verses, a hook and an
  outro around them. The screen plays the hook first, where your sounds are, or the whole song,
  and shows its sections and length. A tune hummed or whistled becomes the hook of every chorus,
  and the song moves to its key. The video for reels loops the hook, in the genre's own colors.
  The taste learns by genre, and liking one leans a little toward its family; a taste saved before
  still reads, its dembow as reggaeton.
- Hear a sound before picking it: every row of the sound browser has a play button. A drum plays a
  hit, and an instrument climbs the song's key, through the channel's own settings when a sound
  is changed. Hear in a channel's settings plays the same climb.
- A light tap is felt as a step is set, a view is picked or Play is pressed, on iOS and Android.
- Notes as keys on a phone: the notes of the song's key stand in columns, time runs down a bar
  at a time, and keys at the bottom play and, while recording, record. A tap adds or removes a
  note, holding a step ends the note above there, and a switch shows all twelve notes. Roll, in
  the tools, brings back the piano roll, which wider screens open on.
- Keys over the keyboard for typing code: the symbols the code needs most, and after `Drums.` or
  `Instruments.` the names of the sounds that fit what is typed.
- Tablets and phones held sideways: the app turns with the screen. From 600pt across, the
  studio's views go down a rail on the left, so the music gets the height; on a tablet on its
  side the code stays open beside the beat and the notes. Lists and text keep a readable width in
  the middle of a wide screen.
- Recorded sounds: the marimba, vibraphone, harp and upright bass, and the tambourine, triangle,
  claves, wood block and bongo play public-domain recordings in place of their synthesized
  sound. Until a recording is loaded, the synthesized sound plays.
- Six starting points among the songs, one style for each sound no other song played: bossa nova,
  calypso, funk, dubstep, gospel and a lo-fi lullaby. They are under the MIT License, so a beat
  made from one is yours.
- 104 new songs in 26 genres, four in each, from boom bap, trap, drill and lo-fi through
  reggaeton, afrobeats, amapiano and dancehall to house, techno, drum and bass, synthwave, jazz
  and film. Each is a whole song of 1:35 to 3:20, with an intro, verses, a chorus, often a bridge,
  and an outro. The app's own composer writes them: chords that move smoothly, bass lines that
  walk, melodies grown from a motif, and drums that build, drop and break down. They are under the
  MIT License.
- Shelves in the song list: chips above it show one shelf at a time, such as hip hop, Latin or
  electronic, or all of them.

### Fixed

- The electric piano, organ, bell, flute, strings, choir and the other sounds whose notes wobble
  or ring no longer close the app in a development build. The audio library is updated to 1.0.2,
  which allows the connection these sounds make.
- The headings of Your sounds and Your beat no longer sit under the see-through header on iOS 26
  and later.
- JavaScript written without semicolons, and code with a comma after the last argument, as
  Prettier and Black write it, now read. Comments and messages name the members as the language
  spells them, such as `play(` and `volume`, and the welcome names every language.
- A message in the studio, such as "Code copied.", shows over the studio and goes after three
  seconds, where before it pushed the studio down and stayed.
- A save is all or nothing: an app the system ends in the middle of a save keeps the last song
  whole, where before the draft could be cut short and lost.
- The native packages match the versions Expo SDK 58 was tested with.
- A link to a song or screen the app does not have, and an empty song in progress, show what is
  missing with a way to the start, where before they were a dead end. A link that opens the app on
  a song keeps the start screen under it.
- At the largest text sizes headlines no longer break words in two, and the studio's controls, the
  record button and the sound cards no longer cover one another or run past the screen. Words and
  explanations still grow all the way.
- Telling the same message twice in the studio gives it its full three seconds again.
- For those who came for the music alone, Floppy and the coach no longer offer the code.
- JavaScript and Python read strings in single quotes, `'x...'`, and the curly ones the phone's
  keyboard types, and color them as strings. A message about a pattern's steps reads the same in
  every language, and a message about the song's arguments shows them as the language writes them.
- An edit undone back to how the song opened is saved, where before the draft kept the edit; an
  edit undone before it was saved no longer replaces the draft.
- Floppy waits while you type, where before his offer could cover the code being edited.

### Changed

- The start screen waits for the song in progress as well, so its card never arrives after the
  others.
- The welcome's start for producers says what it offers without naming another app.
- The microphone's purpose string names the hummed tune as well as the knock and the clap.
- The store listing no longer calls the web studio free, since neither store lets a listing talk
  about price.
- The studio is laid out for a phone held in one hand. The views (Beat, Notes, Song, Mix, Code)
  and the transport sit at the bottom: undo and redo, the tempo, a large Play, record and help.
  The tempo opens the swing, the metronome, TAP, step by step and whether Play loops the pattern
  or plays the song. The beat shows each channel's name above a whole bar of its steps, half a bar
  to a row, at a finger's width; a longer pattern is shown a bar at a time and follows the bar
  playing. Under the beat runs the line of code of the channel touched last, and a tap opens the
  code. Icons are drawn, so they look the same on every phone. Floppy no longer stands over the
  music: he offers the first lesson once, and otherwise speaks when Help is pressed.
- The welcome to the lessons no longer opens by itself the first time; the path question takes its
  place, and Learn opens the welcome as before.
- The theme ids live in the domain, so the storage and theme layers no longer depend on each
  other. ESLint refuses a config whose layers form a cycle.
- Imports reach other folders through `@/` and are kept in order by ESLint.
- The studio's wiring is split into hooks with one job each.
- CI runs `expo-doctor`, and EAS build profiles are defined in `eas.json`.

## [0.1.0]

The first version: the studio, at parity with the
[web studio](https://pstoyanov.net/studio/beats/).

### Added

- Channel rack and step sequencer with swing, accents and 57 synthesized drums.
- Piano roll with scales, chords, note dragging and a velocity lane, for 30 instruments,
  among them a sampled grand piano.
- Mixer with volume, pan, filter, reverb and delay sends, sidechain ducking and level meters.
- Up to 16 patterns, arranged into a song.
- A live C# code view that the grid writes and that writes the grid.
- Recording, tap tempo, a metronome, step-by-step playback, undo and redo.
- Export to MIDI and WAV, and a link that opens the beat in the web studio.
- A coach with nine lessons, 27 built-in songs and seven themes.
