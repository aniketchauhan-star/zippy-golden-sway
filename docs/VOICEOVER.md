# Voice-over

Every line the game says (the caption bar's lines and Swappy's own line) is meant to be one MP3 clip, made in
**one voice** in Aamir's TTS studio (CLAUDE.md). No other voice tool or voice is used.

| | |
|---|---|
| Studio | **Ai Wala Human By Aamir**: https://ai-wala-human-by-aamir-809572708022.asia-southeast1.run.app/ |
| Voice | **Female Teacher (Standard)** (Gemini voice *Kore*) |
| Language | **Hindi** for the English lines (see below); a line in another language, its own language |
| Format | **.MP3**, one per line: `assets/vo/en/<key>.mp3` (the key is the line's key in `locales/locales.json`) |
| Script | `tools/vo_script.json`: 170 lines, each `{ key, line, spoken }` |
| To make | `docs/VO_LINES_TO_MAKE.txt`: the lines with no clip yet, with the words to give the voice |
| Map | `js/vo_lines.js` (generated): `{ en: { key: [seconds, [each word's start, end…]] } }` |

**Why Hindi, for English lines?** The studio first has Gemini write the text in the chosen language's
script, then a Gemini voice reads it. With Hindi, the words stay English but are read with a natural
Indian accent, which is what children hear in class.

## Status (2026-12-23)

**All 170 lines have their clip.** 157 are cut from the user's recording of the whole new script
(`voice .mp3`, 9 min 36 s, given 2026-12-22: "now use this voice in the game"). The recording reads
`docs/VO_RECORDING_SCRIPT.txt` (the script the user pasted on 2026-12-22, 174 lines) from top to bottom.
`tools/vo_split_recording.py` cut it (below), and each clip carries when each of its words is said, so the
question bar types every word as the voice says it, and what a line names comes in on its word.

The other **13 lines** are cut from a second recording the user gave on 2026-12-23, `new.mp3` (51 s: the
13 lines below, read in this order, numbers as words). Whisper heard every line there as read, and each new
clip says its whole line; their loudness matches the others. `docs/VO_LINES_TO_MAKE.txt` now lists none.
They had been left to the device voice because `voice .mp3` doesn't say them as the game does:

- the script had `<value>` where the number goes, and the voice read it as nothing ("So, x equals … is
  not a solution."): `checkNot4`, `checkNot6`, `checkNot7`, `checkNot14`, `checkNot16`, `checkNot23`,
  `checkNot31` (one line per value), `checkSolution` ("… So, x = 5 is the solution.") and `l4gSwap`
  ("The crown weighs 5 units. Swappy can swap it!");
- the script said Zippy: `l4c1` ("Let's find x to help Swappy swap!");
- lines the game kept that the script doesn't have: `checkSwap` ("Both sides are equal. Let's swap!"),
  `ourEq` ("That's our equation!"), `w3Find3x` ("Find the value of 3x.").

A line still to record goes the same way: one file of the lines, then `tools/vo_split_recording.py` with a
--read file of the lines as read and --keys for just those lines. Nothing else in the game needs to change.

**Swappy's line (`zippyChecked`) sounds like a small animal** (asked 2026-12-22: "iska voice thda animal
voice krna pdega"): its clip is the recording's "Phew! Good thing we checked!" made 1.35 times higher
(about 5 semitones; voice and pitch together, its length kept), after his own kinkajou chirp. Without a
clip, the device voice says it higher (pitch 1.45) and a little slower.

`checkFindRhsNow` ("Now find the right-hand side.") is joined from two phrases of the recording: "Now,"
(from "Now, let's identify some simple equations.") and "Find the right-hand side.", with the recording's
own pause between them.

## Cutting a long recording into clips

```bash
~/tillu-tools/venv/bin/python tools/vo_split_recording.py "voice .mp3" --read docs/VO_RECORDING_SCRIPT.txt --check
~/tillu-tools/venv/bin/python tools/vo_split_recording.py "voice .mp3" --read docs/VO_RECORDING_SCRIPT.txt
```

- `--read`: the text the recording was made from, one line per row, in the order said. `--check` only
  reports; `--keys k1 k2` cuts just those lines.
- It finds the recording's phrases (the voice between silences), has Whisper (large-v3-turbo, already on
  this Mac, offline) write down what is said with word times, matches those words to the --read lines in
  order, and takes each game line from the --read line (or the sentence of one) that says it, word for word
  (a number or a name must match). Every cut is in a silence; each clip keeps 0.05 s before its voice and
  0.15 s after, at the recording's own loudness (mono, 44.1 kHz, 128 kb/s).
- It writes `assets/vo/en/<key>.mp3` and the words' times to `tools/vo_words.json` (with the clip's size,
  so a remade clip never keeps old times), then runs `tools/make_vo_script.py` and `tools/vo_build.py`.
- Checked on 2026-12-23: whisper-small (a second, separate model) heard each of the 157 clips say its line,
  and every clip starts and ends in silence.

## Spoken forms

The voice reads exactly what it is given, so each line has two forms: `line`, as the caption shows it
(never changed for the voice), and `spoken`, which the studio gets. `tools/make_vo_script.py` writes the
spoken form:

- maths in words: `x + 3 = 8` → "x plus three equals eight", `≠` → "is not equal to", `−` "minus",
  `×` "times", `÷` "divided by";
- every number in English words (`23` → "twenty-three"), `2x` → "two x", `₹45` → "forty-five rupees";
- `LHS` / `RHS` as letters ("L H S"), `…` as "...";
- the names **Swappy** and **Cluster** as written, in English (the old hero Zippy was written ज़िप्पी so
  the voice never said "Jippy"; Swappy has no z);
- the `{{…}}` and `⟦…⟧` marks the screen uses for highlights are left out.

## Making the clips

```bash
python3 tools/make_vo_script.py      # after any change to a spoken line: tools/vo_script.json + the to-make list
caffeinate -i node tools/vo_studio.mjs   # every line with no clip yet -> assets/vo/en/<key>.mp3
python3 tools/vo_build.py            # lists the clips in js/vo_lines.js (and reports any line still missing)
```

- `node tools/vo_studio.mjs intro1 l6c` makes just those lines again (by key).
- `vo_studio.mjs` drives the studio's *Single Generation* tab in a headless browser (Playwright's headless
  shell if it is cached, else Brave), with the settings above. It needs Node 22+. It stops at the first
  error the studio shows, such as the spending cap: then the only fix is to wait.
- Listen to every new clip before shipping: the numbers, "x", "L H S" and Swappy's name.

## How the game uses the clips

`js/voice.js` finds a line's clip by its key in `js/vo_lines.js` and plays it through `js/audio.js`. The
caption types each word as the clip says it (its word timings; a clip without them is typed evenly over its
length), and what the line names (a highlight, a written number) comes in as the caption reaches that word. A line with no clip is read by the browser's speech
synthesis instead, with the same caption.

`docs/VO_RECORD_ALL.txt` and `docs/Crown Quest - all text.txt`, and the tools `vo_cut.py`, `vo_split.py`
and `vo_timing.py`, are Crown Quest's (its recorded clips). Golden Swap doesn't use them.
