<div align="center">

# 👑 Swappy's Golden Swap

**Simple Equations: a voiced balance-scale adventure for Class 7.**

<img src="assets/title/logo.webp" width="60%" alt="The game's title sign, Swappy's Golden Swap: a wooden board with leaves and golden lettering">

</div>

## About

Swappy's Golden Swap teaches **simple equations** (forming them, solving them with the balance, then
without it by transposition, and using them for word problems). It is built from **Zippy's Crown
Quest**. It uses the same engine, art, animations and game logic, but follows the flow of the
storyboard *Zippy's Golden Swap.pptx*, with the changes asked for in the design debrief of 2026-12-17
(see "What changed from Crown Quest" below).

Swappy, a small golden furry animal, swaps crowns off a balance scale for gold bars of the same mass.
If the balance tips, the alarm wakes Cluster, the gorilla who guards the treasure. The scene is a
moonlit night.

## The quest, chapter by chapter

| Chapter | Id | What the child does |
|---|---|---|
| Intro | `intro` | Meets Swappy and Cluster; sees what happens if the balance tips |
| Levels 1–3 | `L1` `L2` `L3` | Counts the mass on the pans and drags the matching gold bar to Swappy |
| Level 4 | `L4a` `L4c` `L4g` | The mystery crown, x + 3 = 8: labels its parts (variable, constant, expression, equation, LHS, RHS). Sees that both sides stay equal when they swap places: the equation's sides and the balance's pans change places together. Sorts cards into "Equation" and "Not an equation" by dragging. Chooses a bar, checks it and swaps |
| Level 5 | `L5` | Forms 2x + 3 = 15: chooses the LHS, then the RHS, then a bar for each crown |
| Level 6 | `L6` | Picks x + 8 = 23 (after a wrong pick, "x + 8" and "23" appear under their pans as they are named). x = 10 and x = 12 are tried on the balance, as in Part 1; then 23 splits into 8 + 15 and 8 is removed from both sides. The check ends: LHS 23, RHS 23, both sides equal, so x = 15 is the solution |
| Level 7 | `L7` | Picks 2x = 14 and divides both sides into two equal groups; the check ends as in Level 6 |
| Level 8 | `L8` | Picks 2x + 3 = 19, taps 3 coins off each side, then makes two equal groups on the pans; the check ends as in Level 6 |
| Without the balance | `S1` `S2` `S3` | S1: "Add 4 to both sides" (x − 4 = 7). S2: the same step as transposition, the term hopping across the = with its sign changed (2x + 3 = 19). S3: the four inverse operations, a card worked in the centre, then put in its box |
| Practice | `P` | "Find the value of x": five equations, a row at a time, by choosing the operation and the value |
| Recap | `R` | One equation on top and two boxes below it, **Balance** and **Transposition**, solved both ways |
| Word problems | `W1` `W2` `W3` | Pencils (x + 6 = 18), notebooks (3x = 45), points (3x + 4 = 25). Each is told as a picture in one row ("? pencils + 6 more pencils = 18 pencils"); the ? becomes x; the expression is chosen to complete "□ = 18". Then "Let's find the value of x.": right at once, "Correct! …"; wrong, "Oops! Let's do it together." and the equation is solved a step at a time. Both ways end on the picture, with the answer in place of the ? |
| Finale | `finale` | "Quest complete! All crowns collected!" |
| Cannon Quest | `cannon` | The two lines between the games ("We've balanced equations to collect crowns." "Now, let's use what we've learned to free x!"), then Cannon Quest on the same moonlit night: five equations, x + 7 = 15, x − 6 = 9, 4x = 28, 3x + 5 = 23 and x/4 − 3 = 2, each freed by firing the right orbs (see "Cannon Quest" below) |

Most screens move on by themselves. A finished screen that is worth a longer look stays until the
child taps **Next** at the bottom right (or presses →): the end of the "Equation" / "Not an equation"
sort (`L4c`), `S1`, `S2`, `S3`, each practice equation but the last, the recap, each word problem, and
"Quest complete!", where Next opens Cannon Quest (all but practice added 2026-12-24). If the child
waits, the hand shows where to tap.

Swappy collects 11 crowns in all, and the Word Treasure collects 8 words (variable, constant,
expression, equation, LHS, RHS, solution, transposition).

## Cannon Quest

After the finale's narration, Cannon Quest fades in over the game (added 2026-12-23). It is the
cannon game from *Cannon Quest with learning*, kept whole in `cannon/` and shown in a frame by
`js/cannon.js`; its learning section is Golden Swap itself. Its scenery is recoloured to Golden
Swap's moonlit night (`cannon/tools/make_night.py`): a dark blue sky with Golden Swap's moon,
fireflies and blue mist in place of the sun, its rays and the birds.

| Round | Equation | Orbs to fire | x |
|---|---|---|---|
| 1 | x + 7 = 15 | − 7 | 8 |
| 2 | x − 6 = 9 | + 6 | 15 |
| 3 | 4x = 28 | ÷ 4 | 7 |
| 4 | 3x + 5 = 23 | − 5, then ÷ 3 | 6 |
| 5 | x/4 − 3 = 2 | + 3, then × 4 | 20 |

The frame loads, hidden, while Golden Swap plays. Golden Swap's Play tap also wakes the cannon
game's sound, so it can talk as soon as it is shown. When the finale's lines end, the frame fades
in on the empty deck, says the two lines between the games, then welcomes the child and teaches the
first orb. At the end there is one button, **Replay**: it goes back to the learning section, Golden
Swap, from its start screen; the second time round the cannon game skips its lesson. How the cannon
game is built: [cannon/README.md](cannon/README.md).

## What changed from Crown Quest

From the storyboard and the design debrief of 2026-12-17:

- **New flow** from the storyboard (above); Crown Quest's Level 9 is gone, and Levels 5–8 are new.
- **New background:** a moonlit valley (2026-12-18): a big tree under its leaves, misty hills,
  a cliff with a running waterfall and the full moon, and a stone floor. It is built from the
  sheet of pieces `background ui .png` by `tools/make_moonlit.py` (run it again after changing
  the sheet or the layout in it). Since 2026-12-22 the cliff and the waterfall stand on the
  ground: they go down behind a strip of grass at the floor's back edge (they ended in the air
  above it), and a few more of the cliff's own bushes cover its bare rock.
- **New characters (2026-12-18):** Swappy, a small golden furry animal, hangs from the vine in
  Zippy's place, and a lavender-blue gorilla named Cluster sleeps in Grumble's. Their sheets are in `art/swappy/`
  and `art/gorilla/`, made with `docs/prompts/Swappy-Gorilla-Sprite-Prompts.md`.
  `python3 tools/prepare_characters.py` cuts them into `assets/swappy/` and `assets/gorilla/` (it
  needs numpy, scipy and Pillow); run it again after replacing a sheet, then re-measure the points in
  `js/world.js` that its comments list. Since 2026-12-22 it also turns the gorilla's top hand round
  in his sleep and wake sheets (`TURN_TOP_HAND`): as drawn, both hands under his chin came out of
  his right arm and his left arm ended in no hand. Now the top hand comes out of his left arm, its
  fingers curled under his chin. In the words and voice lines the hero is Swappy and the
  gorilla is Cluster (both 2026-12-18). The code still calls them `zippy_*` and `grumble_*` (and keys
  such as `nameZippy` and `nameGrumble`). The game's title is "Swappy's Golden Swap" since 2026-12-24
  (it was "Zippy's Golden Swap"): on the title sign, the browser's tab and the installed app.
- **Swappy's vine (2026-12-22):** his tail is wrapped round a real vine, the twisted one he holds on
  the start screen. The vine comes down behind the arch of his tail, through its curl, and in front
  of its tip (before, a leafy garland ended in a point that only touched the curl of his tail).
  `python3 tools/make_liana.py` cuts the vine from `start screen.png` and makes it long enough for
  every swing (`assets/bg/liana.webp` and `liana-low.webp`); `CQ.makeVine` in `js/world.js` hangs
  it. It is coloured for the night, like the tree's leaves, with the moon's light down its right side
  (on the start screen it is lit like day).
- **New start screen (2026-12-18):** the designer's own: the jungle valley with its waterfall between
  two stone pillars, Swappy on his vine, the golden scale on a mossy stone with the gold bar and the
  crown on its pans, the gorilla leaning on his ledge, the title sign, and a green play button set in
  the stone. Its pieces are on the sheet `start screen.png`; `python3 tools/make_start.py` cuts them
  into `assets/title/` and puts each where the design has it (run it again after changing the sheet).
  It opens like a film: Swappy swings in, the gold bar drops onto one pan and tips the scale, the crown
  drops onto the other and the scale comes level (the golden swap), the gorilla rises and roars, the
  sign slams in and the play button pops up. A tap skips it. The temple title and its "Simple
  Equations" label are gone (the design has neither).
- **The title sign's new name (2026-12-24):** "Swappy's" in place of "Zippy's", made from the
  designer's own painted letters by `python3 tools/make_sign.py` (into `art/ui/title sign.png`; the
  sheet `start screen.png` is unchanged). `tools/make_start.py` takes the sign from there, so run it
  after.
- **Sound on the start screen (2026-12-24):** the intro's music and the night play under the opening
  and its sounds, and the music goes on into the intro at Play (before, no music until the game).
  Most browsers let a page make a sound only once it has been tapped. Then the opening plays without
  sound, a small crossed-out speaker shows at the top right, and the first tap, click or Enter
  anywhere turns the sound on without skipping the opening (`sound` and `askSound` in `js/main.js`).
- **New sounds and music (2026-12-18):** every sound is a natural recording, none made by AI or a
  synthesiser. Swappy's sounds are real zoo animals (a baby kinkajou, tamarins, spider and vervet
  monkeys). The gorilla roars with a real gorilla's roar and beats his chest with a real chest beat.
  Since 2026-12-22 his whole voice is a gorilla's (it was a man's snores, yawn and groan): asleep,
  he hums softly on each breath out and sighs back to sleep with the hum of wild western gorillas
  (Republic of Congo), and he grumbles with a real gorilla's growl. No free recording of a gorilla
  snoring exists, but resting gorillas do hum. Swappy's sounds are louder since then too, and his
  "hmm" and blink are the kinkajou's fullest chirps. Everything else is a real object or instrument (bars, coins, a bell,
  wood, metal, marimba notes, a fanfare). Behind the game is a night recorded by a river (crickets,
  frogs). The music, chosen for Class 8, is played by musicians: "Wonders" (Seth_Makes_Sounds) in
  the intro, "Easy Going Music Loop" (Seth_Makes_Sounds) in the levels and "Winner" (SkibkaMusic)
  at the end. Each piece streams and loops whole. All sources but the gorilla's hum and growl are
  Freesound CC0 (public domain); those two are credited below.
  `tools/make_sounds.py` lists every one; `python3 tools/make_sounds.py` remakes `assets/audio/`
  (it needs ffmpeg, or `pip install imageio-ffmpeg`). The sounds made in code in `js/audio.js` play
  only if a file can't.
- **Word problems' pictures are the designer's own (2026-12-22):** made in ChatGPT, in the cartoon
  style of a pencil box the designer drew, from the prompts in
  `docs/prompts/Word-Problem-Picture-Prompts.md`, and kept in `art/props/`. W1 has the wooden pencil
  box (?, then x, then 12 on the label of its lid; 18 on the second box) and six pencils, one of each
  colour. W2 has a school exercise book, three times. W3 has a gold star for the bonus (+4 on it) and
  a pad of sticky notes per task (+3 on its top note). Every label in them is empty: the game writes
  the values. `python3 tools/make_word_pics.py` trims them into `assets/word/` (it needs numpy, scipy
  and Pillow). Before, they were photographs (2026-12-18), and before that drawings in code.
- **Same animations and logic** as Crown Quest: the balance, the swap, hints, Cluster waking, the
  equation written in step with the voice.
- **Sides interchanged, animated:** "Both sides are equal, even if we interchange them" (Level 4):
  the balance's pans swap with the equation's sides.
- **"Is it an equation?"** is an interactive sort (drag each card into its box), not Yes/No buttons.
- **Forming the equation:** the LHS first, then the RHS (Level 5); the equation chosen from three
  (Levels 6–8).
- **Level 8 coin by coin:** 3 coins are tapped off both sides before the grouping.
- **Solving without the balance, transposition with the sign change, and inverse operations**
  (cards in the centre, then four boxes), as in S1–S3.
- **Practice** asks "Find the value of x"; the **recap** shows the two ways side by side.
- **Word problems** use drop-down choices, as in Crown Quest Part 2, and the quest ends with "Quest
  complete, all crowns collected".

### Review of 2026-12-22

- Swappy wears his crown in his rest pose (no proud pose). He peeks out from behind the tree,
  head and body together.
- The crown on his head sits down on it, between his ears, with no open rim showing under its
  band and a soft shadow on his fur (`tools/make_worn_crown.py` makes it from the pan's crown).
- The gorilla's roar says "CLUSTER!".
- Levels 1–3: a wrong bar only says "Oops! The balance tipped. Try another bar."
- Level 4: "They are constants." shows one Constant label joined to 3 and 8, and Variable fades.
  The right pan's coins no longer light up by mistake. The pans swap with the sides of the
  equation. A right card in the sort is not explained.
- The check panel uses brackets: LHS = (2 × 6) + 3.
- Level 6: "x + 8" and "23" appear under their pans as they are named. x = 10 and x = 12 are
  tried on the balance, as in Part 1. "There are 8 units beside the crown." is the whole line.
- Levels 6–8 end their check as Part 1 does: the left-hand side, the right-hand side, "Both sides
  are equal.", "So, x = … is the solution."
- Level 8: the coins are tapped off (no dragging), the crowns don't light up, and the two equal
  groups stay on the pans.
- Word problems: the picture is one row across the top, larger, with "? pencils", "6 more
  pencils" and "18 pencils" under it; the six pencils drop in one by one, all of one height. The
  rest goes as in the chapter table above. In the steps, what is done to both sides (− 6) is lit
  in gold.

## Run it

- **Easiest:** double-click `index.html`. It runs straight from the folder, offline, with no install.
- **From a local server:**

  ```bash
  python3 -m http.server 8000
  ```

  then open `http://localhost:8000`.
- Phones and tablets must be held sideways. On a phone or tablet, Play fills the screen. On an
  iPhone, use Add to Home Screen to open it full screen.

| Shortcut | What it does |
|---|---|
| `index.html#L6` (or `?cp=L6`) | Start at a chapter: any id from the table above (`#cannon` goes straight to Cannon Quest) |
| `?cannon=0` | Leave Cannon Quest out: the finale ends on its own Play again |
| `?qa=1` | Show **Next** on every screen, for testing |
| `?lan=hi` | Another language, once `locales/locales.json` has it |
| Esc | Pause, with Music, Sound effects, Voice and Reduced motion switches |

## Words and voice

- **Every word is a key** in `locales/locales.json`, read through `T('key')`. Nothing is
  hard-coded. After editing the JSON, run `python3 tools/gen_locales.py`. It checks the file and
  writes `locales/locales.js`, the copy a browser reads when the game is opened from disk.
- **Voice-over:** every spoken line is meant to be an MP3 from Aamir's TTS studio, in one voice
  (Female Teacher (Standard)). The studio is refusing new clips for now ("Exceeded monthly Gemini
  API spending cap", checked again 2026-12-22), so until it works again the device's own voice
  reads each line, a woman's where the device has one. Swappy's line is read a little brighter
  than the narrator's (pitch 1.2, not the squeaky 1.6 of before) and a little slower, so every
  word is clear. How to make the clips: [docs/VOICEOVER.md](docs/VOICEOVER.md).

## Motion

All motion animates only `transform` and `opacity`, and it is time-based. Things ease out as they
arrive and ease in as they leave. With reduced motion (the device's setting, or Esc → Reduced
motion) nothing loops, and things fade where they stand. Like Crown Quest Part 2, the game uses
the browser's Web Animations (`CQ.anim`) and CSS, not GSAP: the engine was built on them.

## Project structure

```
zippy golden sway/
├── index.html            # page shell and script order
├── styles.css            # Crown Quest's styles, with the fonts embedded
├── golden.css            # the styles of what Golden Swap adds
├── manifest.webmanifest  # full-screen, landscape install
├── start screen.png      # the start screen's pieces (cut by tools/make_start.py)
├── locales/              # locales.json (every word, by key) and its generated locales.js
├── js/
│   ├── content.js        # every level's numbers, choices and answers (words by key)
│   ├── flow.js           # the story: the chapters in order, intro to finale
│   ├── golden.js         # what Golden Swap adds: Choose boxes, the slate, S1–S3, P, R, W1–W3
│   ├── engine.js         # stage scaling, animation, camera, dragging, pause, save
│   ├── world.js          # the night scene, Swappy (zippy_*), Cluster (grumble_*), the balance, bars and coins
│   ├── ui.js             # captions, hints, menu, screens list, thought clouds, the check panel
│   ├── activities.js     # Level 4's words, the sort, the notebook, the finale
│   ├── cannon.js         # Cannon Quest's frame: loads it, wakes it, fades it in, Replay
│   ├── tiles.js          # draggable answer tiles
│   ├── i18n.js           # T('key') and the language
│   ├── audio.js / voice.js / vo_lines.js   # sound, voice playback, the clips' list
│   └── main.js           # loading and the start screen (its opening, its idle life, Play)
├── assets/               # WebP art, sounds, voice clips (assets/vo/en/)
├── cannon/               # Cannon Quest, the game after the finale (its own README)
├── docs/                 # VOICEOVER.md; DESIGN-NOTES.md (Crown Quest's engine notes)
└── tools/                # asset, locale and voice-over scripts
```

[docs/DESIGN-NOTES.md](docs/DESIGN-NOTES.md) holds Crown Quest's screen-by-screen notes. The engine
parts (title screen, balance, camera, hints, pause, light mode) still apply; for the flow, see the
chapter table above.

## Credits

- Design & development: **Aniket Chauhan**, UI/UX Designer & Developer
- Storyboard review: Simran (design debrief, 2026-12-17)
- Built on *Zippy's Crown Quest* (same team)
- Sound effects, ambience and music: Freesound recordings, CC0 (public domain), each listed with
  its author in `tools/make_sounds.py`; the music by Seth_Makes_Sounds and SkibkaMusic
- The gorilla's sleeping hum and sigh: wild western gorillas humming, recorded by E. M. Luef,
  T. Breuer and S. Pika, from "Food-Associated Calling in Gorillas (Gorilla g. gorilla) in the
  Wild", *PLOS ONE* 11(2): e0144197 (2016), files S3 and S4 (CC BY 4.0); cut, filtered and
  levelled. His growl: "Gorilla 2" from MediaCollege.com (public domain)
- Cannon Quest: its music, sounds, voice, fonts and GSAP are listed in
  [cannon/CREDITS.md](cannon/CREDITS.md)
- Fonts: Baloo 2 (SIL Open Font License) and Swifty Math for the x, based on Latin Modern Math
  (GUST Font License, see `assets/fonts/GUST-FONT-LICENSE.txt`)
