# Store review

What App Review and Google Play review check, how this app meets each rule, and what still has to
be done by hand in App Store Connect and the Play Console. Checked against the rules as they stood
on 18 December 2026; the stores change them a few times a year, so read the sources at the end
before a release.

Most of it is held by tests, so a change that would get the app sent back fails in CI first:

- [tests/store/storeReview.test.ts](../tests/store/storeReview.test.ts): export compliance, the
  privacy manifest, the microphone purpose string, background audio and the Android permissions.
- [tests/store/storeListing.test.ts](../tests/store/storeListing.test.ts): each store's length
  limits, the links, the numbers the text promises, and no other platform, product, price or
  ranking in the text.

## Before every upload

- [ ] `npm run typecheck`, `npm run lint`, `npm run format:check` and `npm test` pass.
- [ ] The version in `app.json` is raised, and the build number is higher than the last upload.
- [ ] iOS is built with Xcode 26 or later and the iOS 26 SDK, which App Store Connect has required
      since 28 April 2026.
- [ ] Android targets API level 36, which Google Play has required of new apps and updates since
      31 August 2026. React Native sets it; check `targetSdkVersion` in the built bundle.
- [ ] The Android bundle supports 16 KB memory pages. The audio library builds its own code for
      them, but downloads FFmpeg at build time, so check the bundle: App bundle explorer in the
      Play Console shows it, or run `zipalign -c -P 16 -v 4` on an APK made from the bundle.
- [ ] A release build, not a development one, is tried on a phone and on an iPad. It records,
      makes a beat, shares a video, a WAV and a MIDI file, and works in flight mode. No developer
      menu or Tools button appears.
- [ ] The Notes for Review below describe every new feature by name.

## App Store

| Guideline                      | What it asks                                                            | How the app meets it                                                                                                                                                                                                                      |
| ------------------------------ | ----------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2.1 App completeness           | A finished app, working links, no placeholders; a demo login if needed. | No login. Every link opens a live page: the web studio, GitHub, the privacy policy and the licenses.                                                                                                                                      |
| 2.3.1(a) Notes for Review      | Every new feature described specifically; generic notes are rejected.   | The notes below, updated with each release.                                                                                                                                                                                               |
| 2.3.3 Screenshots              | The app in use, not the title, a login or the splash screen.            | Screenshots of the studio, a song with your sounds and the video, not only the first screen.                                                                                                                                              |
| 2.3.7 Metadata                 | Name up to 30 characters; no trademarks, other apps or prices.          | Held by the listing test. Python, Java, JavaScript and the other languages are named because the app writes code in them.                                                                                                                 |
| 2.3.8 Age-appropriate metadata | Icon and screenshots fit 4+; "For Kids" is reserved.                    | Nothing in the listing is for a rating above 4+, and it never says "for kids".                                                                                                                                                            |
| 2.3.10 Other platforms         | No other platform or store named in the app or its metadata.            | Held by the listing test. The video is "for your short-video apps", not for a named one.                                                                                                                                                  |
| 2.4.1 iPad                     | iPhone apps should run on iPad.                                         | `supportsTablet` is on, so iPad screenshots are required and review may test on an iPad. The start, songs, record, beat maker and About screens keep to a readable column on wide screens; the release check tries the studio on an iPad. |
| 2.5.2 Self-contained           | No code downloaded or executed that changes the app.                    | The code is a music notation the app parses into a song. It is never compiled, run or downloaded. A SoundFont brought in is read as recordings and settings, never run. Said in the notes.                                                |
| 2.5.14 Recording               | Consent, and a clear sign while recording.                              | The system asks first. While recording, the record button turns into STOP and the screen says "Listening. Make the sound now."; iOS shows its microphone dot too.                                                                         |
| 2.5.19 Hidden features         | Nothing hidden, dormant or undocumented.                                | None. Development tools are only in development builds.                                                                                                                                                                                   |
| 4.2 Minimum functionality      | More than a repackaged website.                                         | A native studio: sequencer, piano roll, mixer, recording, the beat maker and the video export.                                                                                                                                            |
| 4.3(b) Spam                    | Not one more of what is widely available.                               | Beats from your own sounds and every beat as code in six languages are what it adds. Said in the notes.                                                                                                                                   |
| 5.1.1(i) Privacy policy        | A link in App Store Connect and inside the app.                         | [PRIVACY.md](../PRIVACY.md), linked from the listing and from About → Your privacy. Both read `PRIVACY_POLICY_URL`.                                                                                                                       |
| 5.1.1(ii) Purpose strings      | Say clearly and completely how the data is used.                        | The microphone string names the knock, the clap and the hummed tune, why, and that the sounds stay on the phone.                                                                                                                          |
| 5.1.1(iii) Data minimisation   | Ask only for what the core needs; use the share sheet.                  | The microphone only. Files leave the app through the share sheet and come in through the system's file picker, so there is no photo library or storage permission.                                                                        |
| 5.1.1(v) Accounts              | No login unless accounts are the point.                                 | No accounts, so no account deletion is needed either.                                                                                                                                                                                     |
| 5.1.2 Tracking                 | No tracking without consent.                                            | None. The privacy manifest in `app.json` declares no tracking and no data collected.                                                                                                                                                      |
| 5.2.1 Intellectual property    | No other company's trademarks without permission.                       | None on the start screens or in the listing. The coach's MIDI help names the music software a MIDI file opens in, to say it works with them. The third-party sounds are credited in About.                                                |
| 5.6.1 Ratings                  | Only the system prompt asks for a rating.                               | The app never asks.                                                                                                                                                                                                                       |

### By hand in App Store Connect

- [ ] **Languages:** the listing is in English, Spanish (`es-ES`, `es-MX`) and German (`de-DE`).
      App Store Connect offers no Bulgarian, so the app speaks it but its listing there does not.
      Screenshots are in each of those languages, made by `npm run store:screens` and
      `npm run store:frames` into `fastlane/screenshots`.
- [ ] **App Privacy:** "Data Not Collected". The recordings never leave the phone unless the person
      shares them, which Apple does not count as collecting.
- [ ] **Age rating:** answer "None" or "No" to every question. The app opens links in the browser,
      which is not unrestricted web access inside the app. The result should be 4+.
- [ ] **Content rights:** yes, the app has third-party content, and yes, it has the rights: the
      sounds are under CC BY 3.0 and CC0, and credited in About.
- [ ] **Export compliance:** answered by `ITSAppUsesNonExemptEncryption = false`; App Store Connect
      no longer asks for each build.
- [ ] **Categories:** Music, then Education. Not the Kids category.
- [ ] **Screenshots:** the iPhone ones are framed at 1320 × 2868 from the largest iPhone simulator
      by `npm run store:screens` and `npm run store:frames`. The iPad ones still come from the
      iPad Pro 13-inch simulator by hand, which gives 2064 × 2752.
- [ ] **Accessibility Nutrition Labels** are optional. Declare a feature only once the common tasks
      have been tried with it, for example VoiceOver, Larger Text, Dark Interface and Reduced Motion.
- [ ] **App Review Information:** no sign-in, the contact details, and the notes below.

### Notes for Review

> PetarByte Beats is a music studio where every beat is also code. There is no account or login,
> and everything works offline.
>
> To try it:
>
> 1. On the first screen, tap Begin, then choose "Music, with the code beside it".
> 2. Tap New beat and tap steps on the grid. The line of code under the grid changes as you tap.
>    Tap it to open the code, change an x to a . and the beat changes.
> 3. Tap Songs, play a song from a shelf such as Hip hop, then tap "Make it with my sounds".
> 4. The app asks for the microphone, then records a knock, a clap and a tick. It writes a whole
>    song around them. Share makes a video, a WAV or a MIDI file through the share sheet.
>
> About the code (guideline 2.5.2): the code is a small music notation, written in the syntax of
> C#, JavaScript, TypeScript, Python, Java or C++. The app reads it with its own parser into a
> song: tempo, drums and notes. It never compiles, downloads or runs code, and the notation cannot
> change what the app does.
>
> Microphone: used only on the record screen, while the person records. The sounds are saved in
> the app's own container; of a hummed tune only the notes are kept. Nothing is uploaded.
>
> The app collects no data and has no ads, analytics, tracking or in-app purchases. The
> third-party sounds and their licenses are credited under About and credits.

## Google Play

| Policy               | What it asks                                                                | How the app meets it                                                                                                                    |
| -------------------- | --------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Target API level     | API 36 for new apps and updates.                                            | React Native's default is 36.                                                                                                           |
| 16 KB memory pages   | Native code built for 16 KB pages.                                          | Checked before every upload, above.                                                                                                     |
| Metadata             | Title up to 30; no emoji, capitals, rankings, prices or other apps' names.  | Held by the listing test. The short description is 63 characters.                                                                       |
| User Data            | A privacy policy in the Play Console and inside the app, even with no data. | The same policy as on the App Store, linked from About.                                                                                 |
| Permissions          | Only what the app needs, asked for at runtime.                              | RECORD_AUDIO only, asked for when recording starts. Storage and drawing over other apps are blocked in `app.json`.                      |
| Prominent disclosure | Needed when data is used in ways a person would not expect.                 | Not needed: recording is what the person asked for, and the record screen says before the first take that the sounds stay on the phone. |
| Families             | Apps aimed at children under 13 follow the Families policy.                 | The target audience is 13 and over, which keeps the app outside it. Choosing younger ages later means meeting that policy first.        |

### By hand in the Play Console

- [ ] **Data safety:** no data collected, no data shared. Audio processed only on the phone is not
      collected, and a file shared by the person through the share sheet is not shared by the app.
      The form must still be filled in, with the privacy policy link.
- [ ] **Content rating:** the IARC questionnaire, answering no to everything. Expect Everyone and
      PEGI 3.
- [ ] **Target audience:** 13–15, 16–17 and 18 and over.
- [ ] **Ads:** no ads. **App access:** everything is available without signing in.
- [ ] **Store listing graphics:** a 512 × 512 icon, a 1024 × 500 feature graphic with no "free",
      "new" or "best" in it, and at least four phone screenshots of 1080 px or more, which the
      recommendations ask for. The feature graphic is in
      `fastlane/metadata/android/en-US/images`, drawn by `npm run store:art`.
- [ ] **Promo video:** make it with `npm run store:capture` and `npm run store:video`, upload
      `store/out/promo.mp4` to YouTube as public or unlisted, with ads and monetization off, no
      age restriction and embedding allowed, and paste the address of that one video: no
      playlist, no timecode. Keep the address in `fastlane/metadata/android/en-US/video.txt`.
- [ ] **Closed test:** a personal developer account made after 13 November 2023 needs a closed test
      with at least 12 testers opted in for 14 days in a row before it can apply for production.
- [ ] **Identity:** the developer account's identity is verified.
- [ ] **Languages:** the listing is in English, Bulgarian (`bg`), Spanish (`es-ES`, `es-419`) and
      German (`de-DE`). The six phone screenshots are in each language, 1080 × 1920, in
      `images/phoneScreenshots` beside each listing. The feature graphic is English, which Play
      shows in every language that has none of its own.

## Sources

- [App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/), last updated
  16 October 2026
- [Apple: SDK minimum requirements](https://developer.apple.com/news/upcoming-requirements/?id=04282026a)
- [Apple: age ratings](https://developer.apple.com/news/?id=ks775ehf)
- [Google Play: metadata policy](https://support.google.com/googleplay/android-developer/answer/9898842)
- [Google Play: Data safety](https://support.google.com/googleplay/android-developer/answer/10787469)
- [Google Play: User Data policy](https://support.google.com/googleplay/android-developer/answer/10144311)
- [Google Play: target API level](https://developer.android.com/google/play/requirements/target-sdk)
- [Google Play: preview assets, the feature graphic and promo video](https://support.google.com/googleplay/android-developer/answer/9866151)
- [Google Play: testing for new personal accounts](https://support.google.com/googleplay/android-developer/answer/14151465)
