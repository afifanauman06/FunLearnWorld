# Tiny Fun World – Play, Explore & Discover (HunarWinds) · Ages 3–7

A 3D cartoon toy world for little children. Pip, an original HunarWinds bunny, lives in a
round magical house. Spin the house, tap a coloured door, and a mini-game opens.

The game itself is one offline web bundle in `assets/game/` (three.js r128, real 3D).
The same files are the playable browser version. This Flutter app is a thin Android shell
around it, so there is one codebase for web and Android.

## Why a WebView shell and not Flame

Flame is a 2D engine. The brief asks for real 3D (a spinning house, 3D animals, cards that
flip, a shape-sorter box, a xylophone, a turntable to paint on). three.js running in the
system WebView gives that on every Android phone and tablet with WebGL, fully offline.
Flutter still owns the app: launch, full screen, back button, text-to-speech, lifecycle,
and (next step) Google Play Billing for the one-time unlock.

## The 10 mini-games

| Door | Game | What the child does | Learns |
| --- | --- | --- | --- |
| Red | Balloon Pop | Tap floating 3D balloons | Colours, counting, number order |
| Orange | Animal Sounds | Hear a real animal recording, tap the animal that makes it (8 animals, big hear-again button) | Animals, listening |
| Blue | Car Racing | Tap left/right to steer Pip's car and collect stars | Counting, steering |
| Purple | Memory Match | Flip 3D cards to find pairs | Memory |
| Green | Shape Builder | Drag shapes into a shape-sorter box | Shapes, problem-solving |
| Green | Garden Grow | Plant seeds, water them twice (sprout, then a smiling flower), tap flowers to make them sing, say hello to a visiting ladybug, flower-song finale. Steps: any pot, then the seed colour Pip asks for, then colour + pot number | Colours, numbers, how plants grow |
| Teal | Puzzle Room | Drag picture tiles into the frame | Spatial thinking |
| Violet | Music Magic | Xylophone: listen to Pip, then copy the tune | Patterns, memory |
| Yellow | Magic Coloring | Pick a paint, tap parts of a 3D car, house, fish or rocket | Colours, creativity |
| Blue | Fishing Pond | Catch swimming fish. Steps: any fish, then the colour Pip asks for, then numbers 1 to 6 in order | Colours, counting, numbers |

Difficulty grows with practice, per game, with no age setting and no ages shown to the child:
every game starts easy (two or three choices, short rounds). After 6 wins of that game it adds
colour and counting goals, and after 12 wins number order, longer tunes, 3×3 puzzles and
colour+number clues. The reward screen shows "Next level!" and Pip cheers when a game steps up.

Rewards: 3 stars per finished game, a new sticker every game (24), a surprise gift box
every 2 games (10 toys), 18 outfits for Pip (hats, tiara, hero mask, headphones, unicorn horn, space helmet and more) unlocked by stars, 5 rooms unlocked at
30 / 45 / 60 / 75 / 90 stars, so they are earned by playing again and again (or all at once
from the parent area). Children never lose stars.

Parent area (behind a multiplication check): music volume, sound effects, voice,
Day / Night / Auto look, play-time limit (10 / 20 / 30 min, then a break screen),
open all rooms, reset progress, and a plain-language privacy note.

## Child safety and Google Play Families policy

- No ads, no analytics, no accounts, no chat, no links out.
- **No INTERNET permission.** The game loads only from the app's own assets; the WebView
  is blocked from navigating anywhere except `file:` URLs.
- `AD_ID` is removed in `android/app/src/main/AndroidManifest.xml` (`tools:node="remove"`).
- Progress is saved only on the device (WebView localStorage).
- Data safety form: "No data collected, no data shared".
- Original art and sound: every model, icon and sound effect is made in code (three.js shapes,
  canvas drawings, Web Audio synthesis). Pip's voice clips were generated with the open-source
  Kokoro TTS model (Apache-2.0, which allows commercial use; voice af_heart, pitched up). Font: Baloo 2 (SIL Open Font License, bundled).
  Animal sounds are real recordings released as CC0 (public domain) on freesound.org: cow #546479,
  pig #233177, sheep #677221, duck #719115, cat #110011, dog #495658, frog #643666, lion #795986
  (trimmed and level-matched, embedded in js/animals-real.js). CC0 needs no credit, but they are listed here.

## Run it

Requires Flutter (stable) and Android Studio with an Android SDK.

```bash
flutter pub get
flutter test                 # checks the offline bundle and the manifest rules
flutter run                  # on a phone, tablet or emulator
flutter build appbundle --release   # after setting up signing
```

To update the game after editing the web version, copy the web bundle into
`assets/game/` (index.html, js/, fonts/).

The browser test in `tools/play.js` plays all 10 games automatically with real taps and
drags in headless Chrome (`npm i puppeteer-core`, serve `assets/game` on port 8765, then
`node tools/play.js 1280 800 light 1`).

## Not done yet

- **Google Play Billing** for the one-time unlock: the parent area mentions it, but the
  purchase flow is not wired. Add `in_app_purchase`, gate it behind the same parent check,
  and decide which rooms are free.
- **More languages**: Pip's 449 lines are recorded in English (a cheerful young girl's voice,
  in `assets/game/js/voice.js`). Other languages still need recording; any line without a
  clip falls back to the phone's text-to-speech.
- **Signing and store listing**: release keystore, screenshots, feature graphic.
- **APK**: this workspace has no Flutter or Android SDK, so the app has not been compiled.
  The shell is small (one Dart file) but needs a first `flutter run` on a real device,
  in particular to confirm WebGL performance on low-end phones.

## Build the APK on GitHub (no Flutter needed on your computer)
1. Create a new GitHub repository and upload the files (either the whole `tiny-fun-world` folder,
   or just the contents of `android-app`). Keep the hidden `.github` folder: it holds the build
   recipe (`.github/workflows/build-apk.yml`).
2. Open the repository's **Actions** tab. The "Build Android APK" run starts by itself after
   each upload (or press "Run workflow").
3. When it turns green, open the run and download **tiny-fun-world-apk** under Artifacts.
   Unzip it, copy `app-release.apk` to an Android phone and open it to install
   (allow "install unknown apps" when the phone asks).
4. For Google Play, use the **tiny-fun-world-aab** artifact. Before uploading to Play, sign it with
   your own upload key (the build uses Flutter's debug key, which is fine for testing on phones
   but not accepted by Play).
