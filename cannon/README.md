# Cannon Quest (Golden Swap's night version)

The cannon game that follows Zippy's Golden Swap. It is a copy of *Cannon Quest with learning*
(same engine, art, sounds and voice), changed on 2026-12-23 so that:

- **Its five equations are Golden Swap's** (`src/10_core.js`, `ROUNDS`):

  | Round | Equation | Orbs to fire | x |
  |---|---|---|---|
  | 1 | x + 7 = 15 | − 7 | 8 |
  | 2 | x − 6 = 9 | + 6 | 15 |
  | 3 | 4x = 28 | ÷ 4 | 7 |
  | 4 | 3x + 5 = 23 | − 5, then ÷ 3 | 6 |
  | 5 | x/4 − 3 = 2 | + 3, then × 4 | 20 |

- **Its scene is a moonlit jungle night**: the user's own background picture (made in ChatGPT),
  Golden Swap's moon, fireflies and blue mist. The sun, its rays and the birds are gone.
- **Its learning section is Golden Swap.** The old `learning/` frame and the ⋮ jump menu are gone.

## How it joins Golden Swap

Golden Swap (`../js/cannon.js`) loads this game hidden in a frame, `index.html?embed=1`, while the
child plays. The two talk by message (`src/38_host.js`):

| Message | From | Means |
|---|---|---|
| `hello` | cannon | Loaded and waiting, with the deck hidden |
| `play` | Golden Swap | The child tapped Play: wake the sound now, inside that tap |
| `start` | Golden Swap | The finale is over: fade in, say the two lines between the games, then begin |
| `show` | cannon | Fading in now: Golden Swap stops its own sound and shows the frame |
| `again` | cannon | Play again was tapped: Golden Swap starts over from its beginning |

More settings in the address:

- `taught=1` skips the first-orb lesson. Golden Swap sets it the second time round.
- `home=1` opens on the cannon game's start screen. Its Home button uses this.
- `lan=` sets the language.

Opened on its own, outside a frame, `index.html` plays as before: start screen, Play, the lesson,
then the five rounds.

## Build

The game runs from `index.html` and `js/script.js`, which `build.sh` builds from `src/`. **Edit
`src/`, never the built files**, then:

```bash
PATH="$HOME/tillu-tools/node/bin:$PATH" ./build.sh
```

It also writes `locales/locales.js` from `locales/locales.json` (every word, by key) and
`src/15_vodata.js` from `tools/vo_takes.json` (which voice clips exist).

## The night art

The background is one picture, the user's moonlit jungle deck made in ChatGPT on 2026-12-23:
`art/night_background.png` (1920×1080), saved for the game as `assets/img/bg_night.webp`. It replaced
the day pictures recoloured to night. To change it, save the new picture over `art/night_background.png`,
then remake the webp (quality 88) and run `build.sh`:

```bash
python3 -c "from PIL import Image; Image.open('art/night_background.png').convert('RGB').save('assets/img/bg_night.webp', 'WEBP', quality=88, method=6)"
```

The moon, the fireflies, the mist and the falling leaves are drawn over it by `src/32_scenery.js`.

`tools/make_night.py` now matters only for the equation's cloud and its rim (`cloud.webp`,
`cloud_rim.webp`) and the copy of Golden Swap's moon. It still writes the old background layers
(`bg_sky`, `bg_mount`, `bg_trees`, `bg_plantL`, `bg_plantR`, `bg_deck`) too; the game no longer uses them.

## Voice

All 24 lines are clips in `assets/VO/en/`, cut on 2026-12-23 from the user's own recording of the
game's text, read in order: `../ElevenLabs_2026-12-23T06_21_08_Kshitij Voice_ivc_s50_sim75_v4.mp3`
(1 min 24 s; the user made it and asked for it to be used here). That includes `tutTapOrb`, "Tap the
minus seven orb to free x!", which had been left to the device voice. The two lines between the games
are `voBridge1` and `voBridge2`.

How they were cut: Whisper (openai/whisper-large-v3-turbo, offline) found each line's words in the
recording. Each clip was then cut in the quiet between that line and the next. All clips got the
same gain (the recording brought to −16 LUFS) and the same filters and Opus encoding as
`tools/vo_split.py`. Whisper then heard each clip again, and every clip held its whole line and
nothing else. `tools/vo_takes.json` records each cut: where it is in the recording, the words heard,
and when each word starts (the board types each word as the voice says it).

To add or replace a clip, put it in `assets/VO/en/<key>.webm` (Opus, like the others) and give it
an entry in `tools/vo_takes.json`: the build leaves out any clip without one. Then run `build.sh`.
Then run `build.sh`.

Credits: [CREDITS.md](CREDITS.md).
