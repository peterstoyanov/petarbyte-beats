# Architecture

This document explains how the app is put together and why. It is written for someone about to
change the code: read it once, and the folder you need should be obvious.

## The one idea

A song exists as two things a user can edit: a grid of steps and notes, and C# code. Keeping two
editable copies in sync is how bugs are born, so the app keeps one. The `Song` value in
`src/domain/song/types.ts` is the only source of truth. The grid draws it, the code is written
from it, and code the user types is parsed back into it.

```mermaid
flowchart LR
    Grid["Grid, piano roll, mixer"] -- edit --> Editor["useSongEditor<br/>history of Song values"]
    Code["Code editor"] -- typed C# --> Parse["parseSongCode"]
    Parse -- "Song, or a problem on a line" --> Editor
    Editor -- Song --> Grid
    Editor -- Song --> Write["writeSongCode"]
    Write -- C# text --> Code
    Editor -- Song --> Player["Song player"]
    Editor -- "C# text, 300 ms after the last edit" --> Draft[("song.cs<br/>app documents")]
```

Two consequences follow, and both are tested:

- **Writing then reading changes nothing.** Each of the 33 songs written out as code is a golden
  file: `writeSongCode(parseSongCode(text))` must return `text` byte for byte. That also proves the
  app reads and writes songs exactly as the [web studio](https://pstoyanov.net/studio/beats/) does.
  Every one of the 137 built-in songs, the composed ones too, goes the same way through C#,
  JavaScript and Python.
- **The saved draft is the C# code**, not a JSON dump of internal state. The storage format is
  the same format the user sees and the web studio exports, so there is no schema to migrate.
- **A save is all or nothing.** Every file in `storage/` is written next to the saved one and then
  moved into its place, so an app the system ends in the middle of a save keeps the last song
  whole. See `src/storage/documentFile.ts`.

## One program, six languages

The code can be read and written in C#, JavaScript, TypeScript, Python, Java and C++. C# stays the
only language the app keeps a song in and parses; the others are translations of it. Each has a
`Translator` of its own in `src/domain/languages/translate/`, a way there from C# and a way back,
and `translateCode.ts` picks one. The translation works on tokens and never adds or removes a line
break, so line 7 is line 7 in every language. A mistake, a lit step and a question to the coach
about a line all point at the same line, and the parser, the lessons and the draft did not change.

Only what differs is translated, and each language in its own idiom:

| Language   | Declares           | Named arguments      | Members           | Sounds           |
| ---------- | ------------------ | -------------------- | ----------------- | ---------------- |
| C#         | `var`              | `bpm: 120`           | `ReleaseSeconds`  | `Drums.Kick808`  |
| JavaScript | `const`            | `{ bpm: 120 }`       | `releaseSeconds`  | `Drums.Kick808`  |
| TypeScript | `const kick: Drum` | `{ bpm: 120 }`       | `releaseSeconds`  | `Drums.Kick808`  |
| Python     | nothing            | `bpm=120`            | `release_seconds` | `Drums.Kick808`  |
| Java       | `var`              | chained, `.bpm(120)` | `releaseSeconds`  | `Drums.KICK_808` |
| C++        | `auto`             | `{.bpm = 120}`       | `release_seconds` | `Drums::Kick808` |

Python also leaves out `new` and the semicolons, writes `True`, and comments with `#`; C++ makes
the song by calling it, with no `new`. Java's constants grow by different lengths, so in a column
of drums every line's steps move as far as the most any sound grew, and back by the same in
reverse: the steps stay lined up in both. Strings stay as they are, and a line's steps move with
it, so the playhead lights the right character. Every built-in song goes to each language and
back byte for byte in the tests. The link to the web studio always carries the C#.

## The web studio is the reference

The app is a port of the [web studio](https://pstoyanov.net/studio/beats/), and a song must sound
and read the same in both. So the web studio is the specification. A comment that says "as the web
studio does" marks behaviour copied from it on purpose: a velocity, a limit, a message, an order
of steps. Change it only together with the web studio, or the two drift apart. Where the app
differs on purpose, the README lists the difference and the reason.

## Layers

`src/` is split by what code depends on, not by file type. Dependencies point one way, and ESLint
enforces it: an import that breaks a rule fails `npm run lint` and CI. The rules live in
[`eslint.config.js`](./eslint.config.js).

```mermaid
flowchart TD
    app["app/<br/>routes"] --> features
    features["features/<br/>screens, components, hooks"] --> audio & presets & storage & ui & platform
    ui["ui/<br/>shared components"] --> theme
    audio["audio/<br/>sound engine"] --> domain
    presets["presets/<br/>built-in songs"] --> domain
    theme["theme/<br/>tokens, provider"] --> domain
    theme --> storage
    theme --> platform
    storage["storage/<br/>files on the device"] --> domain
    platform["platform/<br/>clipboard, links, sharing, haptics"]
    domain["domain/<br/>pure TypeScript"]

    classDef pure fill:#0b3d2e,stroke:#3ddc97,color:#e6fff4
    classDef native fill:#1f2a44,stroke:#7aa2ff,color:#eef2ff
    class domain pure
    class platform,storage,audio native
```

| Layer       | Holds                                                                                    | May import                                     |
| ----------- | ---------------------------------------------------------------------------------------- | ---------------------------------------------- |
| `domain/`   | The song model, the C# parser and writer, the composer, editing, MIDI and WAV, theme ids | `domain` only. No React, React Native or Expo. |
| `platform/` | Thin wrappers over Expo modules: clipboard, links, file sharing, haptics                 | Nothing in `src/`                              |
| `presets/`  | The built-in songs, as `.cs` files or composer recipes, and the catalog that lists them  | `domain`                                       |
| `audio/`    | The sound engine: synthesized drums and instruments, the recordings, the mixer           | `domain`                                       |
| `storage/`  | What the app keeps between launches: the draft, theme, lessons, onboarding               | `domain`                                       |
| `theme/`    | Seven themes as design tokens, the provider, spacing and fonts                           | `domain`, `platform`, `storage`                |
| `ui/`       | Components more than one feature uses, such as `Button`                                  | `theme`                                        |
| `features/` | Screens, components and their hooks, one folder per feature                              | everything above                               |
| `app/`      | [Expo Router](https://docs.expo.dev/router/introduction/) routes, kept thin              | everything                                     |

Why `domain/` matters most: all of the parsing, editing, scheduling and export logic, about 6,000
lines, is plain functions over immutable values. It runs in Jest without a device, a renderer or a
mock, and the same code could run in a browser or on a server unchanged.

Inside `features/`, a feature may use another feature's public hooks and providers, such as
`useDraftState` or `useNotice`, always through `@/features/…`. Everywhere in `src/`, a file imports
from its own folder with `./` and from anywhere else through `@/`. Lint rejects `../`, so every
dependency between layers and features shows in its imports. A component starts in the feature
that needs it and moves to `ui/` once a second feature does, as `Button` and `ChoiceChips` did.

### Why folders and not a monorepo

The app has one deployable target. Splitting it into `packages/*` would add workspace tooling,
build steps and versioning for zero reuse today. The layer rules above give the same dependency
discipline, and each top-level folder maps one to one onto a future package if a second app
ever needs the domain.

## Design principles

The code is a functional core with an object-oriented shell. Songs, patterns and every edit are
immutable values and pure functions, because a value that cannot change needs no defensive copies,
makes undo a list, and tests without setup. Classes appear only where something has state and a
lifetime the code must manage: the audio graph (`SongPlayer`, `MixingDesk`, `InstrumentSampler`,
`HiHatChoke`) and the errors (`CodeError`, `SharingUnavailableError`).

SOLID applies to both halves:

| Principle             | Where it shows                                                                                                                                                                                    |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Single responsibility | One kind of edit per file in `domain/editing/`, one statement per reader in the parser, one concern per hook in the studio                                                                        |
| Open/closed           | The parser loops over `STATEMENT_READERS`. A new kind of statement is a new reader in that list, and the loop does not change                                                                     |
| Liskov substitution   | `DraftStore`, `ThemeStore` and the other stores have a file implementation for the app and an in-memory one for tests, and every provider works with either                                       |
| Interface segregation | Providers expose state and actions as separate contexts, so a component that only saves never re-renders on a change. Functions take the slice they read, such as `Pick<Song, 'bpm' \| 'master'>` |
| Dependency inversion  | Features depend on the store types, not on `expo-file-system`. `SongPlayer` is given its audio context, so tests hand it a fake whose clock they move                                             |

The other rules the code keeps, and the lint rules that check them, are in
[CONTRIBUTING.md](./CONTRIBUTING.md#code).

## Screen sizes

The app turns with the screen and sizes itself by its width, in the classes Android names
(`widthClassOf` in `src/theme/layout.ts`): compact below 600pt, medium to 840pt, expanded beyond.
The studio decides its layout in one pure function, `studioLayout`:

| Width                                                                   | Views                | Code                      |
| ----------------------------------------------------------------------- | -------------------- | ------------------------- |
| Compact: a phone upright                                                | Tabs at the bottom   | A tab of its own          |
| Medium: an unfolded phone, a tablet upright                             | A rail down the left | A tab of its own          |
| Expanded, 600pt tall or more: a tablet on its side, a large one upright | A rail down the left | Open beside the music     |
| Expanded, shorter: a phone on its side                                  | A rail down the left | A tab: too short for both |

The beat and the notes size their steps to the room left in the middle, which `StageWidthProvider`
gives them, not to the window. Lists and text keep `READABLE_COLUMN`, 640pt in the middle of a
wide screen. Every `Modal` names `EVERY_ORIENTATION`, because on iOS a modal allows only upright
by default and would turn the app upright as it opened.

## State

There is no state library. React state and context cover what the app needs:

| State                      | Lives in                          | Why there                                                             |
| -------------------------- | --------------------------------- | --------------------------------------------------------------------- |
| The song being edited      | `useSongEditor`, inside `Studio`  | Only the studio edits it. Undo and redo keep up to 100 `Song` values. |
| The draft between visits   | `DraftProvider`                   | The start screen and the studio both read it.                         |
| Theme, lessons, onboarding | One provider each                 | Read app-wide, written rarely. Onboarding keeps the maker path.       |
| Playback                   | `PlayerProvider` and `songPlayer` | One audio context for the whole app.                                  |

Providers split state from actions (`useDraftState`, `useDraftActions`), so a component that only
saves does not re-render when the draft changes. Every edit is a pure function in
`domain/editing/` that takes a `Song` and returns a new one, which is what makes undo free.

## Languages

The words of each screen live beside it in a catalog, such as `features/start/startMessages.ts`,
made with `defineMessages` from `domain/i18n/locales.ts`. English is the source; every other
language must have the same shape, so a phrase left out of a translation fails to compile instead
of showing up in English. A phrase with a number or a list in it is a function, so each language
puts the words where its grammar wants them, and `pluralOf` and `orList` use `Intl` for plurals
and the language's own "or".

`LanguageProvider` picks the language: the phone's, read through `expo-localization` in
`platform/deviceLanguages.ts`, unless one was picked in the language sheet and saved in
`language.txt`. A component asks `useMessages(CATALOG)` for its words. Without a provider, as in
most tests, the app speaks English. Code, the names of the code languages, the looks and the
credits are not translated.

The names of the sounds live in `domain/sounds/soundWords.ts`, where `soundLabelIn` gives a
sound's name in a language and the catalog's own label stays the English one, which the code and
the coach read. The studio keeps note names, chord symbols (Maj7, Sus4) and scale names as a
musician writes them, since the code uses the same words. An error that has to be told in any
language carries its reason rather than its sentence, as `BringInError` does with a
`BringInProblem`, and the screen that shows it picks the words.

The song list's words live in `presets/presetWords.ts`: the shelves, the titles of the classics,
the lines of the written songs and the few genres named in plain words. A composed song's line is
built in each language from its outline, its key said by `keyNameIn` from
`domain/classics/themeWords.ts`, which reads a key as the studio writes it, such as "Bb major".
English screens keep the studio's spelling of a key, since the code uses it.

The coach keeps its logic in English and its words beside it. `domain/coach/lessonWords.ts` and
`topicWords.ts` hold each language's paragraphs of words for the lessons and topics, and
`translatedText` puts them in place of English's while keeping every block of code, so a lesson's
checks and help, and a topic's buttons, are the same in every language. A translated topic is still
found by its English keywords, and `findTopic` reads a question with the language's filler words
and endings. `readCommand` and `explainLine` take the language too.

## Audio

The sound engine runs on [React Native Audio API](https://docs.swmansion.com/react-native-audio-api/),
a native implementation of the Web Audio API. Every sound is built from oscillators, noise,
filters and envelopes at play time, except the sounds played from recordings.

### Recordings

`audio/samples/` holds the recorded sounds: the grand piano (Salamander, CC BY 3.0), and the
marimba, vibraphone, harp, upright bass and five hand drums (Versilian Studios, CC0). Only sounds
no song of the web studio plays were given recordings, so every one of its songs sounds the same in
both. `SampleBank` loads what a song plays the first time it plays it. A song waits for its
recordings before it starts; until they are in, the piano is silent, as in the web studio, and
every other recorded sound plays its synthesized recipe.

An instrument plays the recording nearest the note, faster or slower. A drum is tuned and cut
short as the sounds recorded on the phone are. The new recordings are WAV, not MP3: an MP3 starts
with a few milliseconds of silence that each platform's decoder skips differently, and a hit
that lands late on one platform is out of time. Every recording was cut to its attack, brought to
one peak level and checked for its pitch; the library names some instruments an octave lower.
Each set's loudness is matched to the piano's by the level in its file in `audio/samples/`.

### Scheduling

JavaScript timers drift and stall, so they never trigger sounds directly. A timer wakes every
25 ms and schedules every step that falls within the next 120 ms on the audio clock, which is
sample-accurate. A garbage-collection pause shorter than the lookahead is inaudible.

```mermaid
sequenceDiagram
    participant Timer as JS timer, every 25 ms
    participant Schedule as scheduleSteps (domain)
    participant Desk as Mixing desk (native)
    Timer->>Schedule: steps due before now + 120 ms?
    Schedule-->>Timer: steps with exact times, swing applied
    Timer->>Desk: start each sound at its time on the audio clock
    Note over Desk: Sounds play on the audio thread,<br/>whatever the JS thread is doing
```

The decision of what plays when, `scheduleSteps`, is pure domain code with its own tests. The
player only turns its output into nodes.

### Signal path

```mermaid
flowchart LR
    subgraph Strip["Channel strip, one per channel"]
        direction LR
        Src["Drum or instrument"] --> Filter --> Pan --> Duck["Sidechain duck"] --> Vol["Volume"]
    end
    Vol --> Sum["Master sum"]
    Vol -. send .-> Reverb
    Vol -. send .-> Delay["Delay, a dotted eighth"]
    Reverb --> Sum
    Delay --> Sum
    Sum --> Clip["Soft clipper"] --> Out(("Speakers"))
```

The README lists where this differs from the web studio and why.

### Sounds recorded on the phone

A person records sounds in any order, and the app makes beats of them. A take is trimmed to its
hit in `domain/recording/shapeTake.ts`, sorted into the role it sounds like, a low thump, a sharp
crack or a short tick, by `domain/recording/soundRole.ts`, saved as a WAV file in the app's
documents, and named in the song as a drum's recording:

```csharp
var low = song.Drum(Drums.Kick808, "x.......x.x.....");
low.Recording = "low-1";
```

The drum stays in the song as a stand-in. It plays wherever the recording cannot: in a MIDI file,
in the web studio, and on a phone whose recording was deleted. So a song with recordings is still
a whole song everywhere, and a link to the web studio leaves the recordings out, as they never
leave the phone. The player plays a recording through the drum's channel, with its pitch as the
playback rate and its decay cutting it short.

Sorting a sound needs no model. Two one-pole filters measure how much of its energy is low and how
much is high, and the envelope says how long it rings: mostly low is a thump, high and short is a
tick, and anything else a crack. It is rough, so a take sorted wrongly can be moved by hand. A
role with no take plays its drum, so one sound is already enough for a beat.

### Songs made of the recorded sounds

`domain/beatmaker/` makes the beats, and each is a whole song by the composer (see below). A beat
is a recipe, a genre and a seed, so the same recipe makes the same beat, and a beat can be kept as
two values and tested. `planBeat` has the composer write the recipe's song, finds its hook, and
picks a tuning for each sound from the genre family's ranges. `beatSong` puts the recordings into
the song: the low plays the kick, the snap the snare and the tick the hat, and a drum with no
recording keeps the genre's sound. The screen loops the hook, where the person hears their sounds
at once, or plays the whole song; either opens in the studio like any other song.

A beat of a genre and a seed is the same song as a built-in song of that genre and seed, so every
composed song in the list could be played with the person's sounds.

What the person thinks of the beats is a small JSON file in the app's documents
(`storage/beatTasteFile.ts`): the recipes they liked, and the beats they turned down or heard of
late, each kept by its genre and what the recordings play in its hook. `nextRecipe` picks a
genre by that taste, favouring the genres liked, and a little the others of their family, and
turning from the ones skipped without ever ruling one out, and tries seeds until the beat is
neither turned down nor just heard. Nothing of it leaves the phone, and the file is read with the
same care as any other saved file: whatever in it is not a taste is left out. The beat maker's
first styles were the genres of the same names, but for dembow, which reggaeton took over, so a
taste saved before the genres still reads.

### A tune hummed or whistled

`domain/melody/` turns a take into notes. `trackPitch` finds the pitch of each 12 ms frame with
YIN, the lag at which the sound best repeats itself, on the take at half its rate, which still
reaches a high whistle and halves the work. `sungNotesOf` cuts the track into notes where the pitch
moves by more than a semitone or stops, and gives each the middle of its pitches, so a slide into a
note does not pull it off. `fitMelody` hears the key the notes sit closest to, moves each note into
it, stretches the rhythm to fill one bar, or both if it is long, and moves the melody by whole
octaves into the lead's range. So a tune sung at any speed loops with the beat. The beat maker
fits it to two bars of the song's lead and hands it to the composer, which plays it in every
chorus in place of the hook and moves the song to the root of its scale that has the tune's
notes, leaving every other choice as the recipe drew it. The sound of the tune is never saved:
only its notes.

### A video for reels

Expo has no video encoder, so the app has its own native module in `modules/beat-video`, with no
library under it: Swift with AVFoundation on iOS, Kotlin with MediaCodec and MediaMuxer on Android.
The module only paints and encodes. What a frame shows is worked out in TypeScript, in
`domain/export/videoScene.ts`, where it is tested: where every square and line of text goes, its
color, and the timing that says which step is lit in a frame. Each platform paints that scene, so
the two cannot drift apart in layout, and neither holds a decision a test cannot reach.

The beat's hook is looped to last at least 15 seconds, rendered to a WAV as the WAV export renders it,
and laid under the frames as AAC in an upright 1080 by 1920 MP4. It is written to the app's cache
and leaves the phone only through the share sheet. On the web and in Expo Go, where the module is
not there, the screen says the build cannot make videos. CI compiles the Kotlin on every pull
request; the Swift is built with the app.

## The composer

104 of the built-in songs are not kept as code. Each is a recipe, a genre and a seed, in
`presets/composedSongs.ts`, and `domain/composer/` writes the song when it is opened, in about
3 ms. The same recipe always writes the same song: every random choice is drawn, in a fixed
order, from `domain/random/seededRandom.ts`, which the beat maker uses too.

A genre is data, in `domain/composer/genres/`: its tempos and swing, its scales, the forms its
songs take, its chord progressions, its drums, and the sounds and rhythms of its bass, chords,
lead, pad and arpeggio. The composer is the part that knows music, and each step is a module
tested on its own:

- **Form** (`form.ts`). A song is an intro, verses, choruses, maybe a pre-chorus and a bridge, and
  an outro, four bars to a section. `fitForm` repeats sections or leaves them out until the song
  lasts 95 to 200 seconds at its tempo. Each family names them its way: a hip-hop chorus is a
  hook, an electronic one a drop.
- **Harmony** (`harmony.ts`). Chords are stacked on the degrees of a seven-note scale, as triads,
  sevenths, ninths or power chords. `voiceChord` picks the inversion that moves the fewest
  semitones from the chord before, pulled a little toward the middle of the register so a long
  song does not drift up or down.
- **Rhythm** (`rhythm.ts`). A Euclidean rhythm spreads a number of hits as evenly as the steps
  allow, which is how a tresillo or a clave is spread.
- **Bass** (`bass.ts`). On the kick or on rhythms of its own, playing roots, octaves, fifths, or a
  walking line that reaches the next chord by a semitone.
- **Melody** (`melody.ts`). A motif repeated as a sentence, a period or a riff, with chord notes
  on the beats, a leap answered by a step back, and the last note on the home note.
- **Drums** (`drums.ts`). Each section has its rules: a build rolls the snare or lifts with fills,
  a chorus crashes in with the clap and the open hat, a bridge drops the kick, and the outro
  thins out and ends on one hit.
- **Mix** (`mix.ts`). Levels, reverb and delay by role, and the chords and bass ducked under the
  kick in the genres that pump.

A composed song is a song like any other once it is written, so the parser checks it and every
test that holds for a song holds for it. The song list shows each one's genre, tempo, key and
sounds; `outlineSong` draws only those, so the list writes no song to show itself. Each composed
song is pinned by a fingerprint of its code in `tests/presets/composedSongs.test.ts`: a change to
the composer that changes a song people know fails there and has to be meant.

## Errors

- **Code the user types** is expected to be wrong often. `parseSongCode` does not throw. It returns
  a result tagged `parsed` or `failed`, and a failure carries the line it is on. The editor shows
  it and keeps the last good song until the code reads again.
- **Code the app writes** must always read. If it does not, that is a bug, and it throws.
- **Device I/O** (files, sharing, audio) is wrapped in `storage/` and `platform/`. A failure there
  shows a notice and leaves the song as it was. A broken saved file never blocks the app from
  starting.
- **Every failure the user can carry on past** goes to `reportProblem` in `platform/`, the only
  place the app writes to the console. Crash reporting, when it comes, is added there.
- **A render crash** reaches Expo Router's `ErrorBoundary`, which offers to try again.

## Types

TypeScript runs with `strict`, `noUncheckedIndexedAccess` and `exactOptionalPropertyTypes`. The
codebase has no `any`, no non-null assertions, no `enum`, no `interface` and no default exports
outside the routes Expo Router requires. ESLint checks each of these with type information, along
with promises nobody handles and switches that miss a case of a union, so they hold without a
reviewer having to spot them. Channel ids and pattern names are branded strings, so
they cannot be swapped, and their only casts sit in the validating constructors in
`domain/song/ids.ts`. Data read from disk arrives as `unknown` and is checked before use.

## Tests

Tests mirror `src/` under `tests/`, one file per module. The split follows the layers:

- `domain/` is tested directly, with plain values in and out. This is most of the suite.
- `audio/` is tested against a recording fake of the audio API that notes every node and every
  scheduled change, so tests assert on what would sound and when.
- `features/` and `app/` are tested with React Native Testing Library, through what the user sees
  and taps, with in-memory stores in place of the file system.

CI fails if coverage of `src/` drops below the thresholds in `package.json`.

## Delivery

```mermaid
flowchart LR
    Dev["Commit"] --> Hook["Git hooks<br/>secretlint, ESLint, Prettier,<br/>commit message"]
    Hook --> PR["Pull request"]
    PR --> CI
    subgraph CI["GitHub Actions, in parallel"]
        direction TB
        S["Typecheck, lint, format,<br/>Expo doctor"]
        T["Tests and coverage gate"]
        B["Android and iOS bundles"]
        M["Commit messages"]
        A["npm audit"]
        D["Dependency review"]
        Q["CodeQL"]
        G["Gitleaks, full history"]
    end
    CI --> Main["main<br/>protected"]
    Main --> SC["OpenSSF Scorecard<br/>weekly"]
    Bot["Dependabot<br/>weekly"] -. action updates .-> PR
```

Every third-party action is pinned to a commit SHA, and Dependabot keeps the pins current. Each
workflow starts with a read-only token, a job asks only for the write access it needs, and no
checkout keeps the token in `.git/config` for later steps to find. npm
packages are not left to Dependabot: Expo SDK packages must move together, so they are upgraded
with `npx expo install --fix` in one reviewed change, and `expo-doctor` in CI fails a pull request
whose packages do not match the SDK.
