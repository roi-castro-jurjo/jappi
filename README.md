# Jappi <sub>ジャッピ</sub>

Learn to read Japanese while you play Nintendo DS games in Japanese.

Jappi runs a DS emulator in your browser. When a line of dialogue shows up, press **T**: the game pauses and Claude reads the screen for you, with furigana, a translation, a word-by-word breakdown, grammar notes and every kanji on screen. Press **T** again and keep playing.

It was built around Pokémon Black and White in kanji mode, but it works with any Japanese DS game.

## Features

- **Screen analysis**: transcription with furigana, natural translation, words with dictionary form, reading and part of speech, grammar explanations and a card for each kanji.
- **Practice mode**: hides translations and readings until you ask for them.
- **Offline dictionary**: click any kanji or the 📖 next to a word to see its JMdict or KANJIDIC entry instantly and for free, with a link to Jisho.org for more.
- **Review**: add words and kanji to a deck and review them with spaced repetition. Export the deck to Anki.
- **History**: every analyzed screen is saved with its capture, searchable, and can be reopened at no cost.
- **Kanji stats**: what you have seen and learned, coverage of the JLPT levels and the jōyō list, and sync with your WaniKani progress.
- **Voice**: Japanese pronunciation with VOICEVOX (optional).
- **Game library**: icons and Japanese titles read from each ROM, nicknames, tags with colors, descriptions, favorites pinned to the top, filters by several tags, playtime, study stats per game and a **Continue** button that picks up from your latest save.
- **Save states**: 5 slots per game, with thumbnails.
- **Save backups**: in-game saves and save states are copied to a `saves` folder beside your games, so they survive a reinstall and are shared between the desktop app and the browser.
- **Fullscreen**: an immersive mode with a floating analysis window, and hotkeys for pause, save states and fast-forward.
- **Spending**: what each analysis cost, with totals per model and per game and a CSV export.
- **Customization**: light and dark mode, several color palettes inspired by the Gen 4 games or your own, and pixel-art window frames.
- **Languages**: the interface and the explanations are available in Spanish, English, Galician, Basque and Catalan.
- **Tutorial**: a guided tour on first launch, available again from Controls.

## Requirements

- An [Anthropic API key](https://console.anthropic.com/).
- Your own DS game dumps (`.nds`, `.zip` or `.7z`). Jappi does not include or download any games.
- Optional: [VOICEVOX](https://voicevox.hiroshiba.jp/) for pronunciation audio.

## Desktop app

Jappi runs as a desktop app on Windows, macOS and Linux, in its own window.

1. **Install it**: run `Jappi Setup <version>.exe` on Windows, open `Jappi-<version>.dmg` on macOS or run `Jappi-<version>.AppImage` on Linux. See [Building the installers](#building-the-installers) to create them.
2. **Add your games**: copy them into `Documents/Jappi/roms`. The library in the app can open that folder for you.
3. **Add your API key**: open **Settings (⚙)** and paste it under *Analysis with Claude*.
4. **Play**: pick a game in the library and press **T** whenever there is text on screen.

Your library catalog (`jappi-library.json`) and the `saves` folder live next to your games in `Documents/Jappi/roms`, so copying that folder backs up everything about your games. Settings and analyzed screens are stored in the app's data folder: `%APPDATA%\Jappi` on Windows, `~/Library/Application Support/Jappi` on macOS and `~/.config/Jappi` on Linux.

> [!NOTE]
> The installers are not code-signed. Windows SmartScreen will warn you the first time: choose *More info › Run anyway*. On macOS, open the app with right-click › *Open* the first time.

## Running from source

Requires [Node.js](https://nodejs.org/) 22.9 or later.

```bash
git clone https://github.com/roi-castro-jurjo/jappi.git
cd jappi
npm install
npm run desktop
```

`npm run desktop` builds the web app and opens it in the desktop window. For development, `npm run dev` starts the web app with hot reload at http://localhost:5173 instead.

When running from source, games go in the `roms/` folder at the root of the project and settings are saved to `server/.env` (you can create it from `server/.env.example`). The first run downloads EmulatorJS and the DS cores into `web/public/emulatorjs` and the dictionaries into `server/dictionary`, so it needs an internet connection.

## Building the installers

```bash
npm run dist:win     # Windows installer (NSIS)
npm run dist:mac     # macOS disk image
npm run dist:linux   # Linux AppImage
```

The installers are written to the `release/` folder at the root of the project. Each one has to be built on its own operating system: the macOS image needs a Mac, and the AppImage needs Linux (WSL works).

## Configuration

Everything can be changed from **Settings** in the app. It is saved to `settings.env` in the app's data folder, or to `server/.env` when running from source:

| Variable | Default | Description |
|---|---|---|
| `ANTHROPIC_API_KEY` | | Your Anthropic API key. |
| `JAPPI_MODEL` | `claude-haiku-5-5` | Model used for analysis: `claude-haiku-5-5`, `claude-sonnet-5-5` or `claude-opus-5-5`. |
| `JAPPI_EFFORT` | `low` | Reasoning effort: `low`, `medium` or `high`. |
| `PORT` | `8787` | Port of the local server when running `npm run dev`. |
| `VOICEVOX_URL` | `http://127.0.0.1:50021` | Address of the VOICEVOX engine. |
| `VOICEVOX_SPEAKER` | `2` | VOICEVOX voice. |
| `VOICEVOX_ENGINE_PATH` | | Path to the VOICEVOX engine executable, if Jappi cannot find it. |

Each analysis shows its model, time and cost at the bottom. Haiku is the cheapest and is usually enough; analyzing the same screen twice reuses the previous result for free.

## Voice (VOICEVOX)

When VOICEVOX is installed, the server starts its engine on its own and the 🔊 buttons appear next to words and cards.

On Windows, install it with:

```bash
winget install HiroshibaKazuyuki.VOICEVOX.CPU
```

On macOS and Linux, download it from [voicevox.hiroshiba.jp](https://voicevox.hiroshiba.jp/).

> [!WARNING]
> Jappi, its desktop app and its voice support have only been tested on Windows. On macOS and Linux it looks for the engine in the usual install locations, but this has not been tested and may not work. If voice stays disabled, either open VOICEVOX before starting Jappi (Jappi uses an engine that is already running) or set `VOICEVOX_ENGINE_PATH` in the settings file to the engine's `vv-engine/run` executable.

The rest of the app does not depend on the operating system.

## Privacy

- The server only listens on `127.0.0.1`, so it is not reachable from other devices.
- Your Anthropic API key stays in the settings file on your computer. Screens are sent to the Anthropic API only when you press **T**.
- Your WaniKani token is stored by the app and is only sent to the WaniKani API.
- Progress, deck, history and save states are stored by the app (IndexedDB). Analyzed screens are also kept in a `captures` folder, for the model comparison script.
- Resetting progress from **Settings › Danger zone** only clears local data. It never touches your WaniKani account.

## Scripts

| Command | What it does |
|---|---|
| `npm run desktop` | Builds the web app and opens the desktop app. |
| `npm run dev` | Starts the web app with hot reload and the server, for development. |
| `npm run dist:win`, `dist:mac`, `dist:linux` | Builds the installer for that operating system. |
| `npm run build` | Builds the web app. |
| `npm run typecheck` | Type-checks the server and builds the web app. |
| `npm run lint` | Lints the web app. |
| `npm run compare-models -w server [models…]` | Analyzes the screens in `server/captures/` with several models and writes a cost and quality report. |
| `npm run generate-jlpt-levels -w web` | Regenerates the JLPT and jōyō kanji lists from kanji-data. |

## Project structure

```
jappi/
├── desktop/       Electron app: window, packaging and icon
├── roms/          Your games when running from source (ignored by git)
├── server/        Local API: Claude analysis, VOICEVOX, settings and ROM folder (Hono)
│   └── captures/  Analyzed screens (ignored by git)
└── web/           Browser app: emulator, panels and study tools (React + Vite)
    └── src/i18n/  Translations, one folder per language
```

## Credits

- [Electron](https://www.electronjs.org/) and [electron-builder](https://www.electron.build/) for the desktop app.
- [EmulatorJS](https://github.com/EmulatorJS/EmulatorJS) (GPL-3.0) with the [melonDS](https://melonds.kuribo64.net/) and [DeSmuME](https://desmume.org/) cores. They are downloaded at build time and are not part of this repository.
- [JMdict](https://www.edrdg.org/wiki/index.php/JMdict-EDICT_Dictionary_Project) and [KANJIDIC2](https://www.edrdg.org/wiki/index.php/KANJIDIC_Project) by the [Electronic Dictionary Research and Development Group](https://www.edrdg.org/), used under the [CC BY-SA 4.0 license](https://www.edrdg.org/edrdg/licence.html), in the JSON format of [jmdict-simplified](https://github.com/scriptin/jmdict-simplified). They are downloaded at build time and are not part of this repository.
- [kanji-data](https://github.com/davidluzgouveia/kanji-data) by David Gouveia (MIT), for the JLPT levels and the jōyō list.
- [VOICEVOX](https://voicevox.hiroshiba.jp/) for speech synthesis. Each voice has its own terms of use; if you publish audio made with it, credit it as `VOICEVOX:<character name>`.
- [Claude](https://www.anthropic.com/claude) by Anthropic for screen analysis.
- [WaniKani API](https://docs.api.wanikani.com/) for progress sync.
- [DotGothic16](https://fonts.google.com/specimen/DotGothic16) (SIL Open Font License) via Fontsource.

Jappi is a personal learning project. It is not affiliated with Nintendo, Game Freak, The Pokémon Company, Anthropic or WaniKani, and it does not include any games or copyrighted game assets.
