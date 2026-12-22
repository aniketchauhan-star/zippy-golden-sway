# Voice-over

Every line the game says (the caption bar's lines and Swappy's own line) is meant to be one MP3 clip, made in
**one voice** in Aamir's TTS studio (CLAUDE.md). No other voice tool or voice is used.

| | |
|---|---|
| Studio | **Ai Wala Human By Aamir**: https://ai-wala-human-by-aamir-809572708022.asia-southeast1.run.app/ |
| Voice | **Female Teacher (Standard)** (Gemini voice *Kore*) |
| Language | **Hindi** for the English lines (see below); a line in another language, its own language |
| Format | **.MP3**, one per line: `assets/vo/en/<key>.mp3` (the key is the line's key in `locales/locales.json`) |
| Script | `tools/vo_script.json`: 138 lines, each `{ key, line, spoken }` |
| To make | `docs/VO_LINES_TO_MAKE.txt`: the lines with no clip yet, with the words to give the voice |
| Map | `js/vo_lines.js` (generated): `{ en: { key: [seconds] } }` |

**Why Hindi, for English lines?** The studio first has Gemini write the text in the chosen language's
script, then a Gemini voice reads it. With Hindi, the words stay English but are read with a natural
Indian accent, which is what children hear in class.

## Status (2026-12-22)

**No clips yet.** The studio refuses new clips with *"Exceeded monthly Gemini API spending cap"* (first on
2026-12-17, again on 2026-12-22, when it also answered "502 Bad Gateway" once), which depends on the studio
owner's billing. Until it works again, the device's own voice reads every line (a
woman's voice where the device has one), and the captions still show every word. When the studio works,
make the clips with the steps below. Nothing else in the game needs to change.

**Swappy's line (`zippyChecked`) must sound like an animal** (asked 2026-12-22: "iska voice thda animal
voice krna pdega"). Until it has a clip, the device voice says it higher (pitch 1.45) and a little slower,
after his own kinkajou chirp. The studio's clip will be the Female Teacher at her own pitch: before it ships,
raise its pitch the same way (without speeding it up) and let the user hear it.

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
caption types the line out evenly over the clip's length (there are no word timings), and what the line
names (a highlight, a written number) comes in as the caption reaches that word. A line with no clip is read by the browser's speech
synthesis instead, with the same caption.

`docs/VO_RECORD_ALL.txt` and `docs/Crown Quest - all text.txt`, and the tools `vo_cut.py`, `vo_split.py`
and `vo_timing.py`, are Crown Quest's (its recorded clips). Golden Swap doesn't use them.
