# PetarByte Beats

[![CI](https://github.com/peterstoyanov/petarbyte-beats/actions/workflows/ci.yml/badge.svg)](https://github.com/peterstoyanov/petarbyte-beats/actions/workflows/ci.yml)
[![CodeQL](https://github.com/peterstoyanov/petarbyte-beats/actions/workflows/codeql.yml/badge.svg)](https://github.com/peterstoyanov/petarbyte-beats/actions/workflows/codeql.yml)
[![Secret scan](https://github.com/peterstoyanov/petarbyte-beats/actions/workflows/secret-scan.yml/badge.svg)](https://github.com/peterstoyanov/petarbyte-beats/actions/workflows/secret-scan.yml)
[![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/peterstoyanov/petarbyte-beats/badge)](https://scorecard.dev/viewer/?uri=github.com/peterstoyanov/petarbyte-beats)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)
![Expo SDK 58](https://img.shields.io/badge/Expo_SDK-58-000020?logo=expo)
![React Native 0.88](https://img.shields.io/badge/React_Native-0.88-61dafb?logo=react&logoColor=white)
![TypeScript strict](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)
![Platforms](https://img.shields.io/badge/platforms-iOS%20%7C%20Android-lightgrey)

![A step sequencer playing the beat the app opens on, beside the words "Every beat is code."](./fastlane/metadata/android/en-US/images/featureGraphic.png)

A music studio for Android and iOS where the beat is also code. Build a pattern on the grid and
the song is written as code right next to it, in C#, JavaScript, TypeScript, Python, Java or C++.
Edit the code and the grid follows.

This is the mobile version of [PetarByte Beats](https://pstoyanov.net/studio/beats/), the
in-browser studio on pstoyanov.net. Songs move between the two without conversion: the app reads
and writes the same C# code, character for character.

```csharp
// From boom-bap.cs, one of the built-in songs
var song = new Song(bpm: 88, bars: 2, swing: 30, key: "A minor");

// Drums: one character per step. x = hit, X = loud hit, . = rest, | = new bar
var kick  = song.Drum(Drums.Kick808,  "x.......x.x.....|x.....x...x.....");
var snare = song.Drum(Drums.Snare909, "....x.......x...|....x.......x..x");

// Instruments: Play(step, length in steps, notes). Notes in one string make a chord.
var keys = song.Instrument(Instruments.ElectricPiano);
keys.Reverb = 0.2;
keys.Play(0, 12, "A3 C4 E4 G4", velocity: 0.7);
```

The same song reads line for line in every language. Its first line:

| Language   | The song's first line                                                           |
| ---------- | ------------------------------------------------------------------------------- |
| C#         | `var song = new Song(bpm: 88, bars: 2, swing: 30, key: "A minor");`             |
| JavaScript | `const song = new Song({ bpm: 88, bars: 2, swing: 30, key: "A minor" });`       |
| TypeScript | `const song: Song = new Song({ bpm: 88, bars: 2, swing: 30, key: "A minor" });` |
| Python     | `song = Song(bpm=88, bars=2, swing=30, key="A minor")`                          |
| Java       | `var song = new Song().bpm(88).bars(2).swing(30).key("A minor");`               |
| C++        | `auto song = Song({.bpm = 88, .bars = 2, .swing = 30, .key = "A minor"});`      |

## What it does

- **A first screen that shows the idea before it asks anything**: "Every beat is code.", and a
  beat written as its lines of steps, typed in and then lit step by step as it plays, without a
  sound. The beat is code the studio reads, the same in every language. Each part of the start
  screens rises into place a beat after the one before; with Reduce Motion on, all of it is
  simply there.
- **A start screen that asks what you came to make**: code that makes music, music with the code
  beside it, only music, only code, or beats from your own sounds for the videos you post. The
  answer sets the headline, the order of the next steps and the view the studio opens on; music
  alone hides the code. It can be changed from the start screen at any time.
- **Songs from your own sounds.** Record anything, a knock, a clap or a cup, in any order. The
  app sorts each sound into the low, the snap or the tick, and they become the kick, the snare
  and the hat of a whole song by the composer, in any of its 26 genres, with an intro, verses,
  a hook and an outro. Hear the hook at once, or the whole song. Ask for another, turn one down
  so it never comes back, or like one so more like it come. Open the one you want and edit it
  like any other. The recordings and your taste stay on the phone.
- **Any song with your sounds.** Play one of the 104 composed songs in the song list and tap
  "Make it with my sounds": the same song comes back with your knock, clap and tick as its
  drums, called by its title, ready for a video.
- **Your own sounds and instruments.** Bring in any recording from Files, WAV, AIFF, MP3 or
  M4A, and keep it as a hit a drum plays or as an instrument that plays it on every key, in tune
  with the pitch the app hears in it. Or open a SoundFont (.sf2), hear its instruments and keep
  one, a whole piano or string section with every recording, loop and envelope. They play
  everywhere the app's own sounds do, and the code names them:
  `strings.Recording = "warm-strings";`. VST plugins cannot run on a phone, and the App Store
  forbids running code brought in, so SoundFonts are the way to bring an instrument from a
  desktop studio.
- **A tune of your own.** Hum or whistle a few notes over the beats. The app hears the notes and
  the key, and the tune becomes the hook of every song, which moves to its key. Only the notes
  are kept.
- **A video for reels.** Make an upright 9:16 video of the hook, its steps lighting up as it plays,
  in the genre's own colors, and share it straight to Instagram or TikTok. It is encoded on the phone by the app's own native
  module, with no video library.
- **Play.** Only the keys: a piano across the width of the screen, as many keys as the phone's
  width holds, played with as many fingers as fit. A note sounds while its key is held, so the
  strings sing on and the piano is damped when it is let go, and a finger slid across the keys
  plays each one it reaches. Any of the 41 instruments or one of your own plays it, an octave at a
  time across its range. The notes rise above the keys as light in the instrument's color. Record
  a take, hear it back as it was played, and open it in the studio as a song.
- **Play along.** A game on every symphony theme of Learn the classics: the notes fall to the
  keys, each over its own key and as long as it lasts, and are played as they land. In "Wait for
  me" the music stops at each note until it is played, with its name on it and its key lit. In
  "In time" the orchestra plays the theme softly underneath, every note is judged perfect, good or
  missed, and a run earns up to three stars, kept as the theme's best. Three speeds, any
  instrument. It opens from Play and from each theme.
- **Channel rack and step sequencer** with swing, accents and 27 drums: 808 and 909
  kits, lo-fi kits, cymbals and hand percussion, five of them recorded: tambourine, triangle,
  claves, wood block and bongo.
- **Piano roll** with scales, chords, note dragging and a velocity lane, for 41 instruments: a
  grand piano, marimba, vibraphone, harp and upright bass played from recordings, a whole
  orchestra of twelve sections, from violins to tuba, recorded too and held as long as the key is,
  and synthesized keys, mallets, plucked strings, synths, basses and winds. The web studio has no
  orchestra, so a shared link swaps in its nearest sounds.
- **Mixer** with volume, pan, filter, reverb and delay sends, sidechain ducking and level meters.
- **Patterns and arrangement.** Up to 16 patterns, laid out into a song.
- **Live code view.** Every edit on the grid rewrites the code, and every edit in the code redraws
  the grid. A typo shows the line it is on and leaves the song as it was. The code reads and types
  in six languages, each in its own idiom: TypeScript names the types, Java chains a builder,
  C++ uses designated initializers. Line 7 is line 7 in all of them.
- **Recording.** Tap drums or keys while the song plays and they land on the grid.
- **Transport tools.** Tap tempo, metronome, step-by-step playback, undo and redo.
- **Export** to MIDI and WAV, or share a link that opens the beat in the web studio.
- **Learn the classics.** 51 themes from the great symphonies, from Haydn and Mozart through
  Beethoven and Schubert to Tchaikovsky, Dvořák, Berlioz and Mahler, each with its story, in five
  levels named for tempos, Adagio to Presto. Hear a theme on its own instrument or any other, as
  its notes light up on a real score,
  drawn in the Bravura music font; play it on the piano with the next key glowing; play it again
  from the score alone; then fill in its notes in the code. Each way earns a star, and twelve stars
  open the next level. Name that symphony plays ten themes to tell apart by ear. Any theme opens in
  the studio as a song to build on.
- **Floppy's tour.** "What it can do" on the start screen lays out every feature: what it is in
  a sentence, how to use it in a few steps with the names the screens use, and a button that
  opens the real thing. Floppy, the little disk in headphones, leads it, and now and then drops
  by the start screen with a tip.
- **A manifesto.** Why the app is made and what it holds to, signed by its author.
- **Four languages.** English, Bulgarian, Spanish and German, the phone's own by default or one
  picked from the start screen. The first screens, the start screen, the tour, the manifesto,
  About, Learn the classics with its 51 stories, the studio with the names of all 68 sounds,
  recording, the beat maker and its videos, the song list, the coach and its nine lessons all
  speak all four, and so do the store listings where each store has the language.
- **A coach** that answers questions about the code and teaches nine lessons, from the first kick
  to a full arrangement.
- **139 built-in songs**, on shelves to pick from: 104 written by the app's own composer in 26
  genres, original beats, public-domain classics, two of them arranged for the orchestra, and six
  starting points, one style for each sound no other song plays. The composed songs and the
  starting points are under the MIT License, so what you make from them is yours.
- **A composer.** Each of the 104 is a whole song, 1:35 to 3:20 long, with an intro, verses, a
  chorus, often a bridge, and an outro, from boom bap, trap and drill through reggaeton, afrobeats
  and amapiano to house, drum and bass, synthwave, jazz and film. The genres are data; the
  composer is the music theory: Euclidean rhythms, chords voiced to move as little as they can,
  walking bass lines, melodies built from a motif, and drums that build, drop and break down.
- **Seven themes.** Two look like an old CRT monitor, with scanlines and curved glass, and two
  paint an animated scene behind the studio.

Nothing leaves the device unless you share it. The app has no accounts, no analytics and no
network calls. It asks for the microphone only when you choose to record a sound. A sound you
bring in is copied into the app's own storage and read there.

## How it works

The `Song` value is the only source of truth. The grid draws it, the code is written from it, and
typed code is parsed back into it. Undo is a history of `Song` values, and the draft on disk is
the C# code itself.

```mermaid
flowchart LR
    Grid["Grid, roll, mixer"] -- edit --> Song[("Song")]
    Code["C# code"] -- parseSongCode --> Song
    Song -- writeSongCode --> Code
    Song --> Grid
    Song --> Engine["Sound engine<br/>lookahead scheduler"]
    Song --> Disk[("song.cs")]
```

`src/` is split into layers that only import downward. ESLint enforces the boundaries, so a
violation fails the build, not a code review.

```mermaid
flowchart LR
    app --> features --> audio & storage & ui & presets & platform
    ui --> theme
    audio & presets & storage & theme --> domain["domain<br/>pure TypeScript"]
```

[ARCHITECTURE.md](./ARCHITECTURE.md) covers the layers, state, the audio scheduler and signal
path, error handling and the decisions behind them.

## Engineering

| Area         | What is in place                                                                                            |
| ------------ | ----------------------------------------------------------------------------------------------------------- |
| Types        | `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`. No `any`, no `!`, branded ids           |
| Tests        | 2,500+ tests, one file per module. Every built-in song is written, read and written again in all languages  |
| Coverage     | About 98% of statements in `src/`. CI fails below the thresholds in `package.json`                          |
| Architecture | Layer boundaries enforced by ESLint. The domain imports no React, React Native or Expo                      |
| Security     | CodeQL, Gitleaks over the full history, secretlint before commit, dependency review on every PR             |
| Supply chain | Actions pinned to commit SHAs, updated weekly by Dependabot. Least-privilege workflow tokens                |
| Privacy      | No network calls. The microphone is the one permission, asked for only to record                            |
| Workflow     | [Conventional Commits](https://www.conventionalcommits.org/), one pull request per change, protected `main` |

### Pipeline

```mermaid
flowchart LR
    Commit --> Hook["Git hooks<br/>secretlint · ESLint · Prettier · commit message"]
    Hook --> PR["Pull request"]
    PR --> Static["Typecheck · lint · format · Expo doctor"]
    PR --> Tests["Tests · coverage gate"]
    PR --> Bundle["Android and iOS bundles"]
    PR --> Commits["Commit messages"]
    PR --> Audit["npm audit"]
    PR --> Review["Dependency review"]
    PR --> CodeQL
    PR --> Gitleaks
    Static & Tests & Bundle & Commits & Audit & Review & CodeQL & Gitleaks --> Main["main"]
    Main --> Scorecard["OpenSSF Scorecard"]
```

| Workflow                                           | Runs on                       | Checks                                                                                                                                     |
| -------------------------------------------------- | ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| [CI](./.github/workflows/ci.yml)                   | push to `main`, pull requests | Typecheck, lint, format, Expo doctor, tests with a coverage gate, Android and iOS bundles, commit messages, `npm audit`, dependency review |
| [CodeQL](./.github/workflows/codeql.yml)           | push, pull requests, weekly   | Security and quality queries over TypeScript and the workflows                                                                             |
| [Secret scan](./.github/workflows/secret-scan.yml) | push, pull requests, weekly   | Gitleaks over the full git history                                                                                                         |
| [Scorecard](./.github/workflows/scorecard.yml)     | push to `main`, weekly        | [OpenSSF Scorecard](https://scorecard.dev) of the repository's security practices                                                          |

## Tech stack

| Concern  | Choice                                                                                                                  |
| -------- | ----------------------------------------------------------------------------------------------------------------------- |
| App      | [Expo](https://expo.dev) SDK 58, React Native 0.88, React 19, [Expo Router](https://docs.expo.dev/router/introduction/) |
| Sound    | [React Native Audio API](https://docs.swmansion.com/react-native-audio-api/), a native Web Audio API                    |
| Motion   | [Reanimated](https://docs.swmansion.com/react-native-reanimated/) 4 and Gesture Handler                                 |
| Graphics | react-native-svg                                                                                                        |
| Language | TypeScript 6 in strict mode                                                                                             |
| Tests    | Jest 30 and [React Native Testing Library](https://callstack.github.io/react-native-testing-library/)                   |
| Quality  | ESLint, Prettier, Husky and lint-staged                                                                                 |

## Getting started

Requirements: Node.js 22 (see `.nvmrc`), npm, and Android Studio or Xcode.

The sound engine is native code, so the app runs as a
[development build](https://docs.expo.dev/develop/development-builds/introduction/), not in Expo
Go. The first run builds it and installs it on a connected device or emulator:

```bash
npm install
npm run android   # or: npm run ios
```

After that, `npm start` is enough until a native dependency changes.

Builds for testers and the stores are made with [EAS Build](https://docs.expo.dev/build/introduction/).
The profiles live in [`eas.json`](./eas.json):

| Profile       | Builds                                                      |
| ------------- | ----------------------------------------------------------- |
| `development` | The development build, for running the app from `npm start` |
| `preview`     | An app to install on test devices, an APK on Android        |
| `production`  | The store build, with the build number raised each time     |

```bash
npx eas-cli build --profile preview --platform android
```

## Scripts

| Command                 | What it does                                 |
| ----------------------- | -------------------------------------------- |
| `npm start`             | Start the Expo dev server                    |
| `npm run android`       | Build and run the app on Android             |
| `npm run ios`           | Build and run the app on iOS                 |
| `npm test`              | Run the test suite                           |
| `npm run test:coverage` | Run the tests and check the coverage gate    |
| `npm run typecheck`     | Type-check the app, tests and store art      |
| `npm run lint`          | Lint, including the layer boundaries         |
| `npm run format`        | Format all files with Prettier               |
| `npm run format:check`  | Check formatting without changing it         |
| `npm run doctor`        | Check the packages against the Expo SDK      |
| `npm run lint:secrets`  | Scan the whole project for secrets           |
| `npm run store:art`     | Draw the Google Play feature graphic         |
| `npm run store:capture` | Record the app's screens for the promo video |
| `npm run store:video`   | Make the Google Play promo video from them   |
| `npm run store:screens` | Take the store screenshots in each language  |
| `npm run store:frames`  | Frame them with a headline for both stores   |

## Project structure

```text
src/
  app/        routes (Expo Router)
  features/   screens, components and hooks, one folder per feature
  audio/      sound engine: drums, instruments, piano, mixer, player
  domain/     song model, C# parser and writer, composer, editing, music theory, export
  presets/    the built-in songs: 33 as .cs files, 104 as recipes for the composer
  storage/    what the app keeps between launches
  theme/      design tokens for seven themes
  ui/         components more than one feature uses
  platform/   thin wrappers over Expo modules
tests/        mirrors src/, one test file per module
store/art/    the feature graphic and the promo video, and the scripts that make them
```

## Differences from the web studio

The app mirrors the web studio. Where it differs, it is on purpose:

- **The master bus has a soft clipper instead of a compressor.** React Native Audio API has no
  `DynamicsCompressorNode` yet, so the web studio's glue compressor is left out and its limiter is
  replaced by a wave shaper that bends peaks under full scale. Dense mixes sound a little less
  glued together.
- **The sidechain duck starts from where the last one has got to.** The web studio reads the level
  when it schedules a kick, a little ahead of time, so a kick that lands while the last duck is
  still swelling back can click there.
- **Long noise never runs out.** The noise behind snares, hats and the riser loops, so a long
  sound such as the riser at a high decay plays to its end. In the web studio it can stop early.
- **A choked open hat fades from where it is.** The web studio cancels the hat's fall, so it jumps
  back up for a moment before it is cut off.
- **A bell rings out before it stops.** The web studio stops every bell note after 2.6 seconds,
  which cuts off a bell with a long release while it can still be heard.
- **Some sounds are recordings.** The marimba, vibraphone, harp, upright bass, tambourine,
  triangle, claves, wood block and bongo play public-domain (CC0) recordings, which the web studio
  synthesizes. No song built into the web studio uses them, so those songs sound the same in both.
  Until a recording is loaded, its sound plays the synthesized recipe.
- **Sounds of your own stay on the phone.** A channel playing a recording or an instrument you
  brought in keeps one of the app's sounds as its stand-in: the web studio, a shared link and a
  MIDI file play that one.
- **The starting points are the app's own.** The six songs of that group are not in the web
  studio's menu; their code opens there like any other.
- **Durations round before they are split**, so 59.6 seconds reads 1:00, not 0:60.

## Store listing and privacy

The app collects no data: no account, no analytics, no tracking. [PRIVACY.md](./PRIVACY.md) says
what it keeps on the phone and what leaves it only when shared, and is the policy both stores
link to.

The App Store text is in [store.config.json](./store.config.json), which `eas metadata:push`
uploads. The Google Play text is in
[fastlane/metadata/android/en-US](./fastlane/metadata/android/en-US), the layout fastlane and
F-Droid read. A test holds both to the stores' limits and to the app itself: a count in the text,
of songs, genres, drums or lessons, must be the count the app has.

The feature graphic above is drawn, not painted: a three.js scene of a step sequencer playing
the beat the app opens on, read from the same code, in the app's colours and typeface. A struck
key lights up through its cap and the light travels down the lanes as the beat plays.
`npm run store:art` draws the still at twice the size in Google Chrome, halves it in linear light
and writes a 1024 × 500 PNG without alpha, as Google Play asks; the same moment always gives the
same bytes. `npm run store:art -- --live` opens the scene playing, to watch the animation.
three.js is used only by this script and never ships in the app.

The promo video is made from the app itself. `npm run store:capture` records the first screen,
the studio and the beat as C#, Python and C++ from the iOS Simulator, and `npm run store:video`
cuts the recordings into a 29.5-second film that opens and closes on the same three.js
sequencer. The sound is not recorded but rendered by the app's own audio code, and each cut falls
on a downbeat: the script finds the playhead in every recording and pins each step it sees to the
step it hears. The app appears 2.5 seconds in and fills 81% of the film, as Google Play
recommends, and the whole film fits in the first 30 seconds, the part the listing plays muted on
its own. The encoding runs in Google Chrome with [Mediabunny](https://mediabunny.dev) (MPL-2.0),
which, like three.js, never ships in the app. The film is written to `store/out/promo.mp4`, which
git ignores: it is made again whenever the app changes.

The store screenshots come from the app in the same way, in each of its four languages.
`npm run store:screens` opens six screens in the iOS Simulator (the first screen, a song playing,
the same song as code, the songs, a symphony and recording your own sounds), with the status bar
set to 9:41 and full bars, and `npm run store:frames` sets each one in a phone under a short
headline in its language. It writes 1320 × 2868 pictures for the App Store's 6.9-inch iPhone and
1080 × 1920 ones for Google Play, which refuses a side more than twice the other, straight into the
folders fastlane uploads from. Bulgarian goes only to Google Play, as App Store Connect has no
Bulgarian listing. The pictures are about 60 MB and made again whenever the app changes, so git
ignores them too.

[docs/store-review.md](./docs/store-review.md) goes through App Review's and Google Play's rules
one by one: how the app meets each, what to check before an upload, what to fill in by hand in
App Store Connect and the Play Console, and the notes for App Review.

## Roadmap

- [x] Code view in other programming languages: JavaScript, TypeScript, Python, Java and C++

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for the workflow, commit style and checks. Report security
problems privately, as [SECURITY.md](./SECURITY.md) describes.

## License

The source code is licensed under the [MIT License](./LICENSE).

The original songs and loops, and the recipes of the sounds in `src/audio/sounds`, are not code.
They are licensed under [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/): free to
share and adapt for non-commercial use with credit, and commercial use needs the author's written
permission. Each folder with such content has a `LICENSE.md`. The classical pieces are
public-domain compositions. The 104 songs the composer writes are made by the code from a genre
and a number, so they are under the MIT License like the code.

## Credits

The grand piano plays recordings from the
[Salamander Grand Piano](https://freepats.zenvoid.org/Piano/acoustic-grand-piano.html) by
Alexander Holm, licensed under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). See
[`assets/audio/piano/LICENSE.md`](./assets/audio/piano/LICENSE.md) for the changes made.

## Author

Petar Stoyanov · [pstoyanov.net](https://pstoyanov.net)
