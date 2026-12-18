#!/usr/bin/env python3
"""locales/locales.json -> tools/vo_script.json: every line the game says, by key, for Aamir's studio.

    python3 tools/make_vo_script.py

Each entry is { "key", "line", "spoken" }: the line as the caption shows it (English, locales.json) and
the form the studio's voice is given (docs/VOICEOVER.md): maths in words ("x plus three equals eight"),
every number in English words, LHS and RHS as letters. The names Swappy and Cluster stay in English, as
written (Zippy, the old hero, was written ज़िप्पी so the voice never said "Jippy"; Swappy has no z). The
lines are those the game speaks (CQ.say, Swappy's bubble and the finale's line): Swappy's "Phew!" line
(key zippyChecked), then every key from intro1 to fin1, in the order a child hears them.
node tools/vo_studio.mjs then makes each one into assets/vo/en/<key>.mp3, and tools/vo_build.py lists
them in js/vo_lines.js. Run it again whenever a spoken line changes. It also writes
docs/VO_LINES_TO_MAKE.txt: the lines that have no clip yet, to read.
"""
import json
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "locales", "locales.json")
OUT = os.path.join(ROOT, "tools", "vo_script.json")
LIST = os.path.join(ROOT, "docs", "VO_LINES_TO_MAKE.txt")  # the same lines, to read (docs/VOICEOVER.md)

ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()


def words(n):
    """A whole number in English words (0 to 9999)."""
    if n < 20:
        return ONES[n]
    if n < 100:
        return TENS[n // 10] + ("" if n % 10 == 0 else "-" + ONES[n % 10])
    if n < 1000:
        rest = n % 100
        return ONES[n // 100] + " hundred" + ("" if rest == 0 else " and " + words(rest))
    rest = n % 1000
    return words(n // 1000) + " thousand" + ("" if rest == 0 else (" and " if rest < 100 else " ") + words(rest))


def spoken(line):
    s = line
    for mark in ("{{", "}}", "##", "⟦", "⟧"):
        s = s.replace(mark, "")
    s = s.replace("…", "...")
    s = re.sub(r"\bLHS\b", "L H S", s)
    s = re.sub(r"\bRHS\b", "R H S", s)
    s = s.replace("≠", " is not equal to ")
    s = re.sub(r"\s*=\s*", " equals ", s)
    s = re.sub(r"\s+\+\s+", " plus ", s)
    s = re.sub(r"\s+[−-]\s+", " minus ", s)
    s = re.sub(r"\s*×\s*", " times ", s)
    s = re.sub(r"\s*÷\s*", " divided by ", s)
    s = re.sub(r"₹\s*(\d+)", lambda m: words(int(m.group(1))) + " rupees", s)  # ₹45 -> forty-five rupees
    s = re.sub(r"(\d+)(?=[a-z]\b)", lambda m: words(int(m.group(1))) + " ", s)  # 2x -> two x
    s = re.sub(r"\d+", lambda m: words(int(m.group(0))), s)
    return re.sub(r"\s+", " ", s).strip()


def main():
    with open(SRC, encoding="utf-8") as f:
        en = json.load(f)["en"]
    keys = list(en.keys())
    said = ["zippyChecked"] + keys[keys.index("intro1") : keys.index("fin1") + 1]
    script = [{"key": k, "line": en[k], "spoken": spoken(en[k])} for k in said]
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(script, f, ensure_ascii=False, indent=1)
        f.write("\n")
    print(f"tools/vo_script.json: {len(script)} lines")
    clips = os.path.join(ROOT, "assets", "vo", "en")
    todo = [e for e in script if not os.path.exists(os.path.join(clips, e["key"] + ".mp3"))]
    with open(LIST, "w", encoding="utf-8") as f:
        f.write("ZIPPY'S GOLDEN SWAP: THE VOICE LINES STILL TO MAKE\n")
        f.write("=================================================\n")
        f.write(f"{len(todo)} of {len(script)} lines have no clip in assets/vo/en/ yet (written by tools/make_vo_script.py).\n")
        f.write("Studio: Ai Wala Human By Aamir, Female Teacher (Standard), Hindi, .MP3 (docs/VOICEOVER.md).\n")
        f.write("Each line: its file name, the caption, and the words the voice is given.\n\n")
        for e in todo:
            f.write(f"{e['key']}.mp3\n    shown:  {e['line']}\n    spoken: {e['spoken']}\n")
    print(f"docs/VO_LINES_TO_MAKE.txt: {len(todo)} lines still to make")


if __name__ == "__main__":
    main()
