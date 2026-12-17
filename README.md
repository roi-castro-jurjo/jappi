# Jappi <sub>ジャッピ</sub>

Learn to read Japanese while you play Nintendo DS games in Japanese.

Jappi runs a DS emulator in your browser. When a line of dialogue shows up, press **T**: the game pauses and Claude reads the screen for you, with furigana, a translation, a word-by-word breakdown, grammar notes and every kanji on screen. Press **T** again and keep playing.

It was built around Pokémon Black and White in kanji mode, but it works with any Japanese DS game.

## Features

- **Screen analysis**: transcription with furigana, natural translation, words with dictionary form, reading and part of speech, grammar explanations and a card for each kanji.
- **Practice mode**: hides translations and readings until you ask for them.
- **Review**: add words and kanji to a deck and review them with spaced repetition. Export the deck to Anki.
- **History**: every analyzed screen is saved with its capture, searchable, and can be reopened at no cost.
- **Kanji stats**: what you have seen and learned, coverage of the JLPT levels and the jōyō list, and sync with your WaniKani progress.
- **Voice**: Japanese pronunciation with VOICEVOX (optional).
- **Save states**: 5 slots per game, with thumbnails.
- **Customization**: light and dark mode, several color palettes inspired by the Gen 4 games, or your own.
- **Languages**: the interface and the explanations are available in Spanish, English, Galician, Basque and Catalan.
- **Tutorial**: a guided tour on first launch, available again from Controls.

## Requirements

- [Node.js](https://nodejs.org/) 22.9 or later.
- An [Anthropic API key](https://console.anthropic.com/).
- Your own DS game dumps (`.nds`, `.zip` or `.7z`). Jappi does not include or download any games.
- Optional: [VOICEVOX](https://voicevox.hiroshiba.jp/) for pronunciation audio.

## Getting started

```bash
git clone <this repository>
cd jappi
npm install
npm run dev
```

Then open http://localhost:5173.

1. **Add your games**: copy them into the `roms/` folder at the root of the project. The library in the app can open that folder for you.
2. **Add your API key**: open **Settings (⚙)** and paste it under *Analysis with Claude*. It is saved to `server/.env`. You can also create that file yourself from `server/.env.example`.
3. **Play**: pick a game in the library and press **T** whenever there is text on screen.

The first `npm run dev` downloads EmulatorJS and the DS cores into `web/public/emulatorjs`, so it needs an internet connection.

## Configuration

Everything can be changed from **Settings** in the app. The server keeps it in `server/.env`:

| Variable | Default | Description |
|---|---|---|
| `ANTHROPIC_API_KEY` | | Your Anthropic API key. |
| `JAPPI_MODEL` | `claude-haiku-5-5` | Model used for analysis: `claude-haiku-5-5`, `claude-sonnet-5-5` or `claude-opus-5-5`. |
| `JAPPI_EFFORT` | `low` | Reasoning effort: `low`, `medium` or `high`. |
| `PORT` | `8787` | Port of the local server. |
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
> Jappi has only been tested on Windows. On macOS and Linux it looks for the engine in the usual install locations, but this has not been tested and may not work. If voice stays disabled, either open VOICEVOX before running `npm run dev` (Jappi uses an engine that is already running) or set `VOICEVOX_ENGINE_PATH` in `server/.env` to the engine's `vv-engine/run` executable.

The rest of the app does not depend on the operating system.

## Privacy

- The server only listens on `127.0.0.1`, so it is not reachable from other devices.
- Your Anthropic API key stays in `server/.env`, which is ignored by git. Screens are sent to the Anthropic API only when you press **T**.
- Your WaniKani token is stored in the browser and is only sent to the WaniKani API.
- Progress, deck, history and save states live in your browser (IndexedDB). Analyzed screens are also kept in `server/captures/` for the model comparison script.
- Resetting progress from **Settings › Danger zone** only clears local data. It never touches your WaniKani account.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Starts the web app and the server. |
| `npm run build` | Builds the web app. |
| `npm run typecheck` | Type-checks the server and builds the web app. |
| `npm run lint` | Lints the web app. |
| `npm run compare-models -w server [models…]` | Analyzes the screens in `server/captures/` with several models and writes a cost and quality report. |
| `npm run generate-jlpt-levels -w web` | Regenerates the JLPT and jōyō kanji lists from kanji-data. |

## Project structure

```
jappi/
├── roms/          Your games (ignored by git)
├── server/        Local API: Claude analysis, VOICEVOX, settings and ROM folder (Hono)
│   └── captures/  Analyzed screens (ignored by git)
└── web/           Browser app: emulator, panels and study tools (React + Vite)
    └── src/i18n/  Translations, one folder per language
```

## Credits

- [EmulatorJS](https://github.com/EmulatorJS/EmulatorJS) (GPL-3.0) with the [melonDS](https://melonds.kuribo64.net/) and [DeSmuME](https://desmume.org/) cores. They are downloaded at build time and are not part of this repository.
- [kanji-data](https://github.com/davidluzgouveia/kanji-data) by David Gouveia (MIT), for the JLPT levels and the jōyō list.
- [VOICEVOX](https://voicevox.hiroshiba.jp/) for speech synthesis. Each voice has its own terms of use; if you publish audio made with it, credit it as `VOICEVOX:<character name>`.
- [Claude](https://www.anthropic.com/claude) by Anthropic for screen analysis.
- [WaniKani API](https://docs.api.wanikani.com/) for progress sync.
- [DotGothic16](https://fonts.google.com/specimen/DotGothic16) (SIL Open Font License) via Fontsource.

Jappi is a personal learning project. It is not affiliated with Nintendo, Game Freak, The Pokémon Company, Anthropic or WaniKani, and it does not include any games or copyrighted game assets.
