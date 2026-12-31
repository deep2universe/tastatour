# TASTATOUR

[Auf Deutsch lesen](README.md)

[![TASTATOUR start page: a meadow with fluffy animals on the left, a black hole on the right](assets/bilder/vorschau.jpg)](https://deep2universe.github.io/tastatour/)

TASTATOUR teaches touch typing. Children type their way across a meadow full of fluffy animals. Adults travel the galaxy and run into a planning office. The game runs in your browser, and all you need is a keyboard. The game and its voices are in German, and lessons follow the German keyboard layout.

**Play: <https://deep2universe.github.io/tastatour/>**

> **Audio was generated with AI.** This applies to all 1,052 voice recordings in the game (77 minutes, 57 MB), the 30 suggestions in the audio explorer, and the voices in the guided tour.

## ⚠️ Photosensitive epilepsy warning

**Some parts of the game show rapid flashes, color changes and moving patterns. They can trigger seizures in people with photosensitive epilepsy, even in people who have never had a seizure before.**

| Where in the game | What happens | Measured flashes per second |
|---|---|---|
| Unwahrscheinlichkeitsflug (tunnel flight) | Glowing rings rush past and fill the screen | up to 12.5 |
| Tastentakt (rhythm game) | A bright grid moves quickly across the screen | up to 7 |
| End of lessons and games | Dense confetti, bouncing animals | up to 7 |
| Überraschungsei (surprise egg) | One bright full-screen flash, then confetti | up to 6 |
| Wolkenhüpfer, Wortgarten, Dichterduell, Abenteuer | Quick scene changes and confetti | up to 5 |
| Games with lives | The screen briefly turns red when you lose a life | single flashes |

The [WCAG 2.3.1](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html) guideline treats more than three flashes per second over a larger area as risky. These figures come from our own approximate measurement and are not a certified safety test. Other parts of the game may also affect sensitive people.

- If you or anyone in your family has epilepsy or has ever had a seizure, ask a doctor before playing.
- **Stop immediately and seek medical advice** if you notice dizziness, altered vision, twitching eyes or muscles, confusion, loss of awareness or convulsions. Parents should watch for these signs in children.
- Play in a well-lit room, keep your distance from the screen, take breaks, and don't play when you are tired.
- `Esc` pauses any running game at once. The setting "Wenig Bewegung" (less motion) turns off screen shake but not the flashes.

The game shows this warning once, when someone creates their profile. It stays available under "Einstellungen" (settings), "Profil" (profile). The two most intense games carry a warning sign in the game menu.

## The three pages

| Page | What you do there |
|---|---|
| [Game](https://deep2universe.github.io/tastatour/) | Learn to type, with lessons, games and statistics |
| [Audio explorer](https://deep2universe.github.io/tastatour/audio-explorer/) | Listen to, search, check and report every text in the game |
| [Desktop and web](https://deep2universe.github.io/tastatour/vergleich/) | Compare 28 scenes from the desktop and web versions with a slider, a difference view and measurements |

An 80-second narrated tour introduces everything. It starts on your first visit to the audio explorer, can be skipped, and is always available from "Rundgang ansehen" (watch the tour).

## Reporting a text

The audio explorer is a development tool. To make sure a report reaches the right line:

1. Find the text and listen to it.
2. Tick "Entfernen" (remove) or write a note, for example a better wording.
3. Click "Exportieren" (export) in the bottom right corner.
4. Save the file, or choose "Bei GitHub melden" (report on GitHub) to open a prefilled issue in this repository.

Whatever you mark stays in your browser until you share it yourself.

## Trying it locally

The site needs a small web server. Opening `index.html` with a double click is not enough. With Python 3:

```bash
./starten.sh        # Linux and macOS
starten.bat         # Windows
```

Then open <http://localhost:8000>.

## How the game starts quickly

- The browser first loads about 1.4 MB: program, shaders, fonts and texts. Then you can play.
- Voice recordings follow one by one. The game knows which sentences may come next and loads them ahead of time.
- When nothing is urgent, it loads the remaining recordings in the background. You can turn this off on the start page.
- A voice starts only once its file has fully arrived, and the subtitle waits with it.
- Recordings that have been loaded stay stored in your browser.

## Requirements

A current browser with WebGL 2 and WebAssembly, a keyboard with a German layout and preferably a dedicated graphics card. On slower devices the game lowers its image quality on its own. Your progress is kept in the browser's storage and is not sent anywhere.

## Where things are

| Location | Contents |
|---|---|
| `index.html`, `spiel/` | Start page and game (WebAssembly, data, loading logic) |
| `audio/` | Voice recordings as MP3, suggestions in `audio/neu/` |
| `audio-explorer/` | Listen to, check and report texts |
| `vergleich/` | Screenshots and measurements of both versions |
| `intro/` | Guided tour with its soundtrack |
| `assets/` | Fonts and images for the pages |

This repository contains the finished web build. The game's C++ source code is not included.

## Rights

Third-party fonts and libraries are listed with their licenses in [DRITTANBIETER.md](DRITTANBIETER.md).
